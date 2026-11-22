/**
 * Cliente de la demo multimodal:
 *  - Modo cámara en vivo: abre SSE (/api/stream) para actualizar ondas, PSD y topomapa en tiempo real.
 *  - Modo imagen subida: detiene SSE y ejecuta POST /api/evento una sola vez dejando la gráfica ESTÁTICA.
 *  - Anima secuencialmente los 8 nodos (1 → 8) para hacer visible todo el proceso de análisis.
 */
import { useDemoStore, nodosIniciales, type FuenteEvento } from "@/lib/store/demo-store";
import { useUiStore } from "@/lib/store/ui-store";
import type { SalidaVentana } from "@/lib/eeg/pipeline";
import type { EstadoOcular, NodoTelemetria } from "@/lib/eeg/types";
import type { RespuestaEvento } from "@/types/api";
import { bus, relojCliente } from "./event-bus";
import { nodosSimulados } from "./simulacion";

let fuenteSse: EventSource | null = null;
let timersAnimacion: ReturnType<typeof setTimeout>[] = [];
/** Se incrementa en cada animación/simulación para ignorar timers obsoletos. */
let generacionAnimacion = 0;

export function cancelarAnimacionNodos(): void {
  generacionAnimacion += 1;
  for (const t of timersAnimacion) clearTimeout(t);
  timersAnimacion = [];
}

/**
 * Recorre visualmente las 8 etapas (Nodo 1 → Nodo 8) iluminando cada nodo en estado «procesando»
 * antes de dejarlo en «listo», para que el proceso completo sea claro y didáctico.
 */
export function animarRecorridoPipeline(nodosDestino: NodoTelemetria[], pasoMs = 95): void {
  cancelarAnimacionNodos();
  const token = generacionAnimacion;
  for (let etapa = 1; etapa <= 8; etapa++) {
    const t = setTimeout(() => {
      if (token !== generacionAnimacion) return;
      useDemoStore.setState({
        etapaProceso: etapa,
        nodos: nodosDestino.map((n) => ({
          ...n,
          estado: n.id < etapa ? "listo" : n.id === etapa ? "procesando" : "esperando",
        })),
      });
    }, (etapa - 1) * pasoMs);
    timersAnimacion.push(t);
  }
  const tFinal = setTimeout(() => {
    if (token !== generacionAnimacion) return;
    useDemoStore.setState({
      etapaProceso: null,
      nodos: nodosDestino.map((n) => ({ ...n, estado: "listo" })),
    });
    timersAnimacion = [];
  }, 8 * pasoMs + 30);
  timersAnimacion.push(tFinal);
}

/** Detiene solo la animación del pipeline: preserva el SSE y no cierra la conexión en vivo. */
export function detenerAnimacionPipeline(): void {
  cancelarAnimacionNodos();
  const st = useDemoStore.getState();
  if (!st.simulacionActiva && st.etapaProceso === null) return;
  useDemoStore.setState({
    etapaProceso: null,
    nodos: (st.nodosSimulacionBase ?? st.nodosFinales ?? nodosIniciales()).map((n) => ({ ...n })),
  });
}

/** Inicia la simulación paso a paso con nodos reales (si los hay) o con nodos de ejemplo. */
export function iniciarSimulacionGuiada(): void {
  cancelarAnimacionNodos();
  const st = useDemoStore.getState();
  const nodos = st.nodosFinales?.map((n) => ({ ...n })) ?? nodosSimulados();
  st.iniciarSimulacion(nodos);
  useDemoStore.setState({ mensaje: null });
}

export function iniciarStream(sujeto: string): void {
  const st = useDemoStore.getState();
  if (st.modoVisual === "imagen") {
    detenerStream();
    return;
  }
  detenerStream();
  const actual = useDemoStore.getState();
  useDemoStore.setState({
    conexion: "conectando",
    mensaje: "Sincronizando flujo EEG en tiempo real…",
    sujeto,
    ejecutando: true,
    esEstatica: false,
    inicioSesion: actual.inicioSesion ?? new Date().toISOString(),
  });
  const es = new EventSource(`/api/stream?sid=${encodeURIComponent(actual.sid)}&sujeto=${encodeURIComponent(sujeto)}`);
  fuenteSse = es;

  es.addEventListener("hola", (e) => {
    const d = JSON.parse((e as MessageEvent<string>).data) as { relojServidorMs: number };
    relojCliente.sincronizar(d.relojServidorMs);
    useDemoStore.setState({ conexion: "conectado" });
    void reenviarEstado();
  });

  es.addEventListener("estado", (e) => {
    useDemoStore.setState({ mensaje: (JSON.parse((e as MessageEvent<string>).data) as { mensaje: string }).mensaje });
  });

  es.addEventListener("ventana", (e) => {
    if (useDemoStore.getState().modoVisual === "imagen") {
      detenerStream();
      return;
    }
    const d = JSON.parse((e as MessageEvent<string>).data) as SalidaVentana & { relojServidorMs: number };
    const lat = relojCliente.sincronizado
      ? Math.max(0, relojCliente.aServidor(relojCliente.ahora()) - d.relojServidorMs)
      : null;
    const animando = useDemoStore.getState().etapaProceso !== null;
    const simulando = useDemoStore.getState().simulacionActiva;
    useDemoStore.getState().aplicarVentana(d, {
      modo: "continuo",
      guardarMetricas: true,
      conservarAnimacion: animando || simulando,
    });
    // Durante la simulación guiada el SSE no debe sobreescribir las tarjetas del recorrido.
    if (!animando && !simulando) {
      animarRecorridoPipeline(d.nodos, 42);
    }
    useDemoStore.setState({ mensaje: null, conexion: "conectado" });
    useUiStore.getState().ponerTelemetria({
      estado: "vivo",
      latenciaMs: lat !== null ? lat + d.tiempoTotalMs : d.tiempoTotalMs,
      fs: d.ondas.fs,
    });
    bus.emitir("ventana", d);
  });

  es.addEventListener("error", (e) => {
    const msg = (e as MessageEvent<string>).data;
    if (msg) {
      try {
        useDemoStore.setState({ mensaje: (JSON.parse(msg) as { mensaje: string }).mensaje });
      } catch {
        /* evento de red sin payload */
      }
    } else if (es.readyState === EventSource.CLOSED) {
      useDemoStore.setState({ conexion: "error", ejecutando: false, mensaje: "Flujo en vivo detenido." });
    }
  });
}

async function reenviarEstado(): Promise<void> {
  const s = useDemoStore.getState();
  if (!s.estado) return;
  try {
    await fetch("/api/evento", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sid: s.sid,
        sujeto: s.sujeto,
        estado: s.estado,
        fuente: s.fuente ?? "camara",
        ear: s.ear,
        confianza: s.confianza,
        tiempoCapturaMs: 0,
        retardoMs: 0,
      }),
    });
  } catch {
    /* continúa con el estado por defecto */
  }
}

export function detenerStream(): void {
  fuenteSse?.close();
  fuenteSse = null;
  cancelarAnimacionNodos();
  useDemoStore.setState((st) => ({
    ejecutando: false,
    conexion: "desconectado",
    mensaje: null,
    etapaProceso: null,
    simulacionActiva: false,
    pasoDestacado: null,
    nodosSimulacionBase: null,
    nodos: st.nodosFinales ?? st.nodos,
  }));
  useUiStore.getState().ponerTelemetria({ estado: "espera" });
}

export interface ObservacionOcular {
  estado: EstadoOcular;
  fuente: FuenteEvento;
  ear: number | null;
  confianza: number | null;
  tiempoCapturaMs: number | null;
  retardoMs: number;
  miniatura?: string | null;
}

/**
 * Notifica un cambio ocular confirmado y anima paso a paso los 8 nodos del diagrama.
 */
export async function enviarEventoOcular(o: ObservacionOcular): Promise<void> {
  if (o.fuente === "imagen") {
    detenerStream();
  }
  const s = useDemoStore.getState();
  const t0 = relojCliente.ahora();
  s.registrarEvento({
    marcaTiempo: Date.now(),
    estado: o.estado,
    confianza: o.confianza,
    ear: o.ear,
    fuente: o.fuente,
  });
  useDemoStore.setState({ miniatura: o.miniatura ?? s.miniatura });
  s.marcarProcesando();

  try {
    const r = await fetch("/api/evento", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sid: s.sid,
        sujeto: s.sujeto,
        estado: o.estado,
        fuente: o.fuente,
        ear: o.ear,
        confianza: o.confianza,
        tiempoCapturaMs: o.tiempoCapturaMs,
        retardoMs: o.retardoMs,
      }),
    });
    const j = (await r.json()) as RespuestaEvento & { error?: string };
    if (!r.ok) throw new Error(j.error ?? "Error en /api/evento");
    const lat = relojCliente.ahora() - t0;
    const enStreamVivo = useDemoStore.getState().ejecutando && o.fuente !== "imagen";
    useDemoStore.getState().aplicarVentana(j.salida, {
      modo: enStreamVivo ? "solo-telemetria" : "estatico",
      guardarMetricas: true,
      conservarAnimacion: true,
    });
    // Recorrido visible paso a paso (1 → 8) por el diagrama multimodal
    animarRecorridoPipeline(j.salida.nodos, 95);

    useDemoStore.setState({ latenciaMs: lat, mensaje: null });
    useUiStore.getState().ponerTelemetria({ latenciaMs: lat, fs: j.salida.ondas.fs });
    bus.emitir("evento-ocular", { ...o, latenciaMs: lat });
  } catch (e) {
    cancelarAnimacionNodos();
    useDemoStore.setState({ mensaje: (e as Error).message, etapaProceso: null });
  }
}
