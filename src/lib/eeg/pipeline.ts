/**
 * Orquestador del pipeline de 8 nodos (7 etapas + Nodo 8 · Resultado).
 *
 *  1 Captura de video e IA ocular (EAR)       → llega del navegador
 *  2 Disparador anti-parpadeo                 → llega del navegador
 *  3 Segmentación EEG (ventana de 2 s)
 *  4 Filtrado digital (Notch + Butterworth filtfilt)
 *  5 Limpieza de artefactos (FastICA)
 *  6 Espectro PSD (Welch) + mapa alfa
 *  7 Clasificación del Efecto Berger
 *  8 Resultado
 *
 * Cada nodo devuelve estado, tiempo (ms), resumen de entrada/salida y `previewData`
 * (datos reales para el popup que aparece al pasar el mouse).
 */
import { puntuacionZ, similitudGauss, type ResumenCohorte } from "./cohorte";
import { filtrarEEG } from "./filters";
import { aplicarIca, type ModeloIca } from "./ica";
import { CANALES_ICA, GRUPO_OCCIPITAL, POSICIONES_2D } from "./montage";
import { frecuenciaPico, potenciaPorBandas, redondear, welch } from "./spectral";
import type { EstadoOcular, NodoTelemetria, PreviewNodo, RegistroNormalizado } from "./types";

export const TITULOS_NODOS = [
  "Captura de video e IA ocular (EAR)",
  "Disparador anti-parpadeo",
  "Segmentación EEG (occipital)",
  "Filtrado digital (Notch + Pasabanda)",
  "Limpieza de artefactos (FastICA)",
  "Espectro PSD y tiempo-frecuencia",
  "Clasificación Efecto Berger y registro",
  "Resultado",
] as const;

export const CLAVES_NODOS = ["captura", "disparador", "segmentacion", "filtrado", "ica", "espectro", "clasificacion", "resultado"] as const;

export interface LineaBaseSujeto {
  alfaAbiertos: number;
  betaAbiertos: number;
  alfaCerrados: number;
  betaCerrados: number;
}

export interface ConfigPipeline {
  notchHz: number;
  fmin: number;
  fmax: number;
  nperseg: number;
}

export interface EntradaPipeline {
  sujeto: string;
  segmento: "R01" | "R02";
  estado: EstadoOcular;
  fuente: string;
  ear: number | null;
  confianza: number | null;
  retardoMs: number;
  tiempoCapturaMs: number | null;
  registro: RegistroNormalizado;
  inicio: number;
  config: ConfigPipeline;
  ica: ModeloIca | null;
  usarIca: boolean;
  lineaBase: LineaBaseSujeto | null;
  cohorte: ResumenCohorte | null;
  /** nº de muestras nuevas a devolver para el trazado continuo (la ventana completa si es la primera). */
  nNuevas: number;
  inicial: boolean;
}

export interface MetricasVentana {
  marcaTiempo: number;
  estado: EstadoOcular;
  delta: number;
  theta: number;
  alfa: number;
  beta: number;
  gamma: number;
  razonAlfaBeta: number;
  deltaAlfaPct: number;
  estadoEeg: EstadoOcular;
  concordancia: boolean;
  similitudPct: number | null;
  picoAlfaHz: number | null;
}

export interface SalidaVentana {
  nodos: NodoTelemetria[];
  ondas: { canales: string[]; fs: number; datos: number[][]; inicial: boolean };
  psd: { frecuencias: number[]; porCanal: Record<string, number[]>; promedio: number[] };
  topo: { nombres: string[]; alfa: number[] };
  metricas: MetricasVentana;
  segmento: "R01" | "R02";
  t0: number;
  t1: number;
  tiempoTotalMs: number;
}

const ahora = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

function decimar(x: ArrayLike<number>, factor: number, dec = 1): number[] {
  const out: number[] = [];
  const f = 10 ** dec;
  for (let i = 0; i < x.length; i += factor) out.push(Math.round(x[i] * f) / f);
  return out;
}

function promedioPsd(psds: Float64Array[]): Float64Array {
  const n = psds[0].length;
  const out = new Float64Array(n);
  for (const p of psds) for (let k = 0; k < n; k++) out[k] += p[k] / psds.length;
  return out;
}

/** Filtra los canales indicados del registro completo y aplica ICA a los occipitales. */
export function procesarRegistroCompleto(
  registro: RegistroNormalizado,
  cfg: ConfigPipeline,
  ica: ModeloIca | null,
): Record<string, Float64Array> {
  const filtro = { notchHz: cfg.notchHz, fmin: cfg.fmin, fmax: cfg.fmax };
  const necesarios = Array.from(new Set<string>([...CANALES_ICA, ...GRUPO_OCCIPITAL])).filter((c) => c in registro.canales);
  const filtrados: Record<string, Float64Array> = {};
  for (const c of necesarios) filtrados[c] = filtrarEEG(registro.canales[c], registro.fs, filtro);
  if (!ica) return filtrados;
  const entrada = ica.canales.map((c) => filtrados[c]);
  const idxOcc = GRUPO_OCCIPITAL.map((c) => ica.canales.indexOf(c)).filter((i) => i >= 0);
  const limpios = aplicarIca(ica, entrada, idxOcc);
  const salida = { ...filtrados };
  idxOcc.forEach((idx, i) => {
    salida[ica.canales[idx]] = limpios[i];
  });
  return salida;
}

export interface MetricasOccipitales {
  frecuencias: Float64Array;
  psd: Float64Array;
  alfa: number;
  beta: number;
  delta: number;
  theta: number;
  gamma: number;
  razon: number;
  picoAlfaHz: number | null;
}

/** PSD promedio de O1, Oz, O2 y potencias absolutas por banda (µV²). */
export function metricasOccipitales(
  canales: Record<string, ArrayLike<number>>,
  fs: number,
  nperseg: number,
  nfft?: number,
): MetricasOccipitales {
  const psds: Float64Array[] = [];
  let frecuencias: Float64Array = new Float64Array(0);
  for (const c of GRUPO_OCCIPITAL) {
    if (!(c in canales)) continue;
    const w = welch(canales[c], fs, { nperseg, nfft });
    frecuencias = w.frecuencias;
    psds.push(w.psd);
  }
  if (psds.length === 0) throw new Error("El registro no contiene canales occipitales (O1, Oz, O2)");
  const psd = promedioPsd(psds);
  const b = potenciaPorBandas(frecuencias, psd);
  const pico = frecuenciaPico(frecuencias, psd, 7, 13);
  return {
    frecuencias,
    psd,
    alfa: b.absoluta.alfa,
    beta: b.absoluta.beta,
    delta: b.absoluta.delta,
    theta: b.absoluta.theta,
    gamma: b.absoluta.gamma,
    razon: b.razonAlfaBeta,
    picoAlfaHz: pico ? pico.frecuencia : null,
  };
}

export function ejecutarPipelineVentana(e: EntradaPipeline): SalidaVentana {
  const t00 = ahora();
  const { registro, config } = e;
  const fs = registro.fs;
  const win = Math.round(2 * fs);
  const ctx = Math.round(1 * fs);
  const n = registro.canales[registro.nombres[0]].length;
  const inicio = Math.max(0, Math.min(e.inicio, n - win));
  const segIni = Math.max(0, inicio - ctx);
  const segFin = Math.min(n, inicio + win + ctx);
  const offset = inicio - segIni;
  const t0 = inicio / fs;
  const t1 = (inicio + win) / fs;

  // ── Nodo 3: segmentación ─────────────────────────────────────────────
  let m0 = ahora();
  const segmento: Record<string, Float64Array> = {};
  for (const nombre of registro.nombres) segmento[nombre] = Float64Array.from(registro.canales[nombre].subarray(segIni, segFin));
  const msN3 = ahora() - m0;
  const canalVista = "Oz" in segmento ? "Oz" : registro.nombres[0];

  // ── Nodo 4: filtrado digital ─────────────────────────────────────────
  m0 = ahora();
  const filtro = { notchHz: config.notchHz, fmin: config.fmin, fmax: config.fmax };
  const filtrados: Record<string, Float64Array> = {};
  for (const nombre of registro.nombres) filtrados[nombre] = filtrarEEG(segmento[nombre], fs, filtro).subarray(offset, offset + win);
  const msN4 = ahora() - m0;

  // ── Nodo 5: ICA ──────────────────────────────────────────────────────
  m0 = ahora();
  const occ = GRUPO_OCCIPITAL.filter((c) => c in filtrados);
  const limpios: Record<string, Float64Array> = {};
  let alfaConservada: number | null = null;
  let removidos: number[] = [];
  let correlaciones: number[] = [];
  const usaIca = e.usarIca && e.ica !== null && e.ica.canales.every((c) => c in filtrados);
  if (usaIca && e.ica) {
    const modelo = e.ica;
    const entrada = modelo.canales.map((c) => filtrados[c]);
    const idxOcc = occ.map((c) => modelo.canales.indexOf(c));
    const res = aplicarIca(modelo, entrada, idxOcc);
    occ.forEach((c, i) => {
      limpios[c] = res[i];
    });
    removidos = modelo.componentesParpadeo;
    correlaciones = removidos.map((i) => Math.round(modelo.correlacionFrontal[i] * 100) / 100);
    const antes = potenciaPorBandas(...ps(welch(filtrados[canalVista], fs, { nperseg: 128, nfft: 256 }))).absoluta.alfa;
    const refCanal = limpios[canalVista] ?? filtrados[canalVista];
    const despues = potenciaPorBandas(...ps(welch(refCanal, fs, { nperseg: 128, nfft: 256 }))).absoluta.alfa;
    alfaConservada = antes > 0 ? (100 * despues) / antes : null;
  } else {
    for (const c of occ) limpios[c] = Float64Array.from(filtrados[c]);
  }
  const msN5 = ahora() - m0;

  // ── Nodo 6: PSD de Welch + mapa alfa ────────────────────────────────
  m0 = ahora();
  const nperseg = Math.min(config.nperseg, 160);
  const psdCanal: Record<string, Float64Array> = {};
  let frecuencias: Float64Array = new Float64Array(0);
  for (const c of occ) {
    const w = welch(limpios[c], fs, { nperseg, nfft: 256 });
    frecuencias = w.frecuencias;
    psdCanal[c] = w.psd;
  }
  const psdProm = promedioPsd(occ.map((c) => psdCanal[c]));
  const bandas = potenciaPorBandas(frecuencias, psdProm);
  const pico = frecuenciaPico(frecuencias, psdProm, 7, 13);
  const nombresTopo: string[] = [];
  const alfaTopo: number[] = [];
  for (const nombre of registro.nombres) {
    if (!(nombre in POSICIONES_2D)) continue;
    const w = welch(filtrados[nombre], fs, { nperseg, nfft: 256 });
    nombresTopo.push(nombre);
    alfaTopo.push(Math.round(potenciaPorBandas(w.frecuencias, w.psd).absoluta.alfa * 100) / 100);
  }
  const msN6 = ahora() - m0;

  // ── Nodo 7: clasificación ────────────────────────────────────────────
  m0 = ahora();
  const alfa = bandas.absoluta.alfa;
  const beta = bandas.absoluta.beta;
  const razon = bandas.razonAlfaBeta;
  const base = e.lineaBase;
  const deltaAlfaPct = base && base.alfaAbiertos > 0 ? ((alfa - base.alfaAbiertos) / base.alfaAbiertos) * 100 : 0;
  const umbral = e.cohorte?.umbralRazon ?? 1.2;
  const estadoEeg: EstadoOcular = razon > umbral ? "cerrados" : "abiertos";
  const concordancia = estadoEeg === e.estado;
  let similitudPct: number | null = null;
  if (e.cohorte && e.cohorte.n >= 3) {
    const ref = e.estado === "cerrados" ? e.cohorte.logRazonCerrados : e.cohorte.logRazonAbiertos;
    similitudPct = similitudGauss(Math.log10(Math.max(razon, 1e-9)), ref);
    // puntuacionZ se mantiene exportada por si se desea mostrar el valor z en la UI
    void puntuacionZ;
  }
  const msN7 = ahora() - m0;

  // ── Armado de la telemetría ──────────────────────────────────────────
  const idxVista = canalVista in limpios ? canalVista : occ[0];
  const antesPrev = decimar(filtrados[canalVista] ?? filtrados[idxVista], 2);
  const crudoPrev = decimar(
    quitar(segmento[canalVista].subarray(offset, offset + win)),
    2,
  );
  const despuesPrev = decimar(limpios[idxVista] ?? filtrados[idxVista], 2);
  const filtroPrev = decimar(filtrados[canalVista] ?? filtrados[idxVista], 2);
  const titulo = e.estado === "abiertos" ? "OJOS ABIERTOS" : "OJOS CERRADOS";
  const fN = (v: number, d = 2) => v.toFixed(d);
  const mk = (
    id: number,
    estadoNodo: NodoTelemetria["estado"],
    tiempoMs: number | null,
    resumenEntrada: string,
    resumenSalida: string,
    previewData: PreviewNodo,
  ): NodoTelemetria => ({
    id,
    clave: CLAVES_NODOS[id - 1],
    titulo: TITULOS_NODOS[id - 1],
    estado: estadoNodo,
    tiempoMs: tiempoMs === null ? null : Math.round(tiempoMs * 100) / 100,
    resumenEntrada,
    resumenSalida,
    previewData,
  });

  const fuenteTxt = e.fuente === "camara" ? "cámara web" : e.fuente === "imagen" ? "imagen subida" : "teclado (plan B)";
  const nodos: NodoTelemetria[] = [
    mk(
      1,
      "listo",
      e.tiempoCapturaMs,
      `Fotograma de ${fuenteTxt}`,
      e.ear !== null ? `EAR = ${fN(e.ear, 3)} · ${titulo}${e.confianza !== null ? ` (${Math.round(e.confianza * 100)} %)` : ""}` : `Estado manual: ${titulo}`,
      { tipo: "ojo", ear: e.ear, confianza: e.confianza, estado: e.estado, fuente: e.fuente },
    ),
    mk(
      2,
      "listo",
      e.retardoMs,
      `Estado crudo del ojo + estabilización de ${e.retardoMs} ms`,
      `Estado confirmado: ${titulo} → segmento ${e.segmento}`,
      { tipo: "disparador", estadoConfirmado: e.estado, retardoMs: e.retardoMs, fuente: e.fuente },
    ),
    mk(
      3,
      "listo",
      msN3,
      `EEG crudo ${e.segmento} · ${registro.nombres.length} canales · ${fs} Hz · sujeto ${e.sujeto}`,
      `Ventana 2 s [${fN(t0, 1)}–${fN(t1, 1)} s] · ${occ.join(", ")} + ${Math.max(0, (e.ica?.canales.length ?? 0) - occ.length)} canales de apoyo ICA`,
      { tipo: "segmento", segmento: e.segmento, canal: canalVista, fs, onda: crudoPrev, t0, t1 },
    ),
    mk(
      4,
      "listo",
      msN4,
      `${win} muestras × ${registro.nombres.length} canales (+1 s de contexto por lado)`,
      `Notch ${config.notchHz} Hz (Q=30) + Butterworth ${config.fmin}–${config.fmax} Hz · filtfilt (fase cero)`,
      { tipo: "filtro", fs: fs / 2, antes: crudoPrev, despues: filtroPrev, notchHz: config.notchHz, fmin: config.fmin, fmax: config.fmax },
    ),
    mk(
      5,
      usaIca ? "listo" : "listo",
      msN5,
      usaIca ? `${e.ica?.canales.length} canales filtrados → ${e.ica?.desmezcla.length} componentes independientes` : "ICA desactivada (sin modelo)",
      usaIca
        ? removidos.length
          ? `IC removidos: ${removidos.map((i) => `IC${i + 1}`).join(", ")} (r Fp = ${correlaciones.join(", ")}) · α conservada ${alfaConservada !== null ? fN(alfaConservada, 1) : "—"} %`
          : "Sin componentes de parpadeo significativos en este sujeto"
        : "Se continúa con la señal filtrada",
      { tipo: "ica", fs: fs / 2, antes: antesPrev, despues: despuesPrev, removidos, correlaciones, alfaConservadaPct: alfaConservada },
    ),
    mk(
      6,
      "listo",
      msN6,
      `${occ.length} canales occipitales limpios · Welch nperseg=${nperseg}`,
      `PSD: α = ${fN(alfa)} µV² · β = ${fN(beta)} µV² · pico α ${pico ? fN(pico.frecuencia, 1) : "—"} Hz`,
      {
        tipo: "espectro",
        frecuencias: redondear(frecuencias.subarray(0, Math.min(frecuencias.length, Math.ceil(46 / (frecuencias[1] - frecuencias[0])))), 2),
        psd: redondear(psdProm.subarray(0, Math.min(psdProm.length, Math.ceil(46 / (frecuencias[1] - frecuencias[0])))), 3),
        picoHz: pico ? pico.frecuencia : null,
      },
    ),
    mk(
      7,
      "listo",
      msN7,
      `α = ${fN(alfa)} µV², β = ${fN(beta)} µV², línea base ojos abiertos ${base ? fN(base.alfaAbiertos) : "—"} µV²`,
      `α/β = ${fN(razon)} (umbral ${fN(umbral)}) → EEG sugiere ${estadoEeg.toUpperCase()} · ${concordancia ? "concuerda" : "NO concuerda"} con la visión · Δα = ${deltaAlfaPct >= 0 ? "+" : ""}${fN(deltaAlfaPct, 1)} %`,
      { tipo: "clasificacion", alfa, beta, razon, deltaAlfaPct, estadoEeg, concordancia, similitudPct },
    ),
    mk(
      8,
      "listo",
      0,
      "Veredicto de los nodos 1–7",
      `${titulo} · α ${fN(alfa)} µV² · α/β ${fN(razon)} · Δα ${deltaAlfaPct >= 0 ? "+" : ""}${fN(deltaAlfaPct, 1)} %`,
      { tipo: "resultado", estado: e.estado, alfa, razon, deltaAlfaPct, titulo },
    ),
  ];

  const nNuevas = e.inicial ? win : Math.min(win, e.nNuevas);
  const nombresOnda = occ;
  const datos = nombresOnda.map((c) => redondear(limpios[c].subarray(win - nNuevas), 2));
  const porCanal: Record<string, number[]> = {};
  const kMax = Math.min(frecuencias.length, Math.ceil(46 / (frecuencias[1] - frecuencias[0])));
  for (const c of occ) porCanal[c] = redondear(psdCanal[c].subarray(0, kMax), 3);

  return {
    nodos,
    ondas: { canales: nombresOnda, fs, datos, inicial: e.inicial },
    psd: { frecuencias: redondear(frecuencias.subarray(0, kMax), 2), porCanal, promedio: redondear(psdProm.subarray(0, kMax), 3) },
    topo: { nombres: nombresTopo, alfa: alfaTopo },
    metricas: {
      marcaTiempo: Date.now(),
      estado: e.estado,
      delta: bandas.absoluta.delta,
      theta: bandas.absoluta.theta,
      alfa,
      beta,
      gamma: bandas.absoluta.gamma,
      razonAlfaBeta: razon,
      deltaAlfaPct,
      estadoEeg,
      concordancia,
      similitudPct,
      picoAlfaHz: pico ? pico.frecuencia : null,
    },
    segmento: e.segmento,
    t0,
    t1,
    tiempoTotalMs: ahora() - t00,
  };
}

/** Atajo: expande el resultado de welch() a los argumentos de potenciaPorBandas(). */
function ps(w: { frecuencias: Float64Array; psd: Float64Array }): [Float64Array, Float64Array] {
  return [w.frecuencias, w.psd];
}

function quitar(x: ArrayLike<number>): Float64Array {
  let m = 0;
  for (let i = 0; i < x.length; i++) m += x[i];
  m /= x.length || 1;
  const out = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = x[i] - m;
  return out;
}
