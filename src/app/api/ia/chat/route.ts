import { z } from "zod";
import {
  responderChatLocal,
  resumirSnapshotTexto,
  SYSTEM_CHAT_PROMPT,
  type GraficaSnapshot,
} from "@/lib/ai/chart-interpreter";
import { construirMensajeUsuario } from "@/lib/ai/prompt";
import { resolverIa } from "@/lib/server/config";
import { esServidorLocal, llamarChat, type MensajeChat } from "@/lib/server/ia-client";
import { leerHistorico } from "@/lib/server/historico";
import type { RespuestaIa } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SerieSchema = z.object({
  nombre: z.string().max(120),
  tipo: z.string().max(40),
  puntos: z.number(),
  xMin: z.number().nullable().optional(),
  xMax: z.number().nullable().optional(),
  yMin: z.number().nullable().optional(),
  yMax: z.number().nullable().optional(),
  media: z.number().nullable().optional(),
  rms: z.number().nullable().optional(),
  picoX: z.number().nullable().optional(),
  picoY: z.number().nullable().optional(),
  detalle: z.string().max(240).optional(),
});

const PotenciasSchema = z.object({
  delta: z.number(),
  theta: z.number(),
  alfa: z.number(),
  beta: z.number(),
  gamma: z.number(),
});

const ContextoEegSchema = z.object({
  origen: z.enum(["datos", "demo", "historial"]),
  fuente: z.string().max(300),
  sujeto: z.string().max(40).optional(),
  canal: z.string().max(40).optional(),
  fs: z.number().optional(),
  filtros: z.string().max(300).optional(),
  potencias: PotenciasSchema,
  relativas: PotenciasSchema.optional(),
  razonAlfaBeta: z.number().optional(),
  incrementoAlfaPct: z.number().nullable().optional(),
  picoAlfaHz: z.number().nullable().optional(),
  picoDominanteHz: z.number().nullable().optional(),
  estado: z.string().max(80).optional(),
  similitudPct: z.number().nullable().optional(),
  cohorte: z.object({ n: z.number(), mu: z.number(), sigma: z.number() }).nullable().optional(),
  potenciasB: PotenciasSchema.optional(),
  etiquetaA: z.string().max(80).optional(),
  etiquetaB: z.string().max(80).optional(),
  extra: z.string().max(600).optional(),
});

const SolicitudSchema = z.object({
  mensajes: z
    .array(
      z.object({
        rol: z.enum(["user", "assistant"]),
        contenido: z.string().max(4000),
      }),
    )
    .min(1)
    .max(20),
  grafica: z
    .object({
      id: z.string().max(120),
      titulo: z.string().max(200),
      subtitulo: z.string().max(300).optional(),
      ejeX: z.string().max(120).optional(),
      ejeY: z.string().max(120).optional(),
      escalaLog: z.boolean().optional(),
      tieneBandas: z.boolean().optional(),
      series: z.array(SerieSchema).max(12),
      notas: z.string().max(500).optional(),
      contextoEeg: ContextoEegSchema.optional(),
    })
    .nullable()
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = SolicitudSchema.parse(await request.json());
    const grafica: GraficaSnapshot | null = body.grafica ?? null;
    if (grafica?.contextoEeg && !grafica.contextoEeg.cohorte) {
      const h = leerHistorico();
      if (h) {
        grafica.contextoEeg.cohorte = {
          n: h.resumen.n,
          mu: h.resumen.incremento.media,
          sigma: h.resumen.incremento.sd,
        };
      }
    }

    const ia = resolverIa();
    const usarLocal = (aviso?: string): Response =>
      Response.json({
        origen: "local",
        texto: responderChatLocal(body.mensajes, grafica),
        aviso,
        sinClave: ia.origen === "ninguna",
      } satisfies RespuestaIa);

    if (ia.origen === "ninguna" && !esServidorLocal(ia.baseUrl)) {
      return usarLocal();
    }

    try {
      const contextoSistema = grafica
        ? [
            SYSTEM_CHAT_PROMPT,
            "",
            "=== DATOS CUANTITATIVOS DE LA GRÁFICA / SESIÓN ACTIVA ===",
            resumirSnapshotTexto(grafica),
            grafica.contextoEeg ? "\n" + construirMensajeUsuario(grafica.contextoEeg) : "",
          ].join("\n")
        : SYSTEM_CHAT_PROMPT;

      const mensajesLlm: MensajeChat[] = [
        { role: "system", content: contextoSistema },
        ...body.mensajes.slice(-10).map((m) => ({
          role: m.rol,
          content: m.contenido,
        })),
      ];

      const texto = await llamarChat(ia, mensajesLlm, { maxTokens: 900 });
      return Response.json({
        origen: "ia",
        modelo: ia.modelo,
        texto,
      } satisfies RespuestaIa);
    } catch (e) {
      return usarLocal(`Proveedor LLM no disponible (${(e as Error).message}). Respuesta analítica local.`);
    }
  } catch (e) {
    const msg =
      e instanceof z.ZodError
        ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")
        : (e as Error).message;
    return Response.json({ error: msg }, { status: 400 });
  }
}
