/** Tipos de las respuestas de la API (compartidos por servidor y cliente). */
import type { ComparacionTramos, SerieAnalizada, TopoSerie } from "@/lib/eeg/analysis";
import type { Espectrograma, EstadoOcular } from "@/lib/eeg/types";
import type { ResumenCohorte, FilaHistorico } from "@/lib/eeg/cohorte";
import type { SalidaVentana } from "@/lib/eeg/pipeline";

export interface ResultadoAnalisis {
  fuente: { tipo: "physionet" | "archivo"; descripcion: string; sujeto?: string; nombre?: string };
  fs: number;
  fn: number;
  canal: string;
  canalesDisponibles: string[];
  series: SerieAnalizada[];
  espectrograma: { serieId: string; etiqueta: string; datos: Espectrograma } | null;
  espectrogramas?: { serieId: string; etiqueta: string; datos: Espectrograma }[];
  topo: TopoSerie[];
  ica: { aplicada: boolean; componentes: number[]; correlaciones: number[]; iteraciones: number; convergio: boolean } | null;
  parametros: { notchHz: number | null; fmin: number; fmax: number; nperseg: number; nfft: number; solape: number; usarIca: boolean };
  comparacionTramos?: ComparacionTramos | null;
  meta?: {
    nInterpolados: number;
    fsOrigen: string;
    etiquetas: string[];
    tramosEtiquetados: { etiqueta: string; inicioS: number; finS: number }[];
    escala: string;
  };
}

export interface InspeccionArchivo {
  archivoId: string;
  nombre: string;
  tipo: "csv" | "xlsx" | "xls" | "edf";
  hojas: string[];
  hojaActiva: string | null;
  delimitador: string | null;
  codificacion: string;
  tieneEncabezado: boolean;
  columnas: string[];
  numericas: string[];
  columnaTiempo: string | null;
  columnaEtiqueta: string | null;
  fsEstimada: { fs: number; dt: number; uniforme: boolean } | null;
  nFilas: number;
  preview: (string | number | null)[][];
  edf?: { canales: string[]; fs: number; duracionS: number; paciente: string };
}

export interface InfoSujetoApi {
  id: string;
  r01: boolean;
  r02: boolean;
  embebido: boolean;
  icaEnCache: boolean;
}

export interface RespuestaHistorico {
  filas: FilaHistorico[];
  resumen: ResumenCohorte;
}

export interface RespuestaEstado {
  baseDatos: { ok: boolean; motor: string; sesiones: number };
  physionet: { sujetos: number; embebidos: string[]; muestraFs: number | null };
  cohorte: { n: number; incrementoMedia: number | null; incrementoSd: number | null } | null;
  modelosOffline: { icaEnCache: number; mediapipe: boolean; imagenesMuestra: number };
  ia: { configurada: boolean; origen: string; baseUrl: string; modelo: string };
  motor: { nombre: string; version: string };
}

export interface RespuestaEvento {
  ok: boolean;
  tServidor: number;
  salida: SalidaVentana;
}

export interface ExperimentoResumen {
  id: number;
  nombre: string;
  fechaInicio: string;
  fechaFin: string | null;
  sujeto: string;
  modoEntrada: string;
  notchHz: number;
  pasabandaMin: number;
  pasabandaMax: number;
  umbralConfianza: number;
  retardoMs: number;
  notas: string | null;
  incrementoAlfaPct: number | null;
  similitudCsvPct: number | null;
  veredicto: string | null;
  tieneIa: boolean;
}

export interface ExperimentoDetalle extends ExperimentoResumen {
  interpretacionIa: string | null;
  eventos: { marcaTiempo: number; estado: EstadoOcular; confianza: number | null; earValor: number | null }[];
  metricas: {
    marcaTiempo: number;
    estado: EstadoOcular;
    delta: number;
    theta: number;
    alfa: number;
    beta: number;
    gamma: number;
    razonAlfaBeta: number;
  }[];
}

export interface ContextoIa {
  origen: "datos" | "demo" | "historial";
  fuente: string;
  sujeto?: string;
  canal?: string;
  fs?: number;
  filtros?: string;
  potencias: { delta: number; theta: number; alfa: number; beta: number; gamma: number };
  relativas?: { delta: number; theta: number; alfa: number; beta: number; gamma: number };
  razonAlfaBeta?: number;
  incrementoAlfaPct?: number | null;
  picoAlfaHz?: number | null;
  picoDominanteHz?: number | null;
  estado?: string;
  similitudPct?: number | null;
  cohorte?: { n: number; mu: number; sigma: number } | null;
  /** Segunda condición (p. ej. ojos cerrados) para comparaciones. */
  potenciasB?: { delta: number; theta: number; alfa: number; beta: number; gamma: number };
  etiquetaA?: string;
  etiquetaB?: string;
  extra?: string;
}

export interface RespuestaIa {
  origen: "ia" | "local";
  modelo?: string;
  texto: string;
  aviso?: string;
  sinClave?: boolean;
}
