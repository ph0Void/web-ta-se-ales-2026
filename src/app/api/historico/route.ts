import { resumirCohorte } from "@/lib/eeg/cohorte";
import { invalidarLineasBase } from "@/lib/server/eeg-service";
import { generarHistorico, leerHistorico } from "@/lib/server/historico";
import { esEntornoServerless } from "@/lib/server/runtime";
import type { RespuestaHistorico } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/historico — datos procesados de historico_berger.csv (filas + μ y σ). */
export async function GET() {
  const h = leerHistorico();
  if (!h) return Response.json({ error: "Aún no existe historico_berger.csv. Ejecute: npx tsx scripts/generar-historico.ts" }, { status: 404 });
  return Response.json(h satisfies RespuestaHistorico);
}

/** POST /api/historico — recalcula la línea base estadística con todos los sujetos locales. */
export async function POST() {
  if (esEntornoServerless()) {
    return Response.json(
      { error: "La regeneración de la cohorte no está disponible en este despliegue; use GET" },
      { status: 503 },
    );
  }
  try {
    invalidarLineasBase();
    const filas = generarHistorico();
    return Response.json({ filas, resumen: resumirCohorte(filas) } satisfies RespuestaHistorico);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
