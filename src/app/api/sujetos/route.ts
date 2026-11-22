import { listarSujetos } from "@/lib/server/eeg-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/sujetos — sujetos de PhysioNet disponibles localmente. */
export async function GET() {
  return Response.json({ sujetos: listarSujetos() });
}
