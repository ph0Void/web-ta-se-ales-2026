/**
 * Análisis completo de una señal en los tres dominios (tiempo, frecuencia, tiempo-frecuencia).
 * Compartido por PhysioNet (/api/eeg/[sujeto]) y por los archivos subidos (/api/upload).
 */
import { ajusteAperiodico, curvaAperiodica, fftUnilateral, frecuenciaPico, metricasTiempo, potenciaPorBandas, redondear, welch, type MetricasTiempo } from "./spectral";
import { filtrarEEG } from "./filters";
import { interpolarIDW, construirPuntos, type MallaTopo } from "./topomap";
import { POSICIONES_2D } from "./montage";
import type { ConfigFiltro, PotenciaBandas } from "./types";

export interface ParametrosAnalisis {
  filtro: ConfigFiltro;
  nperseg: number;
  nfft: number;
  solape: number;
  fmaxEspectrograma: number;
}

export interface SerieAnalizada {
  id: string;
  etiqueta: string;
  canal: string;
  color: string;
  fs: number;
  duracionS: number;
  muestras: number;
  tiempo: number[];
  crudo: number[];
  filtrado: number[];
  metricasCrudo: MetricasTiempo;
  metricasFiltrado: MetricasTiempo;
  fft: { f: number[]; amp: number[] };
  welch: { f: number[]; psd: number[]; resolucionHz: number; nSegmentos: number; nperseg: number };
  bandas: PotenciaBandas;
  picoDominanteHz: number | null;
  picoAlfaHz: number | null;
  picoAlfaPsd: number | null;
  aperiodico: { offset: number; exponente: number; r2: number; curva: number[] } | null;
}

export interface TopoSerie {
  id: string;
  etiqueta: string;
  valores: Record<string, number>;
  malla: MallaTopo | null;
}

/** Decimación min/max: conserva picos para dibujar señales largas sin perder transitorios. */
export function decimarMinMax(x: ArrayLike<number>, fs: number, maxPuntos = 12000): { t: number[]; y: number[] } {
  const n = x.length;
  if (n <= maxPuntos) {
    const t = new Array<number>(n);
    for (let i = 0; i < n; i++) t[i] = Math.round((i / fs) * 10000) / 10000;
    return { t, y: redondear(x, 3) };
  }
  const bloques = Math.floor(maxPuntos / 2);
  const tam = Math.ceil(n / bloques);
  const t: number[] = [];
  const y: number[] = [];
  for (let b = 0; b < n; b += tam) {
    let mn = Infinity;
    let mx = -Infinity;
    let imn = b;
    let imx = b;
    const fin = Math.min(n, b + tam);
    for (let i = b; i < fin; i++) {
      if (x[i] < mn) {
        mn = x[i];
        imn = i;
      }
      if (x[i] > mx) {
        mx = x[i];
        imx = i;
      }
    }
    const [a, c] = imn < imx ? [imn, imx] : [imx, imn];
    t.push(a / fs, c / fs);
    y.push(x[a], x[c]);
  }
  return { t: redondear(t, 4), y: redondear(y, 3) };
}

export function analizarSerie(
  id: string,
  etiqueta: string,
  canal: string,
  color: string,
  crudo: ArrayLike<number>,
  filtrado: ArrayLike<number>,
  fs: number,
  p: ParametrosAnalisis,
): SerieAnalizada {
  const dc = decimarMinMax(crudo, fs);
  const df = decimarMinMax(filtrado, fs);
  const f = fftUnilateral(filtrado, fs);
  const fMaxPlot = Math.min(f.frecuencias[f.frecuencias.length - 1], 100);
  const kFft = f.frecuencias.findIndex((v) => v > fMaxPlot);
  const kf = kFft < 0 ? f.frecuencias.length : kFft;
  const w = welch(filtrado, fs, { nperseg: p.nperseg });
  const bandas = potenciaPorBandas(w.frecuencias, w.psd);
  const dominante = frecuenciaPico(w.frecuencias, w.psd, Math.max(p.filtro.fmin, 0.5), Math.min(p.filtro.fmax, fs / 2 - 0.5));
  const alfa = frecuenciaPico(w.frecuencias, w.psd, 7, 13);
  const ap = ajusteAperiodico(w.frecuencias, w.psd, 2, Math.min(40, fs / 2 - 1));
  const kw = Math.min(w.frecuencias.length, Math.ceil(Math.min(100, fs / 2) / (w.frecuencias[1] - w.frecuencias[0])) + 1);
  const fw = w.frecuencias.subarray(0, kw);
  return {
    id,
    etiqueta,
    canal,
    color,
    fs,
    duracionS: crudo.length / fs,
    muestras: crudo.length,
    tiempo: df.t,
    crudo: dc.y.length === df.y.length ? dc.y : redondear(crudo, 3).slice(0, df.y.length),
    filtrado: df.y,
    metricasCrudo: metricasTiempo(crudo, fs),
    metricasFiltrado: metricasTiempo(filtrado, fs),
    fft: { f: redondear(f.frecuencias.subarray(0, kf), 3), amp: redondear(f.amplitud.subarray(0, kf), 4) },
    welch: {
      f: redondear(fw, 3),
      psd: redondear(w.psd.subarray(0, kw), 5),
      resolucionHz: w.resolucionHz,
      nSegmentos: w.nSegmentos,
      nperseg: Math.min(p.nperseg, crudo.length),
    },
    bandas,
    picoDominanteHz: dominante ? dominante.frecuencia : null,
    picoAlfaHz: alfa ? alfa.frecuencia : null,
    picoAlfaPsd: alfa ? alfa.potencia : null,
    aperiodico: ap ? { offset: ap.offset, exponente: ap.exponente, r2: ap.r2, curva: redondear(curvaAperiodica(fw, ap), 5) } : null,
  };
}

/** Potencia alfa (µV²) por electrodo con posición conocida + malla IDW. */
export function construirTopoAlfa(
  id: string,
  etiqueta: string,
  canales: Record<string, ArrayLike<number>>,
  fs: number,
  filtro: ConfigFiltro,
  nperseg: number,
): TopoSerie {
  const valores: Record<string, number> = {};
  for (const [nombre, datos] of Object.entries(canales)) {
    if (!(nombre in POSICIONES_2D)) continue;
    const f = filtrarEEG(datos, fs, filtro);
    const w = welch(f, fs, { nperseg: Math.min(nperseg, f.length) });
    valores[nombre] = Math.round(potenciaPorBandas(w.frecuencias, w.psd).absoluta.alfa * 1000) / 1000;
  }
  const malla = interpolarIDW(construirPuntos(valores), 40);
  return { id, etiqueta, valores, malla };
}

export interface ComparacionTramos {
  canal: string;
  a: { rango: [number, number]; f: number[]; psd: number[]; bandas: PotenciaBandas };
  b: { rango: [number, number]; f: number[]; psd: number[]; bandas: PotenciaBandas };
}

export function compararTramos(
  canal: string,
  filtrado: ArrayLike<number>,
  fs: number,
  ra: [number, number],
  rb: [number, number],
  nperseg: number,
): ComparacionTramos {
  const tramo = (r: [number, number]) => {
    const i0 = Math.max(0, Math.floor(r[0] * fs));
    const i1 = Math.min(filtrado.length, Math.ceil(r[1] * fs));
    const seg = Array.prototype.slice.call(filtrado, i0, Math.max(i1, i0 + 16)) as number[];
    const w = welch(seg, fs, { nperseg: Math.min(nperseg, seg.length) });
    const kw = Math.min(w.frecuencias.length, Math.ceil(Math.min(100, fs / 2) / (w.frecuencias[1] - w.frecuencias[0])) + 1);
    return {
      rango: r,
      f: redondear(w.frecuencias.subarray(0, kw), 3),
      psd: redondear(w.psd.subarray(0, kw), 5),
      bandas: potenciaPorBandas(w.frecuencias, w.psd),
    };
  };
  return { canal, a: tramo(ra), b: tramo(rb) };
}
