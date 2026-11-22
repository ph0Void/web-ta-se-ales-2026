/**
 * Store global del panel lateral empujable de Asistente IA e interpretación de gráficas.
 */
import { create } from "zustand";
import type { GraficaSnapshot, TurnoChatIa } from "@/lib/ai/chart-interpreter";
import type { ContextoIa, RespuestaIa } from "@/types/api";

export interface MensajePanelIa {
  id: string;
  rol: "user" | "assistant";
  contenido: string;
  origen?: "ia" | "local";
  modelo?: string;
  graficaTitulo?: string;
  hora: string;
}

interface AiChatState {
  abierto: boolean;
  cargando: boolean;
  error: string | null;
  graficaActiva: GraficaSnapshot | null;
  mensajes: MensajePanelIa[];
  abrir: () => void;
  cerrar: () => void;
  alternar: () => void;
  limpiar: () => void;
  interpretarGrafica: (
    snapshot: GraficaSnapshot,
    onRespuesta?: (texto: string, origen: "ia" | "local") => void,
  ) => Promise<void>;
  interpretarContextoEeg: (
    contexto: ContextoIa,
    titulo?: string,
    onRespuesta?: (texto: string, origen: "ia" | "local") => void,
  ) => Promise<void>;
  enviarPregunta: (pregunta: string) => Promise<void>;
}

const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
const ahoraHora = () =>
  new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });

async function consultarBackend(
  historial: TurnoChatIa[],
  grafica: GraficaSnapshot | null,
): Promise<RespuestaIa> {
  const r = await fetch("/api/ia/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensajes: historial.slice(-12), grafica }),
  });
  const j = (await r.json()) as RespuestaIa & { error?: string };
  if (!r.ok) throw new Error(j.error ?? "No se pudo obtener respuesta del asistente");
  return j;
}

export const useAiChatStore = create<AiChatState>((set, get) => ({
  abierto: false,
  cargando: false,
  error: null,
  graficaActiva: null,
  mensajes: [],
  abrir: () => set({ abierto: true }),
  cerrar: () => set({ abierto: false }),
  alternar: () => set((s) => ({ abierto: !s.abierto })),
  limpiar: () => set({ mensajes: [], error: null, graficaActiva: null }),

  interpretarGrafica: async (snapshot, onRespuesta) => {
    const promptUsuario = `Interpreta la gráfica «${snapshot.titulo}» con sus métricas actuales.`;
    const msgUser: MensajePanelIa = {
      id: uid(),
      rol: "user",
      contenido: promptUsuario,
      graficaTitulo: snapshot.titulo,
      hora: ahoraHora(),
    };
    set((s) => ({
      abierto: true,
      cargando: true,
      error: null,
      graficaActiva: snapshot,
      mensajes: [...s.mensajes, msgUser],
    }));

    try {
      const turnos: TurnoChatIa[] = [{ rol: "user", contenido: promptUsuario }];
      const resp = await consultarBackend(turnos, snapshot);
      const msgBot: MensajePanelIa = {
        id: uid(),
        rol: "assistant",
        contenido: resp.texto,
        origen: resp.origen,
        modelo: resp.modelo,
        graficaTitulo: snapshot.titulo,
        hora: ahoraHora(),
      };
      set((s) => ({ cargando: false, mensajes: [...s.mensajes, msgBot] }));
      onRespuesta?.(resp.texto, resp.origen);
    } catch (e) {
      set({ cargando: false, error: (e as Error).message });
    }
  },

  interpretarContextoEeg: async (contexto, titulo, onRespuesta) => {
    const nombre = titulo ?? `${contexto.fuente}${contexto.canal ? ` · ${contexto.canal}` : ""}`;
    const p = contexto.potencias;
    const snapshot: GraficaSnapshot = {
      id: `eeg-${contexto.origen}`,
      titulo: nombre,
      subtitulo: contexto.filtros,
      ejeX: "Bandas espectrales EEG (Hz)",
      ejeY: "Potencia (µV²)",
      tieneBandas: true,
      series: [
        {
          nombre: contexto.etiquetaA ?? "Condición principal",
          tipo: "bandas",
          puntos: 5,
          picoX: contexto.picoAlfaHz ?? contexto.picoDominanteHz ?? null,
          picoY: p.alfa,
          detalle: `δ=${p.delta.toFixed(1)}, θ=${p.theta.toFixed(1)}, α=${p.alfa.toFixed(1)}, β=${p.beta.toFixed(1)}, γ=${p.gamma.toFixed(1)} µV²`,
        },
      ],
      notas: contexto.extra,
      contextoEeg: contexto,
    };
    await get().interpretarGrafica(snapshot, onRespuesta);
  },

  enviarPregunta: async (pregunta) => {
    const limpio = pregunta.trim();
    if (!limpio || get().cargando) return;
    const msgUser: MensajePanelIa = {
      id: uid(),
      rol: "user",
      contenido: limpio,
      hora: ahoraHora(),
    };
    const previos = get().mensajes;
    const grafica = get().graficaActiva;
    set({ abierto: true, cargando: true, error: null, mensajes: [...previos, msgUser] });

    try {
      const turnos: TurnoChatIa[] = [...previos, msgUser].slice(-10).map((m) => ({
        rol: m.rol,
        contenido: m.contenido,
      }));
      const resp = await consultarBackend(turnos, grafica);
      const msgBot: MensajePanelIa = {
        id: uid(),
        rol: "assistant",
        contenido: resp.texto,
        origen: resp.origen,
        modelo: resp.modelo,
        hora: ahoraHora(),
      };
      set((s) => ({ cargando: false, mensajes: [...s.mensajes, msgBot] }));
    } catch (e) {
      set({ cargando: false, error: (e as Error).message });
    }
  },
}));
