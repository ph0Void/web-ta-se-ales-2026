/**
 * Análisis espectral: FFT unilateral, PSD de Welch, potencia por bandas,
 * razón α/β, frecuencia pico y ajuste del fondo aperiódico 1/f.
 */
import { BANDAS, FRECUENCIA_TOTAL_MAX, FRECUENCIA_TOTAL_MIN } from "./bands";
import { espectroPotencia, siguientePotenciade2, ventanaHann } from "./fft";
import type { IdBanda, PotenciaBandas, ResultadoWelch } from "./types";

export interface EspectroFft {
  frecuencias: Float64Array;
  /** Amplitud en µV de cada componente sinusoidal. */
  amplitud: Float64Array;
}

/**
 * Espectro unilateral de amplitud con ventana de Hann.
 * Una sinusoide de amplitud A µV aparece con amplitud ≈ A (corrección por ganancia coherente).
 */
export function fftUnilateral(x: ArrayLike<number>, fs: number): EspectroFft {
  const n = x.length;
  const nfft = siguientePotenciade2(Math.max(n, 2));
  const w = ventanaHann(n);
  let media = 0;
  for (let i = 0; i < n; i++) media += x[i];
  media /= n;
  const xv = new Float64Array(n);
  let sw = 0;
  for (let i = 0; i < n; i++) {
    xv[i] = (x[i] - media) * w[i];
    sw += w[i];
  }
  const p = espectroPotencia(xv, nfft);
  const frecuencias = new Float64Array(p.length);
  const amplitud = new Float64Array(p.length);
  for (let k = 0; k < p.length; k++) {
    frecuencias[k] = (k * fs) / nfft;
    const mag = Math.sqrt(p[k]) / sw;
    amplitud[k] = k === 0 || k === nfft / 2 ? mag : 2 * mag;
  }
  return { frecuencias, amplitud };
}

export interface OpcionesWelch {
  nperseg?: number;
  noverlap?: number;
  nfft?: number;
}

/**
 * PSD por el método de Welch (equivalente a scipy.signal.welch con detrend='constant',
 * ventana Hann, escalado 'density', espectro unilateral). Unidades: µV²/Hz.
 */
export function welch(x: ArrayLike<number>, fs: number, opciones: OpcionesWelch = {}): ResultadoWelch {
  const n = x.length;
  const nperseg = Math.max(8, Math.min(opciones.nperseg ?? 256, n));
  const noverlap = Math.min(opciones.noverlap ?? Math.floor(nperseg / 2), nperseg - 1);
  const nfft = Math.max(opciones.nfft ?? siguientePotenciade2(nperseg), nperseg);
  const paso = nperseg - noverlap;
  const nSeg = Math.max(1, Math.floor((n - noverlap) / paso));
  const w = ventanaHann(nperseg);
  let sumw2 = 0;
  for (let i = 0; i < nperseg; i++) sumw2 += w[i] * w[i];
  const escala = 1 / (fs * sumw2);
  const nBins = nfft / 2 + 1;
  const acc = new Float64Array(nBins);
  const seg = new Float64Array(nperseg);
  let usados = 0;
  for (let s = 0; s < nSeg; s++) {
    const ini = s * paso;
    if (ini + nperseg > n) break;
    let m = 0;
    for (let i = 0; i < nperseg; i++) m += x[ini + i];
    m /= nperseg;
    for (let i = 0; i < nperseg; i++) seg[i] = (x[ini + i] - m) * w[i];
    const p = espectroPotencia(seg, nfft);
    for (let k = 0; k < nBins; k++) acc[k] += p[k];
    usados++;
  }
  const psd = new Float64Array(nBins);
  const frecuencias = new Float64Array(nBins);
  for (let k = 0; k < nBins; k++) {
    frecuencias[k] = (k * fs) / nfft;
    const dosLados = k === 0 || k === nfft / 2 ? 1 : 2;
    psd[k] = (acc[k] / Math.max(usados, 1)) * escala * dosLados;
  }
  return { frecuencias, psd, nSegmentos: usados, resolucionHz: fs / nperseg };
}

/** Potencia absoluta (µV²) en [f1, f2): integral rectangular de la PSD. */
export function potenciaEnBanda(frecuencias: ArrayLike<number>, psd: ArrayLike<number>, f1: number, f2: number): number {
  if (frecuencias.length < 2) return 0;
  const df = frecuencias[1] - frecuencias[0];
  let s = 0;
  for (let k = 0; k < frecuencias.length; k++) {
    const f = frecuencias[k];
    if (f >= f1 && f < f2) s += psd[k];
  }
  return s * df;
}

/** Potencia absoluta, relativa (%) y razón α/β en las 5 bandas. */
export function potenciaPorBandas(frecuencias: ArrayLike<number>, psd: ArrayLike<number>): PotenciaBandas {
  const fn = frecuencias[frecuencias.length - 1];
  const tope = Math.min(FRECUENCIA_TOTAL_MAX, fn + 1e-9);
  const total = potenciaEnBanda(frecuencias, psd, FRECUENCIA_TOTAL_MIN, tope + 1e-9);
  const absoluta = {} as Record<IdBanda, number>;
  const relativa = {} as Record<IdBanda, number>;
  for (const b of BANDAS) {
    const p = potenciaEnBanda(frecuencias, psd, b.min, Math.min(b.max, tope + 1e-9));
    absoluta[b.id] = p;
    relativa[b.id] = total > 0 ? (100 * p) / total : 0;
  }
  const razonAlfaBeta = absoluta.beta > 0 ? absoluta.alfa / absoluta.beta : 0;
  return { absoluta, relativa, total, razonAlfaBeta };
}

/** Frecuencia del máximo de la PSD en [fmin, fmax] con interpolación parabólica. */
export function frecuenciaPico(
  frecuencias: ArrayLike<number>,
  psd: ArrayLike<number>,
  fmin: number,
  fmax: number,
): { frecuencia: number; potencia: number } | null {
  let mejor = -1;
  for (let k = 1; k < frecuencias.length - 1; k++) {
    const f = frecuencias[k];
    if (f < fmin || f > fmax) continue;
    if (mejor < 0 || psd[k] > psd[mejor]) mejor = k;
  }
  if (mejor < 0) return null;
  const y0 = psd[mejor - 1];
  const y1 = psd[mejor];
  const y2 = psd[mejor + 1];
  const den = y0 - 2 * y1 + y2;
  const delta = den !== 0 ? (0.5 * (y0 - y2)) / den : 0;
  const df = frecuencias[1] - frecuencias[0];
  const d = Math.max(-1, Math.min(1, delta));
  return { frecuencia: frecuencias[mejor] + d * df, potencia: y1 };
}

export function aDb(x: number): number {
  return 10 * Math.log10(Math.max(x, 1e-20));
}

export interface AjusteAperiodico {
  /** log10(PSD) = offset − exponente · log10(f) */
  offset: number;
  exponente: number;
  r2: number;
}

/**
 * Ajuste lineal log-log del fondo aperiódico 1/f^χ, excluyendo la zona 7-14 Hz
 * donde suele estar el pico alfa (regresión por mínimos cuadrados).
 */
export function ajusteAperiodico(
  frecuencias: ArrayLike<number>,
  psd: ArrayLike<number>,
  fmin = 2,
  fmax = 40,
  excluir: [number, number] = [7, 14],
): AjusteAperiodico | null {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let k = 0; k < frecuencias.length; k++) {
    const f = frecuencias[k];
    if (f < fmin || f > fmax || (f >= excluir[0] && f <= excluir[1]) || psd[k] <= 0) continue;
    xs.push(Math.log10(f));
    ys.push(Math.log10(psd[k]));
  }
  if (xs.length < 4) return null;
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  const pendiente = sxy / sxx;
  const offset = my - pendiente * mx;
  const r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 0;
  return { offset, exponente: -pendiente, r2 };
}

export function curvaAperiodica(frecuencias: ArrayLike<number>, ajuste: AjusteAperiodico): number[] {
  const out: number[] = [];
  for (let k = 0; k < frecuencias.length; k++) {
    const f = Math.max(frecuencias[k], 1e-3);
    out.push(10 ** (ajuste.offset - ajuste.exponente * Math.log10(f)));
  }
  return out;
}

/** Estadísticos básicos en el dominio del tiempo. */
export interface MetricasTiempo {
  rms: number;
  picoAPico: number;
  media: number;
  desviacion: number;
  minimo: number;
  maximo: number;
  duracionS: number;
  muestras: number;
}

export function metricasTiempo(x: ArrayLike<number>, fs: number): MetricasTiempo {
  const n = x.length;
  if (n === 0) return { rms: 0, picoAPico: 0, media: 0, desviacion: 0, minimo: 0, maximo: 0, duracionS: 0, muestras: 0 };
  let s = 0;
  let s2 = 0;
  let mn = Infinity;
  let mx = -Infinity;
  for (let i = 0; i < n; i++) {
    const v = x[i];
    s += v;
    s2 += v * v;
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  const media = s / n;
  const varianza = Math.max(0, s2 / n - media * media);
  return {
    rms: Math.sqrt(s2 / n),
    picoAPico: mx - mn,
    media,
    desviacion: Math.sqrt(varianza),
    minimo: mn,
    maximo: mx,
    duracionS: n / fs,
    muestras: n,
  };
}

/** Redondeo para reducir el tamaño de las respuestas JSON. */
export function redondear(v: ArrayLike<number>, decimales = 3): number[] {
  const f = 10 ** decimales;
  const out = new Array<number>(v.length);
  for (let i = 0; i < v.length; i++) {
    const r = Math.round(v[i] * f) / f;
    out[i] = Number.isFinite(r) ? r : 0;
  }
  return out;
}
