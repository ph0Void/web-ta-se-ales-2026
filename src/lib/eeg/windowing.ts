/**
 * Ventanas deslizantes para el streaming en vivo: 2 s con paso de 0.5 s (solape 75 %).
 */
export interface VentanaDef {
  indice: number;
  inicio: number;
  fin: number;
  t0: number;
  t1: number;
}

export const VENTANA_S = 2;
export const PASO_S = 0.5;

export function generarVentanas(nMuestras: number, fs: number, duracionS = VENTANA_S, pasoS = PASO_S): VentanaDef[] {
  const tam = Math.round(duracionS * fs);
  const paso = Math.max(1, Math.round(pasoS * fs));
  const out: VentanaDef[] = [];
  for (let ini = 0, i = 0; ini + tam <= nMuestras; ini += paso, i++) {
    out.push({ indice: i, inicio: ini, fin: ini + tam, t0: ini / fs, t1: (ini + tam) / fs });
  }
  return out;
}

export function cantidadVentanas(nMuestras: number, fs: number, duracionS = VENTANA_S, pasoS = PASO_S): number {
  const tam = Math.round(duracionS * fs);
  const paso = Math.max(1, Math.round(pasoS * fs));
  return nMuestras < tam ? 0 : Math.floor((nMuestras - tam) / paso) + 1;
}
