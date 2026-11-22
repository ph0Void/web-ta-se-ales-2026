/**
 * Sesiones en vivo de la Demo multimodal (estado compartido por /api/evento y /api/stream).
 *
 * El estado se guarda en `globalThis` para que ambos Route Handlers vean la misma sesión
 * aunque Next.js los empaquete por separado.
 */
import type { ConfigApp } from "../config-types";
import type { EstadoOcular } from "../eeg/types";
import { ejecutarPipelineVentana, type SalidaVentana } from "../eeg/pipeline";
import { calcularLineaBase, cargarRegistro, obtenerModeloIca, validarSujeto, type Corrida } from "./eeg-service";
import { leerHistorico } from "./historico";

export interface SesionVivo {
  sid: string;
  sujeto: string;
  estado: EstadoOcular;
  fuente: string;
  ear: number | null;
  confianza: number | null;
  tiempoCapturaMs: number | null;
  retardoMs: number;
  cursor: Record<Corrida, number>;
  creada: number;
  tocada: number;
  ventanas: number;
}

const g = globalThis as typeof globalThis & { __bergerSesiones?: Map<string, SesionVivo> };
const sesiones = (g.__bergerSesiones ??= new Map<string, SesionVivo>());

function limpiarViejas(): void {
  const limite = Date.now() - 60 * 60 * 1000;
  for (const [sid, s] of sesiones) if (s.tocada < limite) sesiones.delete(sid);
}

export function obtenerSesion(sid: string, sujeto: string): SesionVivo {
  limpiarViejas();
  validarSujeto(sujeto);
  let s = sesiones.get(sid);
  if (!s || s.sujeto !== sujeto) {
    s = {
      sid,
      sujeto,
      estado: "abiertos",
      fuente: "teclado",
      ear: null,
      confianza: null,
      tiempoCapturaMs: null,
      retardoMs: 0,
      cursor: { R01: 160 * 4, R02: 160 * 4 },
      creada: Date.now(),
      tocada: Date.now(),
      ventanas: 0,
    };
    sesiones.set(sid, s);
  }
  s.tocada = Date.now();
  return s;
}

export function cerrarSesion(sid: string): void {
  sesiones.delete(sid);
}

export interface EventoEntrada {
  estado: EstadoOcular;
  fuente: string;
  ear: number | null;
  confianza: number | null;
  tiempoCapturaMs: number | null;
  retardoMs: number;
}

export function aplicarEvento(s: SesionVivo, ev: EventoEntrada): void {
  s.estado = ev.estado;
  s.fuente = ev.fuente;
  s.ear = ev.ear;
  s.confianza = ev.confianza;
  s.tiempoCapturaMs = ev.tiempoCapturaMs;
  s.retardoMs = ev.retardoMs;
  s.tocada = Date.now();
}

/** Procesa la ventana actual de la sesión (2 s); si `avanzar`, desplaza el cursor 0.5 s. */
export function procesarVentana(s: SesionVivo, cfg: ConfigApp, avanzar: boolean, inicial: boolean): SalidaVentana {
  const segmento: Corrida = s.estado === "abiertos" ? "R01" : "R02";
  const registro = cargarRegistro(s.sujeto, segmento);
  const n = registro.canales[registro.nombres[0]].length;
  const win = Math.round(2 * registro.fs);
  const paso = Math.round(0.5 * registro.fs);
  let c = s.cursor[segmento];
  if (c + win > n) c = 0;
  const pcfg = { notchHz: cfg.dsp.notchHz, fmin: cfg.dsp.fmin, fmax: cfg.dsp.fmax, nperseg: cfg.dsp.nperseg };
  const salida = ejecutarPipelineVentana({
    sujeto: s.sujeto,
    segmento,
    estado: s.estado,
    fuente: s.fuente,
    ear: s.ear,
    confianza: s.confianza,
    retardoMs: s.retardoMs,
    tiempoCapturaMs: s.tiempoCapturaMs,
    registro,
    inicio: c,
    config: pcfg,
    ica: cfg.dsp.usarIca ? obtenerModeloIca(s.sujeto) : null,
    usarIca: cfg.dsp.usarIca,
    lineaBase: calcularLineaBase(s.sujeto, pcfg, cfg.dsp.usarIca),
    cohorte: leerHistorico()?.resumen ?? null,
    nNuevas: paso,
    inicial,
  });
  s.cursor[segmento] = avanzar ? c + paso : c;
  if (avanzar) s.ventanas++;
  return salida;
}
