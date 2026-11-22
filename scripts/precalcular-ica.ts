/**
 * Calcula y guarda en data/cache/ la matriz FastICA de cada sujeto descargado,
 * para que la demo en vivo opere sin retardo.
 *
 * Uso:  npx tsx scripts/precalcular-ica.ts [--forzar]
 */
import { listarSujetos, obtenerModeloIca } from "../src/lib/server/eeg-service";

const forzar = process.argv.includes("--forzar");
const sujetos = listarSujetos();
console.log(`Berger Lab · FastICA para ${sujetos.length} sujetos (forzar=${forzar})`);
for (const s of sujetos) {
  const t0 = performance.now();
  const m = obtenerModeloIca(s.id, forzar);
  if (!m) {
    console.log(`✖ ${s.id}: faltan registros`);
    continue;
  }
  const comps = m.componentesParpadeo.map((i) => `IC${i + 1} (r=${m.correlacionFrontal[i].toFixed(2)}, curt=${m.curtosis[i].toFixed(1)})`);
  console.log(
    `✔ ${s.id}  iter=${String(m.iteraciones).padStart(3)} ${m.convergio ? "conv." : "máx.iter"}  parpadeo: ${comps.join(", ") || "ninguno"}  [${((performance.now() - t0) / 1000).toFixed(1)} s]`,
  );
}
