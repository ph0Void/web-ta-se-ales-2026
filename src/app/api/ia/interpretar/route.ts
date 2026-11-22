import { z } from "zod";
import { interpretarLocal } from "@/lib/ai/local-interpreter";
import { construirMensajeUsuario, SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { resolverIa } from "@/lib/server/config";
import { esServidorLocal, llamarChat } from "@/lib/server/ia-client";
import { leerHistorico } from "@/lib/server/historico";
import type { ContextoIa, RespuestaIa } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Potencias = z.object({ delta: z.number(), theta: z.number(), alfa: z.number(), beta: z.number(), gamma: z.number() });
const Contexto = z.object({
  origen: z.enum(["datos", "demo", "historial"]),
  fuente: z.string().max(300),
  sujeto: z.string().max(40).optional(),
  canal: z.string().max(40).optional(),
  fs: z.number().optional(),
  filtros: z.string().max(300).optional(),
  potencias: Potencias,
  relativas: Potencias.optional(),
  razonAlfaBeta: z.number().optional(),
  incrementoAlfaPct: z.number().nullable().optional(),
  picoAlfaHz: z.number().nullable().optional(),
  picoDominanteHz: z.number().nullable().optional(),
  estado: z.string().max(60).optional(),
  similitudPct: z.number().nullable().optional(),
  cohorte: z.object({ n: z.number(), mu: z.number(), sigma: z.number() }).nullable().optional(),
  potenciasB: Potencias.optional(),
  etiquetaA: z.string().max(80).optional(),
  etiquetaB: z.string().max(80).optional(),
  extra: z.string().max(600).optional(),
});

/**
 * POST /api/ia/interpretar — envía métricas reales al LLM configurado en .env
 * (chat/completions) y devuelve una interpretación neurofisiológica en español.
 */
export async function POST(request: Request) {
  try {
    const parsed = Contexto.parse(await request.json());
    const contexto: ContextoIa = { ...parsed };
    if (!contexto.cohorte) {
      const h = leerHistorico();
      if (h) contexto.cohorte = { n: h.resumen.n, mu: h.resumen.incremento.media, sigma: h.resumen.incremento.sd };
    }
    const ia = resolverIa();
    const local = (aviso?: string, sinClave = false): Response =>
      Response.json({ origen: "local", texto: interpretarLocal(contexto), aviso, sinClave } satisfies RespuestaIa);

    if (!ia.apiKey && !esServidorLocal(ia.baseUrl)) {
      return local(undefined, true);
    }
    try {
      const texto = await llamarChat(
        ia,
        [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: construirMensajeUsuario(contexto) },
        ],
        { maxTokens: 900 },
      );
      return Response.json({ origen: "ia", modelo: ia.modelo, texto } satisfies RespuestaIa);
    } catch (e) {
      return local(`El proveedor LLM no respondió (${(e as Error).message}). Se muestra el análisis neurofisiológico local.`);
    }
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    return Response.json({ error: msg }, { status: 400 });
  }
}
