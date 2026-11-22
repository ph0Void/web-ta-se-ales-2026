/**
 * Visión por computadora 100 % local: MediaPipe Face Landmarker (wasm + .task en /public/mediapipe/).
 * Calcula el EAR (Eye Aspect Ratio, Soukupová & Čech 2016):
 *
 *        |p2 − p6| + |p3 − p5|
 *  EAR = ───────────────────────
 *            2 · |p1 − p4|
 *
 * Ojo abierto ≈ 0.25–0.35 · ojo cerrado < 0.15–0.20.
 */
import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { EstadoOcular } from "@/lib/eeg/types";

/** Índices de la malla de 478 puntos (p1, p2, p3, p4, p5, p6). */
export const EAR_OJO_DERECHO = [33, 160, 158, 133, 153, 144] as const;
export const EAR_OJO_IZQUIERDO = [362, 385, 387, 263, 373, 380] as const;
export const CONTORNO_OJO_DERECHO = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
export const CONTORNO_OJO_IZQUIERDO = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];

export interface ResultadoEar {
  derecho: number;
  izquierdo: number;
  promedio: number;
}

function distancia(a: NormalizedLandmark, b: NormalizedLandmark, w: number, h: number): number {
  return Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
}

function earOjo(lm: NormalizedLandmark[], idx: readonly number[], w: number, h: number): number {
  const [p1, p2, p3, p4, p5, p6] = idx.map((i) => lm[i]);
  const horizontal = distancia(p1, p4, w, h);
  return horizontal > 0 ? (distancia(p2, p6, w, h) + distancia(p3, p5, w, h)) / (2 * horizontal) : 0;
}

export function calcularEar(lm: NormalizedLandmark[], w: number, h: number): ResultadoEar {
  const derecho = earOjo(lm, EAR_OJO_DERECHO, w, h);
  const izquierdo = earOjo(lm, EAR_OJO_IZQUIERDO, w, h);
  return { derecho, izquierdo, promedio: (derecho + izquierdo) / 2 };
}

export function estadoDesdeEar(ear: number, umbral: number): EstadoOcular {
  return ear < umbral ? "cerrados" : "abiertos";
}

/** Certeza 0.5–0.99 según la distancia del EAR al umbral de decisión. */
export function confianzaDesdeEar(ear: number, umbral: number): number {
  return Math.min(0.99, Math.max(0.5, 0.5 + Math.abs(ear - umbral) / (umbral * 0.8)));
}

type Modo = "VIDEO" | "IMAGE";
const cache: Partial<Record<Modo, Promise<FaceLandmarker>>> = {};

/** Carga (una sola vez por modo) el Face Landmarker con archivos locales — funciona sin Internet. */
export function cargarLandmarker(modo: Modo): Promise<FaceLandmarker> {
  cache[modo] ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
    return FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task", delegate: "CPU" },
      runningMode: modo,
      numFaces: 1,
      minFaceDetectionConfidence: 0.4,
      minFacePresenceConfidence: 0.4,
      minTrackingConfidence: 0.4,
    });
  })().catch((e) => {
    delete cache[modo];
    throw e;
  });
  return cache[modo] as Promise<FaceLandmarker>;
}

/** Dibuja el contorno de ambos ojos (y los 6 puntos del EAR) sobre el canvas. */
export function dibujarOjos(ctx: CanvasRenderingContext2D, lm: NormalizedLandmark[], w: number, h: number, color: string): void {
  ctx.lineWidth = Math.max(2, w / 320);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  for (const contorno of [CONTORNO_OJO_DERECHO, CONTORNO_OJO_IZQUIERDO]) {
    ctx.beginPath();
    contorno.forEach((i, k) => {
      const p = lm[i];
      if (k === 0) ctx.moveTo(p.x * w, p.y * h);
      else ctx.lineTo(p.x * w, p.y * h);
    });
    ctx.closePath();
    ctx.stroke();
  }
  const r = Math.max(2.5, w / 220);
  for (const idx of [...EAR_OJO_DERECHO, ...EAR_OJO_IZQUIERDO]) {
    const p = lm[idx];
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
