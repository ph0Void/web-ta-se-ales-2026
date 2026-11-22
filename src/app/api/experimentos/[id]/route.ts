import { z } from "zod";
import { actualizarInterpretacion, eliminarExperimento, obtenerExperimento } from "@/lib/server/experimentos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function leerId(ctx: { params: Promise<{ id: string }> }): Promise<number | null> {
  const { id } = await ctx.params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = await leerId(ctx);
  if (!id) return Response.json({ error: "Identificador inválido" }, { status: 400 });
  const exp = await obtenerExperimento(id);
  return exp ? Response.json(exp) : Response.json({ error: "No encontrado" }, { status: 404 });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = await leerId(ctx);
  if (!id) return Response.json({ error: "Identificador inválido" }, { status: 400 });
  return (await eliminarExperimento(id)) ? Response.json({ ok: true }) : Response.json({ error: "No encontrado" }, { status: 404 });
}

/** PATCH — guarda la interpretación de IA generada desde el detalle del historial. */
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = await leerId(ctx);
  if (!id) return Response.json({ error: "Identificador inválido" }, { status: 400 });
  try {
    const { interpretacionIa } = z.object({ interpretacionIa: z.string().max(20000) }).parse(await request.json());
    return (await actualizarInterpretacion(id, interpretacionIa)) ? Response.json({ ok: true }) : Response.json({ error: "No encontrado" }, { status: 404 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
