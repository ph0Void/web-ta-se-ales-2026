import { z } from "zod";
import {
  crearExperimento,
  eliminarTodos,
  ErrorPersistenciaNoDisponible,
  EsquemaExperimento,
  listarExperimentos,
} from "@/lib/server/experimentos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/experimentos?q=texto — historial con búsqueda. */
export async function GET(request: Request) {
  try {
    const q = new URL(request.url).searchParams.get("q") ?? undefined;
    return Response.json({ experimentos: await listarExperimentos(q) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** POST /api/experimentos — persiste la sesión en memoria al pulsar "💾 Guardar experimento". */
export async function POST(request: Request) {
  try {
    const cuerpo = EsquemaExperimento.parse(await request.json());
    const id = await crearExperimento(cuerpo);
    return Response.json({ ok: true, id }, { status: 201 });
  } catch (e) {
    if (e instanceof ErrorPersistenciaNoDisponible) return Response.json({ error: e.message }, { status: 503 });
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    return Response.json({ error: msg }, { status: e instanceof z.ZodError ? 400 : 500 });
  }
}

/** DELETE /api/experimentos?todos=1 — limpia todos los registros (Ajustes → Gestión de datos). */
export async function DELETE(request: Request) {
  if (new URL(request.url).searchParams.get("todos") !== "1") return Response.json({ error: "Use ?todos=1 para confirmar" }, { status: 400 });
  return Response.json({ ok: true, eliminados: await eliminarTodos() });
}
