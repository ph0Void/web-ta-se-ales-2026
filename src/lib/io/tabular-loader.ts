/**
 * Cargador inteligente de archivos tabulares: .csv (papaparse), .xlsx y .xls (SheetJS).
 *
 *  - CSV: detecta delimitador (, ; \t |), codificación (UTF-8 / Windows-1252) y encabezados.
 *  - Excel: lectura por hoja, con selector de hoja si el libro tiene varias pestañas.
 *  - Detecta columnas numéricas (canales), columna de tiempo y columna de etiquetas.
 *  - Calcula fs = 1/Δt (y fN = fs/2), interpola NaN y escala a µV.
 *
 * Funciona igual en Node.js (servidor) y en el navegador. Cubierto por pruebas Vitest.
 */
import Papa from "papaparse";
import * as XLSX from "xlsx";

export type TipoArchivo = "csv" | "xlsx" | "xls";
export type Celda = string | number | null;
export type EscalaSenal = "uV" | "mV" | "V";

export interface TablaCruda {
  nombreArchivo: string;
  tipo: TipoArchivo;
  hojas: string[];
  hojaActiva: string | null;
  delimitador: string | null;
  codificacion: string;
  tieneEncabezado: boolean;
  encabezados: string[];
  filas: Celda[][];
}

export interface ColumnasDetectadas {
  numericas: string[];
  tiempo: string | null;
  etiqueta: string | null;
}

export interface EstimacionFs {
  fs: number;
  dt: number;
  uniforme: boolean;
}

export interface OpcionesSenales {
  canales: string[];
  columnaTiempo?: string | null;
  fs?: number | null;
  escala: EscalaSenal;
  columnaEtiqueta?: string | null;
}

export interface TramoEtiquetado {
  etiqueta: string;
  inicioS: number;
  finS: number;
}

export interface SenalesTabulares {
  fs: number;
  fn: number;
  fsOrigen: "columna-tiempo" | "manual";
  duracionS: number;
  canales: { nombre: string; datos: Float64Array }[];
  nInterpolados: number;
  tramos: TramoEtiquetado[];
  etiquetas: string[];
}

export function tipoDesdeNombre(nombre: string): TipoArchivo | null {
  const ext = nombre.toLowerCase().split(".").pop() ?? "";
  if (ext === "csv" || ext === "txt" || ext === "tsv") return "csv";
  if (ext === "xlsx") return "xlsx";
  if (ext === "xls") return "xls";
  return null;
}

/** Decodifica bytes: UTF-8 estricto y, si falla, Windows-1252 (Excel en español). */
export function decodificarTexto(bytes: Uint8Array): { texto: string; codificacion: string } {
  let ini = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) ini = 3;
  const datos = bytes.subarray(ini);
  try {
    return { texto: new TextDecoder("utf-8", { fatal: true }).decode(datos), codificacion: "UTF-8" };
  } catch {
    return { texto: new TextDecoder("windows-1252").decode(datos), codificacion: "Windows-1252" };
  }
}

const VALORES_NULOS = new Set(["", "nan", "na", "n/a", "null", "none", "-", "--", "#n/a", "inf", "-inf"]);

export function aNumero(c: Celda | undefined): number | null {
  if (c === null || c === undefined) return null;
  if (typeof c === "number") return Number.isFinite(c) ? c : null;
  const t = c.trim();
  if (VALORES_NULOS.has(t.toLowerCase())) return null;
  const normal = /^-?\d+,\d+(e[+-]?\d+)?$/i.test(t) ? t.replace(",", ".") : t;
  const n = Number(normal);
  return Number.isFinite(n) ? n : null;
}

function esVacia(c: Celda | undefined): boolean {
  return c === null || c === undefined || (typeof c === "string" && c.trim() === "");
}

function nombresUnicos(crudos: string[]): string[] {
  const usados = new Set<string>();
  return crudos.map((n, i) => {
    let base = n.trim() || `Col${i + 1}`;
    let nombre = base;
    let k = 2;
    while (usados.has(nombre)) nombre = `${base}_${k++}`;
    usados.add(nombre);
    return nombre;
  });
}

function construirTabla(
  matriz: Celda[][],
  meta: Pick<TablaCruda, "nombreArchivo" | "tipo" | "hojas" | "hojaActiva" | "delimitador" | "codificacion">,
): TablaCruda {
  const filasNoVacias = matriz.filter((f) => f.some((c) => !esVacia(c)));
  if (filasNoVacias.length === 0) throw new Error("El archivo no contiene datos");
  const nCols = Math.max(...filasNoVacias.map((f) => f.length));
  const pad = (f: Celda[]): Celda[] => Array.from({ length: nCols }, (_, i) => (i < f.length ? f[i] : null));
  const primera = pad(filasNoVacias[0]);
  const noVacias = primera.filter((c) => !esVacia(c));
  const textuales = noVacias.filter((c) => aNumero(c) === null).length;
  const tieneEncabezado = noVacias.length > 0 && textuales >= Math.ceil(noVacias.length / 2);
  const encabezados = tieneEncabezado
    ? nombresUnicos(primera.map((c) => (esVacia(c) ? "" : String(c))))
    : Array.from({ length: nCols }, (_, i) => `CH${i + 1}`);
  const cuerpo = (tieneEncabezado ? filasNoVacias.slice(1) : filasNoVacias).map(pad);
  return { ...meta, tieneEncabezado, encabezados, filas: cuerpo };
}

/** Lee un .csv / .xlsx / .xls a una tabla cruda (matriz de celdas + encabezados). */
export function leerTabular(buffer: ArrayBuffer | Uint8Array, nombreArchivo: string, hoja?: string | null): TablaCruda {
  const tipo = tipoDesdeNombre(nombreArchivo);
  if (!tipo) throw new Error("Formato no soportado. Use .csv, .xlsx, .xls o .edf");
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (tipo === "csv") {
    const { texto, codificacion } = decodificarTexto(bytes);
    const res = Papa.parse<string[]>(texto, {
      delimitersToGuess: [",", ";", "\t", "|"],
      skipEmptyLines: "greedy",
    });
    const matriz = (res.data as string[][]).map((f) => f.map((c) => (c === undefined ? null : c)));
    return construirTabla(matriz, {
      nombreArchivo,
      tipo,
      hojas: [],
      hojaActiva: null,
      delimitador: res.meta.delimiter ?? ",",
      codificacion,
    });
  }
  const libro = XLSX.read(bytes, { type: "array" });
  const hojas = libro.SheetNames;
  if (hojas.length === 0) throw new Error("El libro de Excel no tiene hojas");
  const activa = hoja && hojas.includes(hoja) ? hoja : hojas[0];
  const ws = libro.Sheets[activa];
  const matriz = XLSX.utils.sheet_to_json<Celda[]>(ws, { header: 1, raw: true, defval: null, blankrows: false });
  return construirTabla(matriz, { nombreArchivo, tipo, hojas, hojaActiva: activa, delimitador: null, codificacion: "binario" });
}

/** Valores numéricos de una columna (null donde no hay número). */
export function columnaNumerica(tabla: TablaCruda, nombre: string): (number | null)[] {
  const idx = tabla.encabezados.indexOf(nombre);
  if (idx < 0) throw new Error(`Columna no encontrada: ${nombre}`);
  return tabla.filas.map((f) => aNumero(f[idx]));
}

const RE_TIEMPO = /^(time|tiempo|t|timestamp|seg|segundos|sec|seconds|s|ms|time_s|time_ms|tiempo_s|tiempo_ms)$/i;
const RE_ETIQUETA = /^(estado|condicion|condición|label|etiqueta|clase|class|state|stage|evento|marker|marca)$/i;
const RE_INDICE = /^(index|indice|índice|n|muestra|sample|id|#|unnamed:?\s*0)$/i;

/** Detecta canales numéricos, columna de tiempo y columna de etiquetas. */
export function detectarColumnas(tabla: TablaCruda): ColumnasDetectadas {
  const numericas: string[] = [];
  let tiempo: string | null = null;
  let etiqueta: string | null = null;
  tabla.encabezados.forEach((nombre, idx) => {
    const valores = tabla.filas.map((f) => f[idx]).filter((c) => !esVacia(c));
    if (valores.length === 0) return;
    const nums = valores.filter((c) => aNumero(c) !== null).length;
    const ratio = nums / valores.length;
    if (ratio >= 0.9) {
      if (RE_TIEMPO.test(nombre.trim()) || /(^|[_\s])(time|tiempo|timestamp)([_\s]|$)/i.test(nombre)) {
        if (!tiempo) tiempo = nombre;
        return;
      }
      if (RE_INDICE.test(nombre.trim())) return;
      numericas.push(nombre);
    } else if (!etiqueta && (RE_ETIQUETA.test(nombre.trim()) || ratio < 0.2)) {
      const distintos = new Set(valores.map((c) => String(c))).size;
      if (distintos <= Math.max(12, valores.length * 0.05)) etiqueta = nombre;
    }
  });
  return { numericas, tiempo, etiqueta };
}

/** fs = 1/Δt con la mediana de las diferencias; indica si el muestreo es uniforme. */
export function estimarFs(tiempos: (number | null)[], nombreColumna = ""): EstimacionFs | null {
  const t = tiempos.filter((v): v is number => v !== null);
  if (t.length < 3) return null;
  const difs: number[] = [];
  for (let i = 1; i < t.length; i++) {
    const d = t[i] - t[i - 1];
    if (d > 0) difs.push(d);
  }
  if (difs.length === 0) return null;
  const orden = difs.slice().sort((a, b) => a - b);
  let dt = orden[Math.floor(orden.length / 2)];
  if (/ms|mili/i.test(nombreColumna)) dt /= 1000;
  else if (/(^|[_\s])(us|µs|micro)/i.test(nombreColumna)) dt /= 1e6;
  const desv = difs.reduce((a, b) => a + Math.abs(b - orden[Math.floor(orden.length / 2)]), 0) / difs.length;
  return { fs: 1 / dt, dt, uniforme: desv / orden[Math.floor(orden.length / 2)] < 0.05 };
}

/** Interpolación lineal de NaN (extremos: valor más cercano). Devuelve cuántos se rellenaron. */
export function interpolarHuecos(valores: (number | null)[]): { datos: Float64Array; interpolados: number } {
  const n = valores.length;
  const datos = new Float64Array(n);
  let interpolados = 0;
  let ultimo = -1;
  for (let i = 0; i < n; i++) {
    const v = valores[i];
    if (v === null) continue;
    if (ultimo === -1) {
      for (let j = 0; j < i; j++) {
        datos[j] = v;
        interpolados++;
      }
    } else if (i - ultimo > 1) {
      const v0 = datos[ultimo];
      for (let j = ultimo + 1; j < i; j++) {
        datos[j] = v0 + ((v - v0) * (j - ultimo)) / (i - ultimo);
        interpolados++;
      }
    }
    datos[i] = v;
    ultimo = i;
  }
  if (ultimo === -1) return { datos, interpolados: 0 };
  for (let j = ultimo + 1; j < n; j++) {
    datos[j] = datos[ultimo];
    interpolados++;
  }
  return { datos, interpolados };
}

const FACTOR_ESCALA: Record<EscalaSenal, number> = { uV: 1, mV: 1e3, V: 1e6 };

/** Construye señales (µV) a partir de la tabla y las opciones elegidas por el usuario. */
export function construirSenales(tabla: TablaCruda, opciones: OpcionesSenales): SenalesTabulares {
  if (opciones.canales.length === 0) throw new Error("Seleccione al menos un canal numérico");
  let fs: number | null = opciones.fs && opciones.fs > 0 ? opciones.fs : null;
  let fsOrigen: SenalesTabulares["fsOrigen"] = "manual";
  if (!fs && opciones.columnaTiempo) {
    const est = estimarFs(columnaNumerica(tabla, opciones.columnaTiempo), opciones.columnaTiempo);
    if (est) {
      fs = est.fs;
      fsOrigen = "columna-tiempo";
    }
  }
  if (!fs) throw new Error("No se pudo determinar fs: indique la frecuencia de muestreo en Hz o una columna de tiempo válida");
  const factor = FACTOR_ESCALA[opciones.escala];
  let nInterpolados = 0;
  const canales = opciones.canales.map((nombre) => {
    const { datos, interpolados } = interpolarHuecos(columnaNumerica(tabla, nombre));
    nInterpolados += interpolados;
    if (factor !== 1) for (let i = 0; i < datos.length; i++) datos[i] *= factor;
    return { nombre, datos };
  });
  const n = canales[0].datos.length;

  const tramos: TramoEtiquetado[] = [];
  const etiquetas: string[] = [];
  if (opciones.columnaEtiqueta) {
    const idx = tabla.encabezados.indexOf(opciones.columnaEtiqueta);
    if (idx >= 0) {
      let actual: string | null = null;
      let ini = 0;
      tabla.filas.forEach((f, i) => {
        const v = esVacia(f[idx]) ? null : String(f[idx]).trim();
        if (v !== actual) {
          if (actual !== null) tramos.push({ etiqueta: actual, inicioS: ini / fs!, finS: i / fs! });
          actual = v;
          ini = i;
        }
        if (v !== null && !etiquetas.includes(v)) etiquetas.push(v);
      });
      if (actual !== null) tramos.push({ etiqueta: actual, inicioS: ini / fs, finS: tabla.filas.length / fs });
    }
  }
  return { fs, fn: fs / 2, fsOrigen, duracionS: n / fs, canales, nInterpolados, tramos, etiquetas };
}
