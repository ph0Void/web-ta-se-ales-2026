import { z } from "zod";
import { obtenerConfig } from "@/lib/server/config";
import { aplicarEvento, obtenerSesion, procesarVentana } from "@/lib/server/live-session";
import type { RespuestaEvento } from "@/types/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Evento = z.object({
  sid: z.string().regex(/^[\w-]{8,64}$/),
  sujeto: z.string().regex(/^S\d{3}$/),
  estado: z.enum(["abiertos", "cerrados"]),
  fuente: z.enum(["camara", "imagen", "teclado"]),
  ear: z.number().nullable(),
  confianza: z.number().min(0).max(1).nullable(),
  tiempoCapturaMs: z.number().nullable(),
  retardoMs: z.number().min(0).max(10000),
});

/**
 * POST /api/evento — cambio de estado ocular confirmado (cámara, imagen subida o teclado).
 * Conmuta el segmento EEG de la sesión y devuelve de inmediato el pipeline de 8 nodos
 * sobre la ventana actual (así la imagen subida dispara todo sin esperar al SSE).
 */
export async function POST(request: Request) {
  try {
    const ev = Evento.parse(await request.json());
    const cfg = await obtenerConfig();
    const sesion = obtenerSesion(ev.sid, ev.sujeto);
    aplicarEvento(sesion, ev);
    const salida = procesarVentana(sesion, cfg, false, true);
    const cuerpo: RespuestaEvento = { ok: true, tServidor: Number(process.hrtime.bigint() / BigInt(1000)) / 1000, salida };
    return Response.json(cuerpo);
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    return Response.json({ ok: false, error: msg }, { status: e instanceof z.ZodError ? 400 : 500 });
  }
}
