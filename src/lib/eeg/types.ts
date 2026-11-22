/**
 * Tipos compartidos del motor EEG (cliente y servidor).
 * Todo el vocabulario está en español para que el equipo pueda defender cada término.
 */

/** Estado ocular confirmado (clasificación del Efecto Berger). */
export type EstadoOcular = "abiertos" | "cerrados";

/** Identificadores de las 5 bandas cerebrales clásicas. */
export type IdBanda = "delta" | "theta" | "alfa" | "beta" | "gamma";

/** Una señal leída de un archivo EDF, ya escalada a microvoltios (µV). */
export interface SenalEdf {
  /** Nombre normalizado del electrodo (ej. "Oz", "Fp1"). */
  etiqueta: string;
  /** Nombre original tal como aparece en el archivo (ej. "Oz.."). */
  etiquetaOriginal: string;
  unidad: string;
  /** Frecuencia de muestreo en Hz. */
  fs: number;
  muestras: Float32Array;
}

export interface RegistroEdf {
  paciente: string;
  grabacion: string;
  fechaInicio: string;
  duracionS: number;
  numRegistros: number;
  senales: SenalEdf[];
}

/** Registro normalizado: canal → muestras en µV. */
export interface RegistroNormalizado {
  fs: number;
  duracionS: number;
  nombres: string[];
  canales: Record<string, Float32Array>;
}

/** Configuración de la cadena de filtrado digital. */
export interface ConfigFiltro {
  /** Frecuencia de red a eliminar con Notch (50 o 60 Hz); null = sin Notch. */
  notchHz: number | null;
  /** Corte inferior del pasabanda (Hz). */
  fmin: number;
  /** Corte superior del pasabanda (Hz). */
  fmax: number;
  /** Orden del Butterworth (par). Por defecto 4. */
  orden?: number;
}

export interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/** Definición de una banda de frecuencia con su código de color fijo. */
export interface BandaEEG {
  id: IdBanda;
  nombre: string;
  simbolo: string;
  min: number;
  max: number;
  /** Color de trazo / barras (código neurofisiológico fijo). */
  color: string;
  /** Color suave para sombrear la banda en las gráficas. */
  relleno: string;
  descripcion: string;
}

export interface ResultadoWelch {
  frecuencias: Float64Array;
  /** Densidad espectral de potencia en µV²/Hz. */
  psd: Float64Array;
  nSegmentos: number;
  /** Resolución en frecuencia verdadera (fs / nperseg). */
  resolucionHz: number;
}

export interface PotenciaBandas {
  absoluta: Record<IdBanda, number>;
  relativa: Record<IdBanda, number>;
  total: number;
  razonAlfaBeta: number;
}

export interface Espectrograma {
  tiempos: number[];
  frecuencias: number[];
  /** Matriz [frecuencia][tiempo] en dB (10·log10 µV²/Hz). */
  potenciaDb: number[][];
  /** Resolución en frecuencia Δf = fs / NFFT (Hz). */
  df: number;
  /** Resolución temporal Δt = NFFT / fs (s) — duración de la ventana. */
  dt: number;
  nfft: number;
  paso: number;
  pasoS: number;
}

/** Estado de un nodo del pipeline de 8 nodos. */
export type EstadoNodo = "esperando" | "procesando" | "listo" | "error";

export type PreviewNodo =
  | { tipo: "ojo"; ear: number | null; confianza: number | null; estado: EstadoOcular | null; fuente: string }
  | { tipo: "disparador"; estadoConfirmado: EstadoOcular | null; retardoMs: number; fuente: string }
  | { tipo: "segmento"; segmento: string; canal: string; fs: number; onda: number[]; t0: number; t1: number }
  | { tipo: "filtro"; fs: number; antes: number[]; despues: number[]; notchHz: number | null; fmin: number; fmax: number }
  | { tipo: "ica"; fs: number; antes: number[]; despues: number[]; removidos: number[]; correlaciones: number[]; alfaConservadaPct: number | null }
  | { tipo: "espectro"; frecuencias: number[]; psd: number[]; picoHz: number | null }
  | { tipo: "clasificacion"; alfa: number; beta: number; razon: number; deltaAlfaPct: number; estadoEeg: EstadoOcular; concordancia: boolean; similitudPct: number | null }
  | { tipo: "resultado"; estado: EstadoOcular | null; alfa: number; razon: number; deltaAlfaPct: number; titulo: string }
  | { tipo: "vacio" };

export interface NodoTelemetria {
  id: number;
  clave: string;
  titulo: string;
  estado: EstadoNodo;
  tiempoMs: number | null;
  resumenEntrada: string;
  resumenSalida: string;
  previewData: PreviewNodo;
}
