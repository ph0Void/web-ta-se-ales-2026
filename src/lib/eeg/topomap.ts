/**
 * Mapa topográfico (topomap): interpolación espacial IDW (Inverse Distance Weighting)
 * de un valor por electrodo (p. ej. potencia alfa) sobre el contorno craneal.
 */
import { POSICIONES_2D } from "./montage";

export interface PuntoTopo {
  nombre: string;
  x: number;
  y: number;
  valor: number;
}

export interface MallaTopo {
  x: number[];
  y: number[];
  /** z[fila (y)][columna (x)]; null fuera de la cabeza. */
  z: (number | null)[][];
  puntos: PuntoTopo[];
  min: number;
  max: number;
}

/** Radio de la cabeza en la proyección 2D. */
export const RADIO_CABEZA = 1.0;

/** Une valores por canal con sus posiciones 2D (ignora canales desconocidos). */
export function construirPuntos(valores: Record<string, number>): PuntoTopo[] {
  const puntos: PuntoTopo[] = [];
  for (const [nombre, valor] of Object.entries(valores)) {
    const pos = POSICIONES_2D[nombre];
    if (pos && Number.isFinite(valor)) puntos.push({ nombre, x: pos.x, y: pos.y, valor });
  }
  return puntos;
}

export function interpolarIDW(puntos: PuntoTopo[], n = 48, potencia = 2.5): MallaTopo | null {
  if (puntos.length < 3) return null;
  const xs = Array.from({ length: n }, (_, i) => -1.05 + (2.1 * i) / (n - 1));
  const ys = xs.slice();
  const z: (number | null)[][] = [];
  let mn = Infinity;
  let mx = -Infinity;
  for (const y of ys) {
    const fila: (number | null)[] = [];
    for (const x of xs) {
      if (x * x + y * y > RADIO_CABEZA * RADIO_CABEZA) {
        fila.push(null);
        continue;
      }
      let num = 0;
      let den = 0;
      let exacto: number | null = null;
      for (const p of puntos) {
        const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
        if (d2 < 1e-8) {
          exacto = p.valor;
          break;
        }
        const w = 1 / d2 ** (potencia / 2);
        num += w * p.valor;
        den += w;
      }
      const v = exacto ?? num / den;
      fila.push(v);
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    z.push(fila);
  }
  return { x: xs, y: ys, z, puntos, min: mn, max: mx };
}
