/**
 * Espectrograma por STFT (Short-Time Fourier Transform) con ventana de Hann.
 *
 * Principio de incertidumbre tiempo-frecuencia (Gabor):  Δf · Δt ≈ 1
 *   Δf = fs / NFFT   (resolución en frecuencia)
 *   Δt = NFFT / fs   (duración de la ventana = resolución temporal)
 * Ventanas largas → buena resolución en frecuencia, mala en tiempo (y viceversa).
 */
import { espectroPotencia, ventanaHann } from "./fft";
import type { Espectrograma } from "./types";

export interface OpcionesStft {
  nfft: number;
  /** Fracción de solapamiento entre ventanas (0 – 0.95). */
  solape: number;
  /** Frecuencia máxima a conservar (Hz). */
  fmax?: number;
}

export function calcularEspectrograma(x: ArrayLike<number>, fs: number, opciones: OpcionesStft): Espectrograma {
  const n = x.length;
  let nfft = 2 ** Math.round(Math.log2(Math.max(8, opciones.nfft)));
  while (nfft > n && nfft > 8) nfft >>= 1;
  const solape = Math.min(0.95, Math.max(0, opciones.solape));
  const paso = Math.max(1, Math.round(nfft * (1 - solape)));
  const nTramas = n >= nfft ? Math.floor((n - nfft) / paso) + 1 : 0;
  const df = fs / nfft;
  const fmax = Math.min(opciones.fmax ?? fs / 2, fs / 2);
  const nFreq = Math.floor(fmax / df) + 1;
  const w = ventanaHann(nfft);
  let sw2 = 0;
  for (let i = 0; i < nfft; i++) sw2 += w[i] * w[i];
  const escala = 1 / (fs * sw2);

  const potencia: number[][] = Array.from({ length: nFreq }, () => new Array<number>(nTramas));
  const tiempos: number[] = [];
  const trama = new Float64Array(nfft);
  for (let t = 0; t < nTramas; t++) {
    const ini = t * paso;
    let m = 0;
    for (let i = 0; i < nfft; i++) m += x[ini + i];
    m /= nfft;
    for (let i = 0; i < nfft; i++) trama[i] = (x[ini + i] - m) * w[i];
    const p = espectroPotencia(trama, nfft);
    for (let k = 0; k < nFreq; k++) {
      const dosLados = k === 0 || k === nfft / 2 ? 1 : 2;
      const psd = p[k] * escala * dosLados;
      potencia[k][t] = Math.round(10 * Math.log10(Math.max(psd, 1e-20)) * 10) / 10;
    }
    tiempos.push(Math.round(((ini + nfft / 2) / fs) * 1000) / 1000);
  }
  const frecuencias = Array.from({ length: nFreq }, (_, k) => Math.round(k * df * 1000) / 1000);
  return { tiempos, frecuencias, potenciaDb: potencia, df, dt: nfft / fs, nfft, paso, pasoS: paso / fs };
}
