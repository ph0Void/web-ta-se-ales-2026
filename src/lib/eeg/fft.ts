/**
 * FFT radix-2 iterativa (Cooley-Tukey) implementada desde cero.
 *
 * X[k] = Σ x[n]·e^(−j2πkn/N).  Requiere N potencia de 2; para otros tamaños se
 * rellena con ceros (zero-padding) hasta la siguiente potencia de 2.
 */

interface Tablas {
  cos: Float64Array;
  sin: Float64Array;
  rev: Uint32Array;
}

const cacheTablas = new Map<number, Tablas>();

export function esPotenciaDe2(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

export function siguientePotenciade2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

function obtenerTablas(n: number): Tablas {
  const previa = cacheTablas.get(n);
  if (previa) return previa;
  const cos = new Float64Array(n / 2);
  const sin = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) {
    cos[k] = Math.cos((2 * Math.PI * k) / n);
    sin[k] = Math.sin((2 * Math.PI * k) / n);
  }
  const bits = Math.log2(n);
  const rev = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    let r = 0;
    for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b);
    rev[i] = r;
  }
  const t = { cos, sin, rev };
  cacheTablas.set(n, t);
  return t;
}

/** FFT directa in-place. `re` e `im` deben tener longitud potencia de 2. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (!esPotenciaDe2(n) || im.length !== n) throw new Error("La FFT requiere longitud potencia de 2");
  if (n === 1) return;
  const t = obtenerTablas(n);
  for (let i = 0; i < n; i++) {
    const j = t.rev[i];
    if (j > i) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const mitad = size >> 1;
    const paso = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0, k = 0; j < mitad; j++, k += paso) {
        const wr = t.cos[k];
        const wi = -t.sin[k];
        const a = i + j;
        const b = a + mitad;
        const tr = re[b] * wr - im[b] * wi;
        const ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
}

/**
 * |X[k]|² de una señal real para k = 0..nfft/2.
 * La señal se rellena con ceros hasta `nfft` (o se trunca si es más larga).
 */
export function espectroPotencia(x: ArrayLike<number>, nfft: number): Float64Array {
  const re = new Float64Array(nfft);
  const im = new Float64Array(nfft);
  const n = Math.min(x.length, nfft);
  for (let i = 0; i < n; i++) re[i] = x[i];
  fft(re, im);
  const out = new Float64Array(nfft / 2 + 1);
  for (let k = 0; k <= nfft / 2; k++) out[k] = re[k] * re[k] + im[k] * im[k];
  return out;
}

/** Ventana de Hann periódica (la misma que usa SciPy para análisis espectral). */
export function ventanaHann(n: number): Float64Array {
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
  return w;
}
