/**
 * Ingesta de archivos subidos (.csv, .xlsx, .xls, .edf): inspección asistida y análisis
 * completo en los tres dominios (tiempo, frecuencia, tiempo-frecuencia).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { analizarSerie, compararTramos, construirTopoAlfa, type ParametrosAnalisis, type SerieAnalizada, type TopoSerie } from "../eeg/analysis";
import { leerEdf, normalizarRegistro } from "../eeg/edf-reader";
import { filtrarEEG } from "../eeg/filters";
import { normalizarCanal, POSICIONES_2D } from "../eeg/montage";
import { calcularEspectrograma } from "../eeg/spectrogram";
import { construirSenales, detectarColumnas, estimarFs, leerTabular, tipoDesdeNombre, columnaNumerica, type EscalaSenal } from "../io/tabular-loader";
import type { InspeccionArchivo, ResultadoAnalisis } from "../../types/api";
import { DIR_UPLOADS } from "./eeg-service";
import { esEntornoServerless } from "./runtime";

export const TAMANO_MAX = 80 * 1024 * 1024;
const PALETA = ["#0EA5E9", "#F59E0B", "#10B981", "#8B5CF6", "#EC4899", "#EF4444", "#14B8A6", "#6366F1"];

/** Error tipado para que la ruta API distinga la indisponibilidad (503) de un fallo de validación. */
export class ErrorSubidaNoDisponible extends Error {
  readonly status = 503;

  constructor() {
    super("La subida de archivos no está disponible en este despliegue");
    this.name = "ErrorSubidaNoDisponible";
  }
}

export function guardarArchivo(nombre: string, bytes: Uint8Array): string {
  if (esEntornoServerless()) throw new ErrorSubidaNoDisponible();
  const id = crypto.randomBytes(6).toString("hex");
  const seguro = nombre.replace(/[^\w.\-]+/g, "_").slice(-80);
  try {
    fs.mkdirSync(DIR_UPLOADS, { recursive: true });
    fs.writeFileSync(path.join(DIR_UPLOADS, `${id}__${seguro}`), bytes);
  } catch {
    throw new ErrorSubidaNoDisponible();
  }
  return id;
}

export function buscarArchivo(id: string): { nombre: string; bytes: Uint8Array } | null {
  if (!/^[a-f0-9]{12}$/.test(id) || !fs.existsSync(DIR_UPLOADS)) return null;
  const f = fs.readdirSync(DIR_UPLOADS).find((n) => n.startsWith(`${id}__`));
  if (!f) return null;
  return { nombre: f.slice(id.length + 2), bytes: new Uint8Array(fs.readFileSync(path.join(DIR_UPLOADS, f))) };
}

export function inspeccionar(id: string, nombre: string, bytes: Uint8Array, hoja?: string | null): InspeccionArchivo {
  const ext = nombre.toLowerCase().endsWith(".edf");
  if (ext) {
    const reg = leerEdf(bytes);
    const norm = normalizarRegistro(reg);
    return {
      archivoId: id,
      nombre,
      tipo: "edf",
      hojas: [],
      hojaActiva: null,
      delimitador: null,
      codificacion: "binario",
      tieneEncabezado: true,
      columnas: norm.nombres,
      numericas: norm.nombres,
      columnaTiempo: null,
      columnaEtiqueta: null,
      fsEstimada: { fs: norm.fs, dt: 1 / norm.fs, uniforme: true },
      nFilas: norm.nombres.length ? norm.canales[norm.nombres[0]].length : 0,
      preview: [],
      edf: { canales: norm.nombres, fs: norm.fs, duracionS: norm.duracionS, paciente: reg.paciente },
    };
  }
  const tipo = tipoDesdeNombre(nombre);
  if (!tipo) throw new Error("Formato no soportado. Use .csv, .xlsx, .xls o .edf");
  const tabla = leerTabular(bytes, nombre, hoja);
  const det = detectarColumnas(tabla);
  const fsEst = det.tiempo ? estimarFs(columnaNumerica(tabla, det.tiempo), det.tiempo) : null;
  return {
    archivoId: id,
    nombre,
    tipo,
    hojas: tabla.hojas,
    hojaActiva: tabla.hojaActiva,
    delimitador: tabla.delimitador,
    codificacion: tabla.codificacion,
    tieneEncabezado: tabla.tieneEncabezado,
    columnas: tabla.encabezados,
    numericas: det.numericas,
    columnaTiempo: det.tiempo,
    columnaEtiqueta: det.etiqueta,
    fsEstimada: fsEst,
    nFilas: tabla.filas.length,
    preview: tabla.filas.slice(0, 8),
  };
}

export interface OpcionesArchivo {
  hoja?: string | null;
  canales: string[];
  columnaTiempo?: string | null;
  columnaEtiqueta?: string | null;
  fs?: number | null;
  escala: EscalaSenal;
  notchHz: number | null;
  fmin: number;
  fmax: number;
  nperseg: number;
  nfft: number;
  solape: number;
  fmaxEspectrograma: number;
  canalEspectrograma?: string | null;
  tramoA?: [number, number] | null;
  tramoB?: [number, number] | null;
}

export function analizarArchivo(nombre: string, bytes: Uint8Array, o: OpcionesArchivo): ResultadoAnalisis {
  const esEdf = nombre.toLowerCase().endsWith(".edf");
  let fs0: number;
  let datos: { nombre: string; datos: ArrayLike<number> }[];
  let todos: Record<string, ArrayLike<number>> = {};
  let meta: ResultadoAnalisis["meta"];
  let disponibles: string[];

  if (esEdf) {
    const norm = normalizarRegistro(leerEdf(bytes));
    fs0 = norm.fs;
    disponibles = norm.nombres;
    const sel = o.canales.filter((c) => c in norm.canales).slice(0, 8);
    const por = ["Oz", "O1", "Cz", norm.nombres[0]].find((c) => c in norm.canales) as string;
    datos = (sel.length ? sel : [por]).map((c) => ({ nombre: c, datos: norm.canales[c] }));
    todos = norm.canales;
    meta = { nInterpolados: 0, fsOrigen: "cabecera EDF", etiquetas: [], tramosEtiquetados: [], escala: "µV (cabecera EDF)" };
  } else {
    const tabla = leerTabular(bytes, nombre, o.hoja);
    const sen = construirSenales(tabla, {
      canales: o.canales.slice(0, 8),
      columnaTiempo: o.columnaTiempo,
      fs: o.fs,
      escala: o.escala,
      columnaEtiqueta: o.columnaEtiqueta,
    });
    fs0 = sen.fs;
    disponibles = tabla.encabezados;
    datos = sen.canales.map((c) => ({ nombre: c.nombre, datos: c.datos }));
    for (const c of sen.canales) todos[normalizarCanal(c.nombre)] = c.datos;
    meta = {
      nInterpolados: sen.nInterpolados,
      fsOrigen: sen.fsOrigen === "columna-tiempo" ? "1/Δt de la columna de tiempo" : "ingresada manualmente",
      etiquetas: sen.etiquetas,
      tramosEtiquetados: sen.tramos.slice(0, 60),
      escala: o.escala === "uV" ? "µV" : o.escala === "mV" ? "mV → µV" : "V → µV",
    };
  }
  if (datos.length === 0 || datos[0].datos.length < 32) throw new Error("La señal es demasiado corta para analizar (mínimo 32 muestras)");

  const fn = fs0 / 2;
  const fmaxEf = Math.min(o.fmax, fn * 0.9);
  const fminEf = Math.min(o.fmin, fmaxEf * 0.5);
  const filtro = { notchHz: o.notchHz && o.notchHz < fn * 0.98 ? o.notchHz : null, fmin: fminEf, fmax: fmaxEf };
  const nperseg = Math.max(16, Math.min(o.nperseg, datos[0].datos.length));
  const params: ParametrosAnalisis = { filtro, nperseg, nfft: o.nfft, solape: o.solape, fmaxEspectrograma: Math.min(o.fmaxEspectrograma, fn) };

  const filtrados: Record<string, Float64Array> = {};
  const series: SerieAnalizada[] = datos.map((d, i) => {
    const filt = filtrarEEG(d.datos, fs0, filtro);
    filtrados[d.nombre] = filt;
    return analizarSerie(`c${i}`, d.nombre, d.nombre, PALETA[i % PALETA.length], d.datos, filt, fs0, params);
  });
  const canalEsp = o.canalEspectrograma && o.canalEspectrograma in filtrados ? o.canalEspectrograma : datos[0].nombre;
  const serieEsp = series.find((s) => s.canal === canalEsp) ?? series[0];
  const espectrograma = {
    serieId: serieEsp.id,
    etiqueta: serieEsp.etiqueta,
    datos: calcularEspectrograma(filtrados[canalEsp], fs0, { nfft: o.nfft, solape: o.solape, fmax: params.fmaxEspectrograma }),
  };
  const dur = datos[0].datos.length / fs0;
  const comparacionTramos =
    o.tramoA && o.tramoB && o.tramoA[1] > o.tramoA[0] && o.tramoB[1] > o.tramoB[0]
      ? compararTramos(canalEsp, filtrados[canalEsp], fs0, [Math.max(0, o.tramoA[0]), Math.min(dur, o.tramoA[1])], [Math.max(0, o.tramoB[0]), Math.min(dur, o.tramoB[1])], nperseg)
      : null;

  const topo: TopoSerie[] = [];
  const conocidos = Object.keys(todos).filter((c) => c in POSICIONES_2D);
  if (conocidos.length >= 4) {
    const sub: Record<string, ArrayLike<number>> = {};
    for (const c of conocidos) sub[c] = todos[c];
    topo.push(construirTopoAlfa("archivo", "Potencia alfa (archivo)", sub, fs0, filtro, nperseg));
  }

  return {
    fuente: { tipo: "archivo", descripcion: `Archivo subido · ${nombre}`, nombre },
    fs: fs0,
    fn,
    canal: datos[0].nombre,
    canalesDisponibles: disponibles,
    series,
    espectrograma,
    topo,
    ica: null,
    parametros: { notchHz: filtro.notchHz, fmin: fminEf, fmax: fmaxEf, nperseg, nfft: o.nfft, solape: o.solape, usarIca: false },
    comparacionTramos,
    meta,
  };
}
