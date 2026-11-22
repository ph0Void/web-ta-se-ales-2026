/**
 * Generadores de señales PARAMÉTRICAS EDUCATIVAS (solo para los simuladores de la pestaña Inicio).
 *
 * ⚠ Estas ondas NO son EEG real: son sumas de sinusoides y ruido rosa etiquetadas como
 * "simulación didáctica". Toda la fisiología demostrada en Datos y Demo sale de PhysioNet
 * o de archivos subidos por el usuario.
 */
import type { IdBanda } from "./types";
import { BANDA } from "./bands";

/** Generador pseudoaleatorio determinista (mulberry32). */
export function crearRng(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/** Ruido rosa (1/f) por el algoritmo de Voss-McCartney, normalizado a RMS = 1. */
export function ruidoRosa(n: number, rng: () => number): Float64Array {
  const filas = 8;
  const valores = new Float64Array(filas);
  let suma = 0;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let k = 0;
    let c = i + 1;
    while ((c & 1) === 0 && k < filas - 1) {
      c >>= 1;
      k++;
    }
    suma -= valores[k];
    valores[k] = rng() * 2 - 1;
    suma += valores[k];
    out[i] = suma + (rng() * 2 - 1);
  }
  let m = 0;
  for (let i = 0; i < n; i++) m += out[i];
  m /= n;
  let v = 0;
  for (let i = 0; i < n; i++) v += (out[i] - m) ** 2;
  const sd = Math.sqrt(v / n) || 1;
  for (let i = 0; i < n; i++) out[i] = (out[i] - m) / sd;
  return out;
}

export type AmplitudesRitmos = Record<IdBanda, number> & { ruido: number };

/** Un ritmo cerebral = 3 sinusoides dentro de la banda con modulación de amplitud lenta. */
export function ritmoBanda(banda: IdBanda, amplitudRms: number, fs: number, n: number, semilla: number): Float64Array {
  const out = new Float64Array(n);
  if (amplitudRms <= 0) return out;
  const rng = crearRng(semilla);
  const { min, max } = BANDA[banda];
  const hi = Math.min(max, fs / 2 - 1);
  const lo = Math.min(min + 0.2, hi - 0.2);
  const nComp = 3;
  for (let c = 0; c < nComp; c++) {
    const f = lo + ((hi - lo) * (c + 0.5 + (rng() - 0.5) * 0.4)) / nComp;
    const fase = rng() * 2 * Math.PI;
    const fm = 0.15 + rng() * 0.25;
    const faseM = rng() * 2 * Math.PI;
    const amp = (amplitudRms * Math.SQRT2) / Math.sqrt(nComp);
    for (let i = 0; i < n; i++) {
      const t = i / fs;
      const mod = 0.75 + 0.25 * Math.sin(2 * Math.PI * fm * t + faseM);
      out[i] += amp * mod * Math.sin(2 * Math.PI * f * t + fase);
    }
  }
  return out;
}

export interface ComponentesSintesis {
  total: Float64Array;
  porBanda: Record<IdBanda, Float64Array>;
  ruido: Float64Array;
}

export function sintetizarRitmos(amp: AmplitudesRitmos, fs: number, duracionS: number, semilla = 7): ComponentesSintesis {
  const n = Math.round(fs * duracionS);
  const ids: IdBanda[] = ["delta", "theta", "alfa", "beta", "gamma"];
  const porBanda = {} as Record<IdBanda, Float64Array>;
  ids.forEach((id, i) => {
    porBanda[id] = ritmoBanda(id, amp[id], fs, n, semilla + i * 101);
  });
  const rosa = ruidoRosa(n, crearRng(semilla + 999));
  const ruido = new Float64Array(n);
  for (let i = 0; i < n; i++) ruido[i] = rosa[i] * amp.ruido;
  const total = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = ruido[i];
    for (const id of ids) s += porBanda[id][i];
    total[i] = s;
  }
  return { total, porBanda, ruido };
}

/** Estados fisiológicos preconfigurados del mezclador (amplitudes RMS en µV). */
export const ESTADOS_RITMOS: { id: string; nombre: string; amp: AmplitudesRitmos }[] = [
  { id: "cerrados", nombre: "Vigilia · ojos cerrados (O1)", amp: { delta: 4, theta: 5, alfa: 22, beta: 4, gamma: 1, ruido: 5 } },
  { id: "abiertos", nombre: "Vigilia · ojos abiertos / tarea", amp: { delta: 4, theta: 4, alfa: 5, beta: 9, gamma: 2, ruido: 5 } },
  { id: "n2", nombre: "Sueño N2", amp: { delta: 16, theta: 12, alfa: 4, beta: 6, gamma: 0.6, ruido: 4 } },
  { id: "n3", nombre: "Sueño N3", amp: { delta: 40, theta: 8, alfa: 3, beta: 1.5, gamma: 0.3, ruido: 3 } },
  { id: "rem", nombre: "Sueño REM", amp: { delta: 5, theta: 12, alfa: 6, beta: 4, gamma: 1.5, ruido: 4 } },
];

/**
 * Señal de 18 s con 3 estados + chirp final (laboratorio de espectrograma):
 *  0–6 s   ojos cerrados (α ≈ 10 Hz)
 *  6–11 s  tarea activa  (β ≈ 20 Hz)
 *  11–15 s somnolencia   (θ ≈ 6 Hz + δ ≈ 2 Hz)
 *  15–18 s chirp lineal  5 → 40 Hz
 */
export function senalTresEstadosChirp(fs: number, semilla = 11): Float64Array {
  const n = Math.round(18 * fs);
  const x = new Float64Array(n);
  const rng = crearRng(semilla);
  const rosa = ruidoRosa(n, rng);
  for (let i = 0; i < n; i++) {
    const t = i / fs;
    let v = rosa[i] * 3;
    if (t < 6) {
      v += 20 * Math.sin(2 * Math.PI * 10 * t) * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.4 * t));
    } else if (t < 11) {
      v += 8 * Math.sin(2 * Math.PI * 20 * t) + 5 * Math.sin(2 * Math.PI * 15 * t + 1);
    } else if (t < 15) {
      v += 14 * Math.sin(2 * Math.PI * 6 * t) + 16 * Math.sin(2 * Math.PI * 2 * t + 0.5);
    } else {
      const tc = t - 15;
      const f0 = 5;
      const f1 = 40;
      const k = (f1 - f0) / 3;
      v += 12 * Math.sin(2 * Math.PI * (f0 * tc + 0.5 * k * tc * tc));
    }
    x[i] = v;
  }
  return x;
}
