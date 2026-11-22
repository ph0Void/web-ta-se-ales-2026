/**
 * Estado en memoria de la Demo multimodal (Zustand).
 *  - Modo «imagen»: ventana estática de 2.0 s (no avanza sola).
 *  - Modo «cámara» activa (SSE): desplaza el buffer temporal en tiempo real cada 0.5 s.
 *  - Animación secuencial por etapas (1 → 8) para visualizar el proceso paso a paso en el diagrama.
 */
import { create } from "zustand";
import { CLAVES_NODOS, TITULOS_NODOS, type MetricasVentana, type SalidaVentana } from "@/lib/eeg/pipeline";
import type { EstadoOcular, NodoTelemetria } from "@/lib/eeg/types";

export type FuenteEvento = "camara" | "imagen" | "teclado";
export type ModoVisual = "camara" | "imagen";

export interface EventoRegistrado {
  marcaTiempo: number;
  estado: EstadoOcular;
  confianza: number | null;
  ear: number | null;
  fuente: FuenteEvento;
}

export interface Region {
  x0: number;
  x1: number;
  estado: EstadoOcular;
}

const MAX_MUESTRAS = 1600; // 10 s a 160 Hz en modo cámara en vivo

export function nodosIniciales(estado: NodoTelemetria["estado"] = "esperando"): NodoTelemetria[] {
  return TITULOS_NODOS.map((titulo, i) => ({
    id: i + 1,
    clave: CLAVES_NODOS[i],
    titulo,
    estado,
    tiempoMs: null,
    resumenEntrada: "—",
    resumenSalida: "—",
    previewData: { tipo: "vacio" as const },
  }));
}

interface DemoState {
  modoVisual: ModoVisual;
  camaraActiva: boolean;
  ejecutando: boolean;
  conexion: "desconectado" | "conectando" | "conectado" | "error";
  mensaje: string | null;
  sujeto: string;
  sid: string;
  inicioSesion: string | null;
  estado: EstadoOcular | null;
  fuente: FuenteEvento | null;
  ear: number | null;
  confianza: number | null;
  miniatura: string | null;
  nodos: NodoTelemetria[];
  /** Últimos nodos reales completados, usados para animar o repetir el recorrido 1 → 8. */
  nodosFinales: NodoTelemetria[] | null;
  /** Etapa actualmente iluminada en la animación paso a paso (1..8) o null si terminó. */
  etapaProceso: number | null;
  /** Simulación guiada con pausa: el usuario avanza de un paso al siguiente. */
  simulacionActiva: boolean;
  /** Paso iluminado por la simulación (1..8) o null si no hay simulación en curso. */
  pasoDestacado: number | null;
  /** Nodos originales preservados al iniciar la simulación, para poder detenerla. */
  nodosSimulacionBase: NodoTelemetria[] | null;
  canales: string[];
  buffers: number[][];
  muestrasTotales: number;
  fs: number;
  t0Ventana: number;
  t1Ventana: number;
  segmentoActual: "R01" | "R02" | null;
  tiempoProcesoMs: number | null;
  esEstatica: boolean;
  regiones: Region[];
  psd: SalidaVentana["psd"] | null;
  topo: SalidaVentana["topo"] | null;
  metricas: MetricasVentana | null;
  historial: MetricasVentana[];
  eventos: EventoRegistrado[];
  latenciaMs: number | null;
  iaTexto: string | null;
  fijarEstado: (p: Partial<DemoState>) => void;
  aplicarVentana: (
    s: SalidaVentana,
    opciones?: {
      modo: "estatico" | "continuo" | "solo-telemetria";
      guardarMetricas?: boolean;
      conservarAnimacion?: boolean;
    },
  ) => void;
  registrarEvento: (e: EventoRegistrado) => void;
  marcarProcesando: () => void;
  iniciarSimulacion: (nodos: NodoTelemetria[]) => void;
  avanzarSimulacion: () => void;
  detenerSimulacion: () => void;
  descartar: () => void;
}

const nuevoSid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `s${Date.now()}${Math.random().toString(16).slice(2)}`;

export const useDemoStore = create<DemoState>((set) => ({
  // Se inicia en modo «imagen» para que las fotos de prueba estén visibles desde el primer momento.
  modoVisual: "imagen",
  camaraActiva: false,
  ejecutando: false,
  conexion: "desconectado",
  mensaje: null,
  sujeto: "S001",
  sid: nuevoSid(),
  inicioSesion: null,
  estado: null,
  fuente: null,
  ear: null,
  confianza: null,
  miniatura: null,
  nodos: nodosIniciales(),
  nodosFinales: null,
  etapaProceso: null,
  simulacionActiva: false,
  pasoDestacado: null,
  nodosSimulacionBase: null,
  canales: ["O1", "Oz", "O2"],
  buffers: [[], [], []],
  muestrasTotales: 0,
  fs: 160,
  t0Ventana: 0,
  t1Ventana: 2,
  segmentoActual: null,
  tiempoProcesoMs: null,
  esEstatica: false,
  regiones: [],
  psd: null,
  topo: null,
  metricas: null,
  historial: [],
  eventos: [],
  latenciaMs: null,
  iaTexto: null,
  fijarEstado: (p) => set(p),

  aplicarVentana: (s, opciones) =>
    set((st) => {
      const modo = opciones?.modo ?? "continuo";
      let buffers = st.buffers;
      let total = st.muestrasTotales;
      let regiones = st.regiones;
      let canales = st.canales;
      let esEstatica = st.esEstatica;

      if (modo === "estatico" && s.ondas.datos.length) {
        canales = s.ondas.canales;
        buffers = s.ondas.datos.map((d) => d.slice());
        total = buffers[0]?.length ?? 0;
        regiones = [{ x0: s.t0, x1: s.t1, estado: s.metricas.estado }];
        esEstatica = true;
      } else if (modo === "continuo" && s.ondas.datos.length) {
        canales = s.ondas.canales;
        const nuevas = s.ondas.datos[0].length;
        if ((s.ondas.inicial && st.muestrasTotales === 0) || st.esEstatica) {
          buffers = s.ondas.datos.map((d) => d.slice());
          total = nuevas;
          regiones = [{ x0: 0, x1: nuevas / s.ondas.fs, estado: s.metricas.estado }];
        } else {
          buffers = s.ondas.datos.map((d, i) => {
            const previo = st.buffers[i] ?? [];
            const unido = previo.concat(d);
            return unido.length > MAX_MUESTRAS ? unido.slice(unido.length - MAX_MUESTRAS) : unido;
          });
          const x0 = total / s.ondas.fs;
          total += nuevas;
          const x1 = total / s.ondas.fs;
          const ult = regiones[regiones.length - 1];
          if (ult && ult.estado === s.metricas.estado) regiones = [...regiones.slice(0, -1), { ...ult, x1 }];
          else regiones = [...regiones, { x0, x1, estado: s.metricas.estado }];
          const limite = x1 - MAX_MUESTRAS / s.ondas.fs;
          regiones = regiones.filter((r) => r.x1 > limite);
        }
        esEstatica = false;
      }

      const historial = opciones?.guardarMetricas === false ? st.historial : [...st.historial, s.metricas].slice(-4000);
      const conservar = opciones?.conservarAnimacion === true;
      return {
        nodos: conservar ? st.nodos : s.nodos,
        simulacionActiva: conservar && st.simulacionActiva,
        etapaProceso: conservar ? st.etapaProceso : null,
        pasoDestacado: conservar ? st.pasoDestacado : null,
        nodosSimulacionBase: conservar ? st.nodosSimulacionBase : null,
        nodosFinales: s.nodos,
        psd: s.psd,
        topo: s.topo,
        metricas: s.metricas,
        historial,
        buffers,
        canales,
        muestrasTotales: total,
        t0Ventana: s.t0,
        t1Ventana: s.t1,
        segmentoActual: s.segmento,
        tiempoProcesoMs: s.tiempoTotalMs,
        esEstatica,
        regiones,
        fs: s.ondas.fs,
        estado: s.metricas.estado,
        inicioSesion: st.inicioSesion ?? new Date().toISOString(),
      };
    }),

  registrarEvento: (e) =>
    set((st) => ({
      eventos: [...st.eventos, e].slice(-5000),
      estado: e.estado,
      fuente: e.fuente,
      ear: e.ear,
      confianza: e.confianza,
      inicioSesion: st.inicioSesion ?? new Date().toISOString(),
    })),

  marcarProcesando: () =>
    set((st) => ({
      etapaProceso: 1,
      nodos: st.nodos.map((n) => ({
        ...n,
        estado: n.id === 1 ? ("procesando" as const) : ("esperando" as const),
      })),
    })),

  iniciarSimulacion: (nodos) =>
    set((st) => ({
      nodosSimulacionBase: (st.nodosSimulacionBase ?? st.nodos).map((n) => ({ ...n })),
      simulacionActiva: true,
      pasoDestacado: 1,
      etapaProceso: 1,
      nodos: nodos.map((n) => ({
        ...n,
        estado: n.id === 1 ? ("procesando" as const) : ("esperando" as const),
      })),
    })),

  avanzarSimulacion: () =>
    set((st) => {
      const paso = st.pasoDestacado ?? 1;
      if (paso >= 8) {
        return {
          etapaProceso: null,
          pasoDestacado: null,
          simulacionActiva: false,
          nodos: st.nodos.map((n) => ({ ...n, estado: "listo" as const })),
        };
      }
      const siguiente = paso + 1;
      return {
        etapaProceso: siguiente,
        pasoDestacado: siguiente,
        simulacionActiva: true,
        nodos: st.nodos.map((n) => ({
          ...n,
          estado: n.id < siguiente ? ("listo" as const) : n.id === siguiente ? ("procesando" as const) : ("esperando" as const),
        })),
      };
    }),

  detenerSimulacion: () =>
    set((st) => ({
      simulacionActiva: false,
      pasoDestacado: null,
      etapaProceso: null,
      nodosSimulacionBase: null,
      nodos: (st.nodosSimulacionBase ?? st.nodosFinales ?? nodosIniciales()).map((n) => ({ ...n })),
    })),

  descartar: () =>
    set((st) => ({
      modoVisual: st.modoVisual,
      camaraActiva: st.camaraActiva,
      estado: null,
      fuente: null,
      ear: null,
      confianza: null,
      miniatura: null,
      nodos: nodosIniciales(),
      nodosFinales: null,
      etapaProceso: null,
      simulacionActiva: false,
      pasoDestacado: null,
      nodosSimulacionBase: null,
      buffers: [[], [], []],
      muestrasTotales: 0,
      t0Ventana: 0,
      t1Ventana: 2,
      segmentoActual: null,
      tiempoProcesoMs: null,
      esEstatica: false,
      regiones: [],
      psd: null,
      topo: null,
      metricas: null,
      historial: [],
      eventos: [],
      latenciaMs: null,
      iaTexto: null,
      inicioSesion: null,
      sid: nuevoSid(),
    })),
}));
