/**
 * Descarga R01 (ojos abiertos) y R02 (ojos cerrados) de N sujetos del dataset
 * PhysioNet "EEG Motor Movement/Imagery Dataset" (eegmmidb) a data/physionet/.
 *
 * Uso:  npx tsx scripts/descargar-datos.ts [numSujetos=20]
 */
import fs from "node:fs";
import path from "node:path";

const BASE = "https://physionet.org/files/eegmmidb/1.0.0";
const DESTINO = path.join(process.cwd(), "data", "physionet");
const N = Math.min(109, Math.max(1, parseInt(process.argv[2] ?? "20", 10) || 20));

function barra(actual: number, total: number, etiqueta: string): void {
  const ancho = 30;
  const lleno = Math.round((actual / total) * ancho);
  process.stdout.write(`\r[${"█".repeat(lleno)}${"░".repeat(ancho - lleno)}] ${actual}/${total} ${etiqueta.padEnd(16)}`);
}

async function descargar(url: string, ruta: string, reintentos = 3): Promise<void> {
  for (let i = 1; i <= reintentos; i++) {
    try {
      const res = await fetch(url, { redirect: "follow" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fs.writeFileSync(ruta, Buffer.from(await res.arrayBuffer()));
      return;
    } catch (e) {
      if (i === reintentos) throw e;
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

async function main(): Promise<void> {
  const trabajos: { sujeto: string; corrida: string }[] = [];
  for (let i = 1; i <= N; i++) for (const corrida of ["R01", "R02"]) trabajos.push({ sujeto: `S${String(i).padStart(3, "0")}`, corrida });
  console.log(`Berger Lab · descarga de ${N} sujetos (${trabajos.length} archivos EDF) desde PhysioNet`);
  let hechos = 0;
  let omitidos = 0;
  for (const t of trabajos) {
    const dir = path.join(DESTINO, t.sujeto);
    fs.mkdirSync(dir, { recursive: true });
    const ruta = path.join(dir, `${t.sujeto}${t.corrida}.edf`);
    barra(hechos, trabajos.length, `${t.sujeto}${t.corrida}`);
    if (fs.existsSync(ruta) && fs.statSync(ruta).size > 100_000) {
      omitidos++;
    } else {
      await descargar(`${BASE}/${t.sujeto}/${t.sujeto}${t.corrida}.edf`, ruta);
    }
    hechos++;
  }
  barra(hechos, trabajos.length, "completado");
  console.log(`\n✔ Listo: ${hechos - omitidos} descargados, ${omitidos} ya existían. Carpeta: ${DESTINO}`);
}

main().catch((e) => {
  console.error("\n✖ Error de descarga:", e);
  process.exit(1);
});
