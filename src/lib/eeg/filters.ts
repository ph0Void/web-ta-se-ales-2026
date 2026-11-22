/**
 * Filtros digitales IIR para EEG.
 *
 *  - Notch biquad (RBJ) a 50/60 Hz con Q = 30.
 *  - Butterworth pasabanda = cascada pasa-altos + pasa-bajos de orden par, en secciones
 *    biquad (SOS) con los Q de los polos de Butterworth.
 *  - filtfilt: filtrado adelante-atrás (fase cero) con extensión impar en los bordes.
 *
 * Al aplicar el filtro dos veces (adelante y atrás) la fase se cancela y el orden
 * efectivo se duplica: no hay retardo de grupo, el pico alfa no se desplaza.
 */
import type { Biquad, ConfigFiltro } from "./types";

type TipoBiquad = "lp" | "hp" | "notch";

function biquadRBJ(tipo: TipoBiquad, fs: number, f0: number, q: number): Biquad {
  const w0 = (2 * Math.PI * f0) / fs;
  const cosw = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  let b0: number;
  let b1: number;
  let b2: number;
  if (tipo === "lp") {
    b0 = (1 - cosw) / 2;
    b1 = 1 - cosw;
    b2 = b0;
  } else if (tipo === "hp") {
    b0 = (1 + cosw) / 2;
    b1 = -(1 + cosw);
    b2 = b0;
  } else {
    b0 = 1;
    b1 = -2 * cosw;
    b2 = 1;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: (-2 * cosw) / a0, a2: (1 - alpha) / a0 };
}

/** Notch IIR de segundo orden. Devuelve [] si la frecuencia no es válida para fs. */
export function disenarNotch(fs: number, f0: number, q = 30): Biquad[] {
  if (!(f0 > 0) || f0 >= fs / 2) return [];
  return [biquadRBJ("notch", fs, f0, q)];
}

/** Butterworth pasa-bajos / pasa-altos de orden par como cascada de biquads. */
export function disenarButterworth(tipo: "lp" | "hp", fs: number, fc: number, orden = 4): Biquad[] {
  const n = Math.max(2, orden % 2 === 0 ? orden : orden + 1);
  const fcSeguro = Math.min(Math.max(fc, 1e-3), fs * 0.49);
  const secciones: Biquad[] = [];
  for (let k = 0; k < n / 2; k++) {
    // Factor de calidad del k-ésimo par de polos de Butterworth.
    const q = 1 / (2 * Math.sin(((2 * k + 1) * Math.PI) / (2 * n)));
    secciones.push(biquadRBJ(tipo, fs, fcSeguro, q));
  }
  return secciones;
}

/** Pasabanda Butterworth = HP(fmin) ∘ LP(fmax). */
export function disenarPasabanda(fs: number, fmin: number, fmax: number, orden = 4): Biquad[] {
  const secciones: Biquad[] = [];
  if (fmin > 0) secciones.push(...disenarButterworth("hp", fs, fmin, orden));
  if (fmax > 0 && fmax < fs / 2) secciones.push(...disenarButterworth("lp", fs, fmax, orden));
  return secciones;
}

/** Aplica una cascada de biquads en un solo sentido (forma directa II transpuesta). */
export function filtrarAdelante(x: Float64Array, secciones: Biquad[]): Float64Array {
  let y = x;
  for (const s of secciones) {
    const salida = new Float64Array(y.length);
    let z1 = 0;
    let z2 = 0;
    for (let i = 0; i < y.length; i++) {
      const xi = y[i];
      const yi = s.b0 * xi + z1;
      z1 = s.b1 * xi - s.a1 * yi + z2;
      z2 = s.b2 * xi - s.a2 * yi;
      salida[i] = yi;
    }
    y = salida;
  }
  return y === x ? Float64Array.from(x) : y;
}

/**
 * Filtrado de fase cero (equivalente a scipy.signal.sosfiltfilt):
 * extensión impar → filtro adelante → inversión → filtro → inversión → recorte.
 */
export function filtfilt(x: ArrayLike<number>, secciones: Biquad[], padlen = 400): Float64Array {
  const n = x.length;
  if (n < 4 || secciones.length === 0) return Float64Array.from(x as ArrayLike<number>);
  const pad = Math.max(1, Math.min(padlen, n - 1));
  const ext = new Float64Array(n + 2 * pad);
  const x0 = x[0];
  const xN = x[n - 1];
  for (let i = 0; i < pad; i++) ext[i] = 2 * x0 - x[pad - i];
  for (let i = 0; i < n; i++) ext[pad + i] = x[i];
  for (let j = 0; j < pad; j++) ext[pad + n + j] = 2 * xN - x[n - 2 - j];
  const adelante = filtrarAdelante(ext, secciones);
  adelante.reverse();
  const atras = filtrarAdelante(adelante, secciones);
  atras.reverse();
  return atras.slice(pad, pad + n);
}

/** Resta la media (componente DC). */
export function quitarMedia(x: ArrayLike<number>): Float64Array {
  const n = x.length;
  let s = 0;
  for (let i = 0; i < n; i++) s += x[i];
  const m = n > 0 ? s / n : 0;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = x[i] - m;
  return out;
}

/**
 * Cadena completa de filtrado EEG: quitar DC → Notch (fase cero) → Pasabanda Butterworth (fase cero).
 */
export function filtrarEEG(x: ArrayLike<number>, fs: number, cfg: ConfigFiltro): Float64Array {
  let y = quitarMedia(x);
  const pad = Math.min(Math.round(fs * 3), Math.max(1, y.length - 1));
  if (cfg.notchHz) y = filtfilt(y, disenarNotch(fs, cfg.notchHz, 30), pad);
  const fmax = Math.min(cfg.fmax, fs * 0.45);
  y = filtfilt(y, disenarPasabanda(fs, cfg.fmin, fmax, cfg.orden ?? 4), pad);
  return y;
}

/** Magnitud |H(f)| de una cascada de biquads (para dibujar la respuesta del filtro). */
export function magnitudBiquads(secciones: Biquad[], fs: number, f: number): number {
  const w = (2 * Math.PI * f) / fs;
  const cr = Math.cos(w);
  const sr = Math.sin(w);
  const c2 = Math.cos(2 * w);
  const s2 = Math.sin(2 * w);
  let mag = 1;
  for (const s of secciones) {
    const nr = s.b0 + s.b1 * cr + s.b2 * c2;
    const ni = -(s.b1 * sr + s.b2 * s2);
    const dr = 1 + s.a1 * cr + s.a2 * c2;
    const di = -(s.a1 * sr + s.a2 * s2);
    mag *= Math.sqrt((nr * nr + ni * ni) / (dr * dr + di * di));
  }
  return mag;
}
