/**
 * Bandas cerebrales con código de color fijo en toda la aplicación.
 *
 * Código neurofisiológico:
 *  - α (alfa)  → ámbar/naranja: reactividad occipital con ojos cerrados.
 *  - β (beta)  → cian/azul técnico: actividad con ojos abiertos / tarea.
 *  - δ lavanda, θ azul, γ rosa.
 */
import type { BandaEEG, IdBanda } from "./types";

export const BANDAS: BandaEEG[] = [
  {
    id: "delta", nombre: "Delta", simbolo: "δ", min: 0.5, max: 4,
    color: "#8B5CF6", relleno: "rgba(139,92,246,0.14)",
    descripcion: "Sueño profundo (N3), lesiones focales, artefactos de baja frecuencia.",
  },
  {
    id: "theta", nombre: "Theta", simbolo: "θ", min: 4, max: 8,
    color: "#3B82F6", relleno: "rgba(59,130,246,0.14)",
    descripcion: "Somnolencia, memoria, meditación; theta frontal-medio en carga cognitiva.",
  },
  {
    id: "alfa", nombre: "Alfa", simbolo: "α", min: 8, max: 12,
    color: "#F59E0B", relleno: "rgba(245,158,11,0.18)",
    descripcion: "Vigilia relajada con ojos cerrados (occipital); ritmo Mu sensoriomotor.",
  },
  {
    id: "beta", nombre: "Beta", simbolo: "β", min: 12, max: 30,
    color: "#06B6D4", relleno: "rgba(6,182,212,0.12)",
    descripcion: "Alerta, atención, tarea activa y actividad motora.",
  },
  {
    id: "gamma", nombre: "Gamma", simbolo: "γ", min: 30, max: 45,
    color: "#EC4899", relleno: "rgba(236,72,153,0.12)",
    descripcion: "Procesamiento cognitivo de alto nivel (> 30 Hz); fácil de contaminar con EMG.",
  },
];

export const IDS_BANDAS: IdBanda[] = BANDAS.map((b) => b.id);

export const BANDA: Record<IdBanda, BandaEEG> = {
  delta: BANDAS[0],
  theta: BANDAS[1],
  alfa: BANDAS[2],
  beta: BANDAS[3],
  gamma: BANDAS[4],
};

/** Límite superior de integración de la potencia total (evita el ruido de red). */
export const FRECUENCIA_TOTAL_MAX = 45;
/** Límite inferior de integración de la potencia total. */
export const FRECUENCIA_TOTAL_MIN = 0.5;

/** Devuelve la banda a la que pertenece una frecuencia (o undefined fuera de rango). */
export function bandaDeFrecuencia(f: number): BandaEEG | undefined {
  return BANDAS.find((b) => f >= b.min && f < b.max);
}

/** Colores del código fijo de estados oculares. */
export const COLOR_ABIERTOS = "#06B6D4";
export const COLOR_ABIERTOS_OSCURO = "#38BDF8";
export const COLOR_CERRADOS = "#F59E0B";
export const COLOR_CERRADOS_OSCURO = "#FB923C";
export const COLOR_OK = "#10B981";
