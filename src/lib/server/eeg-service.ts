/**
 * Servicio EEG del servidor: lee los EDF de PhysioNet (data/physionet/Sxxx/SxxxRyy.edf),
 * cachea registros, modelos FastICA (data/cache/) y líneas base por sujeto.
 *
 * Este módulo NO depende de la base de datos para poder usarse desde los scripts `tsx`.
 */
import fs from "node:fs";
import path from "node:path";
import { analizarSerie, construirTopoAlfa, type ParametrosAnalisis, type SerieAnalizada, type TopoSerie } from "../eeg/analysis";
import { leerEdf, normalizarRegistro } from "../eeg/edf-reader";
import { filtrarEEG } from "../eeg/filters";
import { aplicarIca, entrenarModeloIca, type ModeloIca } from "../eeg/ica";
import { calcularEspectrograma } from "../eeg/spectrogram";
import { CANALES_ICA } from "../eeg/montage";
import { metricasOccipitales, procesarRegistroCompleto, type ConfigPipeline, type LineaBaseSujeto } from "../eeg/pipeline";
import type { Espectrograma, RegistroNormalizado } from "../eeg/types";
import { COLOR_ABIERTOS, COLOR_CERRADOS } from "../eeg/bands";
import type { ResultadoAnalisis } from "../../types/api";
import { escrituraPersistenteHabilitada } from "./runtime";

export const DIR_DATOS = path.join(process.cwd(), "data");
export const DIR_PHYSIONET = path.join(DIR_DATOS, "physionet");
export const DIR_CACHE = path.join(DIR_DATOS, "cache");
export const DIR_UPLOADS = path.join(DIR_DATOS, "uploads");
export const DIR_REFERENCIA = path.join(DIR_DATOS, "referencia");
export const SUJETOS_EMBEBIDOS = ["S001", "S002", "S003"];
export type Corrida = "R01" | "R02";

interface CacheGlobal {
  registros: Map<string, RegistroNormalizado>;
  ica: Map<string, ModeloIca | null>;
  lineasBase: Map<string, LineaBaseSujeto>;
}
const g = globalThis as typeof globalThis & { __bergerCache?: CacheGlobal };
const cache: CacheGlobal = (g.__bergerCache ??= { registros: new Map(), ica: new Map(), lineasBase: new Map() });

export function validarSujeto(sujeto: string): string {
  if (!/^S\d{3}$/.test(sujeto)) throw new Error(`Sujeto inválido: ${sujeto}`);
  return sujeto;
}

export function rutaEdf(sujeto: string, corrida: Corrida): string {
  validarSujeto(sujeto);
  return path.join(DIR_PHYSIONET, sujeto, `${sujeto}${corrida}.edf`);
}

export interface InfoSujeto {
  id: string;
  r01: boolean;
  r02: boolean;
  embebido: boolean;
  icaEnCache: boolean;
}

export function listarSujetos(): InfoSujeto[] {
  if (!fs.existsSync(DIR_PHYSIONET)) return [];
  return fs
    .readdirSync(DIR_PHYSIONET)
    .filter((d) => /^S\d{3}$/.test(d))
    .sort()
    .map((id) => ({
      id,
      r01: fs.existsSync(rutaEdf(id, "R01")),
      r02: fs.existsSync(rutaEdf(id, "R02")),
      embebido: SUJETOS_EMBEBIDOS.includes(id),
      icaEnCache: escrituraPersistenteHabilitada() ? fs.existsSync(path.join(DIR_CACHE, `ica_${id}.json`)) : false,
    }))
    .filter((s) => s.r01 && s.r02);
}

export function cargarRegistro(sujeto: string, corrida: Corrida): RegistroNormalizado {
  const clave = `${sujeto}${corrida}`;
  const previo = cache.registros.get(clave);
  if (previo) return previo;
  const ruta = rutaEdf(sujeto, corrida);
  if (!fs.existsSync(ruta)) throw new Error(`No existe ${path.basename(ruta)}. Ejecute: npx tsx scripts/descargar-datos.ts`);
  const reg = normalizarRegistro(leerEdf(new Uint8Array(fs.readFileSync(ruta))));
  if (cache.registros.size > 10) {
    const primera = cache.registros.keys().next().value;
    if (primera) cache.registros.delete(primera);
  }
  cache.registros.set(clave, reg);
  return reg;
}

/** Configuración fija con la que se entrena FastICA (la matriz es espacial: sirve para cualquier filtro). */
const FILTRO_ENTRENAMIENTO = { notchHz: 60, fmin: 1, fmax: 40 };

export function obtenerModeloIca(sujeto: string, forzar = false): ModeloIca | null {
  validarSujeto(sujeto);
  if (!forzar && cache.ica.has(sujeto)) return cache.ica.get(sujeto) ?? null;
  const ruta = path.join(DIR_CACHE, `ica_${sujeto}.json`);
  if (!forzar && fs.existsSync(ruta)) {
    try {
      const m = JSON.parse(fs.readFileSync(ruta, "utf8")) as ModeloIca;
      cache.ica.set(sujeto, m);
      return m;
    } catch {
      /* caché corrupta: se recalcula */
    }
  }
  if (!fs.existsSync(rutaEdf(sujeto, "R01")) || !fs.existsSync(rutaEdf(sujeto, "R02"))) return null;
  const r01 = cargarRegistro(sujeto, "R01");
  const r02 = cargarRegistro(sujeto, "R02");
  const filtrados: Record<string, Float64Array> = {};
  for (const c of CANALES_ICA) {
    if (!(c in r01.canales) || !(c in r02.canales)) continue;
    const a = filtrarEEG(r01.canales[c], r01.fs, FILTRO_ENTRENAMIENTO);
    const b = filtrarEEG(r02.canales[c], r02.fs, FILTRO_ENTRENAMIENTO);
    const unido = new Float64Array(a.length + b.length);
    unido.set(a, 0);
    unido.set(b, a.length);
    filtrados[c] = unido;
  }
  const modelo = entrenarModeloIca(filtrados, r01.fs, `${sujeto} R01+R02`);
  if (escrituraPersistenteHabilitada()) {
    try {
      fs.mkdirSync(DIR_CACHE, { recursive: true });
      fs.writeFileSync(ruta, JSON.stringify(modelo));
    } catch {
      /* FS solo lectura: solo memoria */
    }
  }
  cache.ica.set(sujeto, modelo);
  return modelo;
}

/** Nº de modelos ICA en la caché en memoria de esta instancia (para /api/estado). */
export function tamanoCacheIca(): number {
  return cache.ica.size;
}

/** Potencias occipitales (µV²) de todo el registro de cada condición: línea base por sujeto. */
export function calcularLineaBase(sujeto: string, cfg: ConfigPipeline, usarIca: boolean): LineaBaseSujeto {
  const clave = `${sujeto}|${cfg.notchHz}|${cfg.fmin}|${cfg.fmax}|${usarIca}`;
  const previa = cache.lineasBase.get(clave);
  if (previa) return previa;
  const r01 = cargarRegistro(sujeto, "R01");
  const r02 = cargarRegistro(sujeto, "R02");
  const ica = usarIca ? obtenerModeloIca(sujeto) : null;
  const m1 = metricasOccipitales(procesarRegistroCompleto(r01, cfg, ica), r01.fs, 256);
  const m2 = metricasOccipitales(procesarRegistroCompleto(r02, cfg, ica), r02.fs, 256);
  const lb = { alfaAbiertos: m1.alfa, betaAbiertos: m1.beta, alfaCerrados: m2.alfa, betaCerrados: m2.beta };
  cache.lineasBase.set(clave, lb);
  return lb;
}

export function invalidarLineasBase(): void {
  cache.lineasBase.clear();
}

/** Canal completo filtrado (y limpiado con ICA si procede). */
function canalProcesado(
  reg: RegistroNormalizado,
  canal: string,
  filtro: { notchHz: number | null; fmin: number; fmax: number },
  ica: ModeloIca | null,
): { datos: Float64Array; icaAplicada: boolean } {
  if (ica && ica.canales.includes(canal) && ica.canales.every((c) => c in reg.canales)) {
    const entrada = ica.canales.map((c) => filtrarEEG(reg.canales[c], reg.fs, filtro));
    const idx = ica.canales.indexOf(canal);
    return { datos: aplicarIca(ica, entrada, [idx])[0], icaAplicada: ica.componentesParpadeo.length > 0 };
  }
  return { datos: filtrarEEG(reg.canales[canal], reg.fs, filtro), icaAplicada: false };
}

export interface ParamsSujeto {
  sujeto: string;
  canal: string;
  notchHz: number | null;
  fmin: number;
  fmax: number;
  nperseg: number;
  nfft: number;
  solape: number;
  fmaxEspectrograma: number;
  usarIca: boolean;
  condEspectrograma: Corrida;
  incluirTopo: boolean;
  incluirEspectrograma: boolean;
}

export function analizarSujeto(p: ParamsSujeto): ResultadoAnalisis {
  const r01 = cargarRegistro(p.sujeto, "R01");
  const r02 = cargarRegistro(p.sujeto, "R02");
  if (!(p.canal in r01.canales)) throw new Error(`El canal ${p.canal} no existe en el registro`);
  const filtro = { notchHz: p.notchHz, fmin: p.fmin, fmax: p.fmax };
  const params: ParametrosAnalisis = { filtro, nperseg: p.nperseg, nfft: p.nfft, solape: p.solape, fmaxEspectrograma: p.fmaxEspectrograma };
  const ica = p.usarIca ? obtenerModeloIca(p.sujeto) : null;
  const regs: [Corrida, RegistroNormalizado, string, string][] = [
    ["R01", r01, "Ojos abiertos (R01)", COLOR_ABIERTOS],
    ["R02", r02, "Ojos cerrados (R02)", COLOR_CERRADOS],
  ];
  const series: SerieAnalizada[] = [];
  const filtrados: Record<string, Float64Array> = {};
  let icaAplicada = false;
  for (const [id, reg, etiqueta, color] of regs) {
    const { datos, icaAplicada: ap } = canalProcesado(reg, p.canal, filtro, ica);
    icaAplicada = icaAplicada || ap;
    filtrados[id] = datos;
    series.push(analizarSerie(id, etiqueta, p.canal, color, reg.canales[p.canal], datos, reg.fs, params));
  }
  let espectrograma: ResultadoAnalisis["espectrograma"] = null;
  let espectrogramas: ResultadoAnalisis["espectrogramas"] = undefined;
  if (p.incluirEspectrograma) {
    espectrogramas = series.map((s) => ({
      serieId: s.id,
      etiqueta: s.etiqueta,
      datos: calcularEspectrograma(filtrados[s.id], r01.fs, {
        nfft: p.nfft,
        solape: p.solape,
        fmax: p.fmaxEspectrograma,
      }),
    }));
    espectrograma = espectrogramas.find((e) => e.serieId === p.condEspectrograma) ?? espectrogramas[1] ?? espectrogramas[0];
  }
  const topo: TopoSerie[] = [];
  if (p.incluirTopo) {
    for (const [id, reg, etiqueta] of regs) topo.push(construirTopoAlfa(id, etiqueta, reg.canales, reg.fs, filtro, p.nperseg));
  }
  return {
    fuente: { tipo: "physionet", sujeto: p.sujeto, descripcion: `PhysioNet eegmmidb · ${p.sujeto}` },
    fs: r01.fs,
    fn: r01.fs / 2,
    canal: p.canal,
    canalesDisponibles: r01.nombres,
    series,
    espectrograma,
    espectrogramas,
    topo,
    ica: ica
      ? {
          aplicada: icaAplicada,
          componentes: ica.componentesParpadeo,
          correlaciones: ica.componentesParpadeo.map((i) => Math.round(ica.correlacionFrontal[i] * 1000) / 1000),
          iteraciones: ica.iteraciones,
          convergio: ica.convergio,
        }
      : null,
    parametros: { notchHz: p.notchHz, fmin: p.fmin, fmax: p.fmax, nperseg: p.nperseg, nfft: p.nfft, solape: p.solape, usarIca: p.usarIca },
  };
}
