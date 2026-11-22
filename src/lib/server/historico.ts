/**
 * Cohorte histórica: genera y lee data/referencia/historico_berger.csv
 * con el mismo motor DSP (Notch + Butterworth + ICA + Welch) usado en la demo.
 */
import fs from "node:fs";
import path from "node:path";
import { historicoACsv, incrementoAlfaPct, resumirCohorte, type FilaHistorico, type ResumenCohorte } from "../eeg/cohorte";
import { calcularLineaBase, DIR_REFERENCIA, invalidarLineasBase, listarSujetos } from "./eeg-service";
import { escrituraPersistenteHabilitada } from "./runtime";

export const RUTA_HISTORICO = path.join(DIR_REFERENCIA, "historico_berger.csv");

export interface OpcionesHistorico {
  sujetos?: string[];
  usarIca?: boolean;
  log?: (mensaje: string) => void;
}

/** Procesa todos los sujetos locales y escribe el CSV (con fila final μ y σ). */
export function generarHistorico(opciones: OpcionesHistorico = {}): FilaHistorico[] {
  const log = opciones.log ?? (() => undefined);
  invalidarLineasBase();
  const sujetos = opciones.sujetos ?? listarSujetos().map((s) => s.id);
  const filas: FilaHistorico[] = [];
  for (const id of sujetos) {
    try {
      const lb = calcularLineaBase(id, { notchHz: 60, fmin: 1, fmax: 40, nperseg: 256 }, opciones.usarIca ?? true);
      filas.push({
        sujeto_id: id,
        alfa_abiertos: lb.alfaAbiertos,
        beta_abiertos: lb.betaAbiertos,
        alfa_cerrados: lb.alfaCerrados,
        beta_cerrados: lb.betaCerrados,
        incremento_alfa_pct: incrementoAlfaPct(lb.alfaAbiertos, lb.alfaCerrados),
      });
      log(`✔ ${id}: Δα = ${incrementoAlfaPct(lb.alfaAbiertos, lb.alfaCerrados).toFixed(1)} %`);
    } catch (e) {
      log(`✖ ${id}: ${(e as Error).message}`);
    }
  }
  if (escrituraPersistenteHabilitada()) {
    try {
      fs.mkdirSync(DIR_REFERENCIA, { recursive: true });
      fs.writeFileSync(RUTA_HISTORICO, historicoACsv(filas));
    } catch {
      /* FS solo lectura: el CSV versionado sigue disponible para GET */
    }
  }
  cacheHist = null;
  return filas;
}

let cacheHist: { mtime: number; datos: { filas: FilaHistorico[]; resumen: ResumenCohorte } } | null = null;

export function leerHistorico(): { filas: FilaHistorico[]; resumen: ResumenCohorte } | null {
  if (!fs.existsSync(RUTA_HISTORICO)) return null;
  const mtime = fs.statSync(RUTA_HISTORICO).mtimeMs;
  if (cacheHist && cacheHist.mtime === mtime) return cacheHist.datos;
  const lineas = fs.readFileSync(RUTA_HISTORICO, "utf8").split(/\r?\n/).slice(1);
  const filas: FilaHistorico[] = [];
  for (const l of lineas) {
    if (!/^S\d{3},/.test(l)) continue;
    const [id, a, b, c, d, e] = l.split(",");
    const fila = {
      sujeto_id: id,
      alfa_abiertos: Number(a),
      beta_abiertos: Number(b),
      alfa_cerrados: Number(c),
      beta_cerrados: Number(d),
      incremento_alfa_pct: Number(e),
    };
    if (Object.values(fila).every((v) => typeof v === "string" || Number.isFinite(v))) filas.push(fila);
  }
  if (filas.length === 0) return null;
  const datos = { filas, resumen: resumirCohorte(filas) };
  cacheHist = { mtime, datos };
  return datos;
}
