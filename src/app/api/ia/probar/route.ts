import { resolverIa } from "@/lib/server/config";
import { esServidorLocal, llamarChat } from "@/lib/server/ia-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/ia/probar — prueba la conexión con el proveedor LLM definido en .env. */
export async function POST() {
  const ia = resolverIa();
  if (!ia.apiKey && !esServidorLocal(ia.baseUrl)) {
    return Response.json(
      {
        ok: false,
        mensaje: "No hay OPENAI_API_KEY / LLM_API_KEY en .env. El asistente funciona en modo analítico neurofisiológico local.",
      },
      { status: 200 },
    );
  }
  const t0 = performance.now();
  try {
    const r = await llamarChat(ia, [{ role: "user", content: "Responde solo con la palabra: OK" }], { maxTokens: 12, timeoutMs: 20_000 });
    return Response.json({
      ok: true,
      mensaje: `Conexión verificada (${ia.proveedor} · modelo ${ia.modelo}) · respuesta: "${r.slice(0, 40)}"`,
      latenciaMs: Math.round(performance.now() - t0),
    });
  } catch (e) {
    return Response.json({ ok: false, mensaje: (e as Error).message }, { status: 502 });
  }
}
