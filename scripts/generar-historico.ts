/**
 * Procesa todos los sujetos descargados con el mismo motor DSP y crea
 * data/referencia/historico_berger.csv con:
 *   sujeto_id, alfa_abiertos, beta_abiertos, alfa_cerrados, beta_cerrados, incremento_alfa_pct
 * más una fila final con promedio (μ) y desviación estándar (σ).
 *
 *   incremento_alfa_pct = (α_cerrados − α_abiertos) / α_abiertos × 100
 *
 * Uso:  npx tsx scripts/generar-historico.ts
 */
import { resumirCohorte } from "../src/lib/eeg/cohorte";
import { generarHistorico, RUTA_HISTORICO } from "../src/lib/server/historico";

console.log("Berger Lab · generando cohorte histórica (Notch 60 Hz + BP 1–40 Hz + ICA + Welch)");
const filas = generarHistorico({ log: (m) => console.log("  " + m) });
const r = resumirCohorte(filas);
console.log(`\n✔ ${filas.length} sujetos → ${RUTA_HISTORICO}`);
console.log(`  Δα % = ${r.incremento.media.toFixed(1)} ± ${r.incremento.sd.toFixed(1)}   (α abiertos ${r.alfaAbiertos.media.toFixed(2)} µV² → α cerrados ${r.alfaCerrados.media.toFixed(2)} µV²)`);
