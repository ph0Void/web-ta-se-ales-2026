import { obtenerConfig } from "@/lib/server/config";
import { obtenerModeloIca } from "@/lib/server/eeg-service";
import { cerrarSesion, obtenerSesion, procesarVentana } from "@/lib/server/live-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reloj lógico del servidor (process.hrtime) en milisegundos, para sincronizar con performance.now() del cliente. */
const relojServidorMs = () => Number(process.hrtime.bigint() / BigInt(1000)) / 1000;

/**
 * GET /api/stream?sid=…&sujeto=S001 — Server-Sent Events.
 * Cada 0.5 s emite una ventana de 2 s procesada por el pipeline de 8 nodos del segmento
 * EEG correspondiente al estado ocular de la sesión (R01 abiertos / R02 cerrados).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sid = url.searchParams.get("sid") ?? "";
  const sujeto = url.searchParams.get("sujeto") ?? "S001";
  if (!/^[\w-]{8,64}$/.test(sid) || !/^S\d{3}$/.test(sujeto)) {
    return Response.json({ error: "Parámetros inválidos (sid, sujeto)" }, { status: 400 });
  }
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | null = null;
  let cerrado = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enviar = (evento: string, datos: unknown) => {
        if (cerrado) return;
        try {
          controller.enqueue(encoder.encode(`event: ${evento}\ndata: ${JSON.stringify(datos)}\n\n`));
        } catch {
          cerrado = true;
        }
      };
      const detener = () => {
        cerrado = true;
        if (timer) clearInterval(timer);
        cerrarSesion(sid);
        try {
          controller.close();
        } catch {
          /* ya cerrado */
        }
      };
      request.signal.addEventListener("abort", detener);

      enviar("hola", { sid, sujeto, relojServidorMs: relojServidorMs(), epochMs: Date.now() });
      // Si el modelo ICA no está en caché se calcula una vez (1–3 s): avisamos antes.
      enviar("estado", { mensaje: "Preparando FastICA y línea base del sujeto…" });
      await new Promise((r) => setTimeout(r, 10));
      const cfg0 = await obtenerConfig();
      try {
        if (cfg0.dsp.usarIca) obtenerModeloIca(sujeto);
      } catch (e) {
        enviar("error", { mensaje: (e as Error).message });
        detener();
        return;
      }
      const sesion = obtenerSesion(sid, sujeto);
      let primera = true;
      let ocupado = false;
      const tick = async () => {
        if (ocupado || cerrado) return;
        ocupado = true;
        try {
          const cfg = await obtenerConfig();
          const salida = procesarVentana(sesion, cfg, true, primera);
          primera = false;
          enviar("ventana", { ...salida, relojServidorMs: relojServidorMs(), estadoOcular: sesion.estado });
        } catch (e) {
          enviar("error", { mensaje: (e as Error).message });
        } finally {
          ocupado = false;
        }
      };
      await tick();
      timer = setInterval(tick, 500);
    },
    cancel() {
      cerrado = true;
      if (timer) clearInterval(timer);
      cerrarSesion(sid);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
