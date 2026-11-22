/**
 * Montaje y Sistema Internacional 10-20 / 10-10.
 *
 * - Normaliza los nombres de electrodos (PhysioNet entrega "Oz..", "Fp1.", "Fc5.").
 * - Define los grupos occipital (Efecto Berger) y frontal (control ocular).
 * - Calcula coordenadas 2D (proyección azimutal, nariz hacia arriba) a partir de la
 *   geometría del sistema 10-10 para dibujar mapas topográficos y el mapa SVG 10-20.
 */

/** Alias del sistema 10-20 clásico → nomenclatura 10-10 moderna. */
export const ALIAS_1020_A_1010: Record<string, string> = { T3: "T7", T4: "T8", T5: "P7", T6: "P8" };
/** Inverso, útil para mostrar el mapa 10-20 clásico. */
export const ALIAS_1010_A_1020: Record<string, string> = { T7: "T3", T8: "T4", P7: "T5", P8: "T6" };

export const GRUPO_OCCIPITAL = ["O1", "Oz", "O2"] as const;
export const GRUPO_FRONTAL = ["Fp1", "Fp2", "Fz"] as const;
export const GRUPO_APOYO = ["P3", "Pz", "P4"] as const;

/** Canales usados para ajustar FastICA (cobertura de cuero cabelludo 10-20 + Oz). */
export const CANALES_ICA: string[] = [
  "Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T7", "C3", "Cz",
  "C4", "T8", "P7", "P3", "Pz", "P4", "P8", "O1", "Oz", "O2",
];

/**
 * Normaliza un nombre de electrodo:
 *  "Oz.." → "Oz", "Fp1." → "Fp1", "EEG O1-REF" → "O1", "FC5" → "FC5", "T3" → "T7".
 * Si el nombre no parece un electrodo se devuelve limpio (sin puntos ni espacios).
 */
export function normalizarCanal(bruto: string): string {
  let n = bruto.trim().replace(/^EEG[\s_-]*/i, "");
  n = n.replace(/[-_ ]?(REF|LE|AV|M1|M2|A1|A2)$/i, "");
  n = n.replace(/\.+$/g, "").replace(/\./g, "").replace(/\s+/g, "");
  if (n.length === 0) return bruto.trim();
  const mayus = n.toUpperCase();
  let canon = mayus.endsWith("Z") && mayus.length > 1 ? mayus.slice(0, -1) + "z" : mayus;
  if (canon.startsWith("FP")) canon = "Fp" + canon.slice(2);
  return ALIAS_1020_A_1010[canon] ?? canon;
}

/** ¿El nombre pertenece al sistema 10-10 conocido? */
export function esElectrodoConocido(nombre: string): boolean {
  return nombre in POSICIONES_2D;
}

export interface Posicion2D {
  /** Eje izquierda(-)/derecha(+). Cabeza = círculo de radio 1. */
  x: number;
  /** Eje posterior(-)/anterior(+), nariz arriba. */
  y: number;
}

/** Posiciones (azimut°, colatitud°) de las filas especiales Fp / AF / PO / O / I. */
const ESPECIALES: Record<string, [number, number]> = {
  Fpz: [0, 72], Fp1: [-18, 72], Fp2: [18, 72],
  AFz: [0, 54], AF3: [-25, 56], AF4: [25, 56], AF7: [-36, 72], AF8: [36, 72],
  POz: [180, 54], PO3: [-155, 56], PO4: [155, 56], PO7: [-144, 72], PO8: [144, 72],
  Oz: [180, 72], O1: [-162, 72], O2: [162, 72], Iz: [180, 90],
};

/** Ángulo anteroposterior (° desde Cz) de las filas F, FC, C, CP, P. */
const FILA_A: Record<string, number> = { F: 36, FC: 18, C: 0, CP: -18, P: -36, FT: 18, TP: -18 };

const RAD = Math.PI / 180;

function proyectar(azimutGrados: number, colatGrados: number): Posicion2D {
  const r = (colatGrados / 90) * 0.95;
  return { x: r * Math.sin(azimutGrados * RAD), y: r * Math.cos(azimutGrados * RAD) };
}

/** Posición 2D de cualquier electrodo 10-10 (o undefined si no se conoce). */
export function posicionElectrodo(nombre: string): Posicion2D | undefined {
  const esp = ESPECIALES[nombre];
  if (esp) return proyectar(esp[0], esp[1]);
  if (nombre === "T9" || nombre === "T10") return proyectar(nombre === "T9" ? -90 : 90, 90);
  const m = /^(FT|TP|FC|CP|F|C|P|T)(\d*)(z?)$/.exec(nombre);
  if (!m) return undefined;
  let fila = m[1];
  let k: number;
  let signo = 0;
  if (m[3] === "z") {
    k = 0;
  } else {
    const n = parseInt(m[2], 10);
    if (Number.isNaN(n)) return undefined;
    k = n % 2 === 1 ? (n + 1) / 2 : n / 2;
    signo = n % 2 === 1 ? -1 : 1;
  }
  if (fila === "T") {
    // T7/T8 están en la fila C con k = 4 (72° desde Cz)
    fila = "C";
    k = 4;
  }
  const a = (FILA_A[fila] ?? 0) * RAD;
  const lam = 18 * k * RAD;
  // Modelo esférico: fila coronal a "altura" a, ángulo lateral lam.
  const x = Math.cos(a) * Math.sin(lam) * signo;
  const y = Math.sin(a);
  const z = Math.cos(a) * Math.cos(lam);
  const colat = Math.acos(Math.min(1, Math.max(-1, z))) / RAD;
  const azimut = Math.atan2(x, y) / RAD;
  return proyectar(azimut, colat);
}

const NOMBRES_1010 = [
  "Fc5", "Fc3", "Fc1", "Fcz", "Fc2", "Fc4", "Fc6", "C5", "C3", "C1", "Cz", "C2", "C4", "C6",
  "Cp5", "Cp3", "Cp1", "Cpz", "Cp2", "Cp4", "Cp6", "Fp1", "Fpz", "Fp2", "Af7", "Af3", "Afz", "Af4", "Af8",
  "F7", "F5", "F3", "F1", "Fz", "F2", "F4", "F6", "F8", "Ft7", "Ft8", "T7", "T8", "T9", "T10", "Tp7", "Tp8",
  "P7", "P5", "P3", "P1", "Pz", "P2", "P4", "P6", "P8", "Po7", "Po3", "Poz", "Po4", "Po8", "O1", "Oz", "O2", "Iz",
];

/** Tabla de posiciones 2D de todos los electrodos 10-10 conocidos. */
export const POSICIONES_2D: Record<string, Posicion2D> = (() => {
  const tabla: Record<string, Posicion2D> = {};
  for (const bruto of NOMBRES_1010) {
    const nombre = normalizarCanal(bruto);
    const pos = posicionElectrodo(nombre);
    if (pos) tabla[nombre] = pos;
  }
  for (const extra of ["Fpz", "AFz", "POz", "Iz", "T9", "T10"]) {
    const pos = posicionElectrodo(extra);
    if (pos) tabla[extra] = pos;
  }
  return tabla;
})();

/** Información docente de cada electrodo del sistema 10-20 (para el mapa interactivo). */
export interface InfoElectrodo {
  nombre: string;
  region: string;
  lobulo: string;
  funcion: string;
  ritmos: string;
}

export const INFO_1020: InfoElectrodo[] = [
  { nombre: "Fp1", region: "Prefrontal izquierda", lobulo: "Frontal", funcion: "Atención ejecutiva, memoria de trabajo. Capta muy bien parpadeos (EOG).", ritmos: "β, θ frontal; artefacto de parpadeo" },
  { nombre: "Fp2", region: "Prefrontal derecha", lobulo: "Frontal", funcion: "Control inhibitorio y emoción. Referencia de artefactos oculares.", ritmos: "β, θ frontal; artefacto de parpadeo" },
  { nombre: "F7", region: "Frontal inferolateral izquierda", lobulo: "Frontal", funcion: "Área de Broca (lenguaje expresivo) y procesamiento verbal.", ritmos: "β, θ; artefacto de movimiento ocular lateral" },
  { nombre: "F3", region: "Frontal dorsolateral izquierda", lobulo: "Frontal", funcion: "Planificación, humor y asimetría alfa frontal.", ritmos: "β, α frontal, θ medio-frontal" },
  { nombre: "Fz", region: "Frontal línea media", lobulo: "Frontal", funcion: "Control cognitivo y monitoreo de errores.", ritmos: "θ frontal-medio (carga cognitiva), β" },
  { nombre: "F4", region: "Frontal dorsolateral derecha", lobulo: "Frontal", funcion: "Atención sostenida y regulación emocional.", ritmos: "β, α frontal" },
  { nombre: "F8", region: "Frontal inferolateral derecha", lobulo: "Frontal", funcion: "Inhibición de respuesta y cognición social.", ritmos: "β, θ" },
  { nombre: "T3", region: "Temporal media izquierda (T7)", lobulo: "Temporal", funcion: "Audición, comprensión del lenguaje y memoria semántica.", ritmos: "α temporal (ritmo tau), β; EMG temporal" },
  { nombre: "C3", region: "Central izquierda", lobulo: "Central", funcion: "Corteza sensoriomotora de la mano derecha.", ritmos: "Ritmo Mu (8-12 Hz) y β sensoriomotor; ERD/ERS en movimiento" },
  { nombre: "Cz", region: "Vértex", lobulo: "Central", funcion: "Referencia anatómica central; sueño (husos y ondas del vértex).", ritmos: "δ/θ en sueño N1-N2, husos 12-15 Hz, Mu" },
  { nombre: "C4", region: "Central derecha", lobulo: "Central", funcion: "Corteza sensoriomotora de la mano izquierda.", ritmos: "Ritmo Mu y β sensoriomotor" },
  { nombre: "T4", region: "Temporal media derecha (T8)", lobulo: "Temporal", funcion: "Procesamiento auditivo y prosodia.", ritmos: "α temporal, β; EMG temporal" },
  { nombre: "T5", region: "Temporal posterior izquierda (P7)", lobulo: "Temporal-Parietal", funcion: "Unión témporo-parietal: lectura y asociación visual-auditiva.", ritmos: "α posterior, θ" },
  { nombre: "P3", region: "Parietal izquierda", lobulo: "Parietal", funcion: "Integración sensorial y atención espacial.", ritmos: "α posterior; P300 (potencial evocado)" },
  { nombre: "Pz", region: "Parietal línea media", lobulo: "Parietal", funcion: "Atención y memoria; máximo del P300.", ritmos: "α posterior dominante, P300" },
  { nombre: "P4", region: "Parietal derecha", lobulo: "Parietal", funcion: "Orientación visuoespacial.", ritmos: "α posterior" },
  { nombre: "T6", region: "Temporal posterior derecha (P8)", lobulo: "Temporal-Parietal", funcion: "Reconocimiento de rostros y escenas.", ritmos: "α posterior, θ" },
  { nombre: "O1", region: "Occipital izquierda", lobulo: "Occipital", funcion: "Corteza visual primaria (V1/V2). Sede principal del Efecto Berger.", ritmos: "α dominante con ojos cerrados (8-12 Hz); se bloquea al abrir los ojos" },
  { nombre: "O2", region: "Occipital derecha", lobulo: "Occipital", funcion: "Corteza visual primaria (V1/V2). Sede principal del Efecto Berger.", ritmos: "α dominante con ojos cerrados; bloqueo alfa al abrir los ojos" },
  { nombre: "A1", region: "Lóbulo auricular izquierdo", lobulo: "Referencia", funcion: "Referencia eléctrica (oreja/mastoides) y punto preauricular.", ritmos: "Sin actividad cortical directa" },
  { nombre: "A2", region: "Lóbulo auricular derecho", lobulo: "Referencia", funcion: "Referencia eléctrica (oreja/mastoides) y punto preauricular.", ritmos: "Sin actividad cortical directa" },
];
