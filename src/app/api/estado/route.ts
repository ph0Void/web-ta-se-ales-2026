import fs from "node:fs";
import path from "node:path";
import { resolverIa } from "@/lib/server/config";
import { contarExperimentos } from "@/lib/server/experimentos";
import { cargarRegistro, listarSujetos, SUJETOS_EMBEBIDOS, tamanoCacheIca } from "@/lib/server/eeg-service";
import { leerHistorico } from "@/lib/server/historico";
import { esEntornoServerless } from "@/lib/server/runtime";
import type { RespuestaEstado } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/estado — estado del sistema (BD, dataset PhysioNet, modelos offline, IA desde .env). */
export async function GET() {
  let sesionesN = 0;
  let bdOk = true;
  try {
    sesionesN = await contarExperimentos();
  } catch {
    bdOk = false;
  }
  const sujetos = listarSujetos();
  let fs0: number | null = null;
  if (sujetos[0]) {
    try {
      fs0 = cargarRegistro(sujetos[0].id, "R01").fs;
    } catch {
      fs0 = null;
    }
  }
  const hist = leerHistorico();
  const ia = resolverIa();
  const pub = path.join(process.cwd(), "public");
  const mediapipe = path.join(pub, "mediapipe");
  const mediapipeOk =
    fs.existsSync(path.join(mediapipe, "face_landmarker.task")) &&
    fs.existsSync(path.join(mediapipe, "wasm", "vision_wasm_internal.js")) &&
    fs.existsSync(path.join(mediapipe, "wasm", "vision_wasm_internal.wasm"));
  const muestras = fs.existsSync(path.join(pub, "samples"))
    ? fs.readdirSync(path.join(pub, "samples")).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).length
    : 0;
  const cuerpo: RespuestaEstado = {
    baseDatos: { ok: bdOk, motor: "SQLite · Prisma ORM", sesiones: sesionesN },
    physionet: { sujetos: sujetos.length, embebidos: SUJETOS_EMBEBIDOS.filter((s) => sujetos.some((x) => x.id === s)), muestraFs: fs0 },
    cohorte: hist ? { n: hist.resumen.n, incrementoMedia: hist.resumen.incremento.media, incrementoSd: hist.resumen.incremento.sd } : null,
    modelosOffline: {
      icaEnCache: esEntornoServerless() ? tamanoCacheIca() : sujetos.filter((s) => s.icaEnCache).length,
      mediapipe: mediapipeOk,
      imagenesMuestra: muestras,
    },
    ia: { configurada: ia.origen === "entorno", origen: ia.origen, baseUrl: ia.proveedor, modelo: ia.modelo },
    motor: { nombre: "Motor DSP TypeScript (Node.js)", version: "1.0" },
  };
  return Response.json(cuerpo);
}
