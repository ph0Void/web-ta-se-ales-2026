import { z } from "zod";
import { obtenerConfig } from "@/lib/server/config";
import { analizarSujeto, validarSujeto } from "@/lib/server/eeg-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Consulta = z.object({
  canal: z.string().regex(/^[A-Za-z0-9]{1,6}$/).default("Oz"),
  notch: z.coerce.number().optional(),
  fmin: z.coerce.number().min(0.1).max(20).optional(),
  fmax: z.coerce.number().min(5).max(79).optional(),
  nperseg: z.coerce.number().int().min(32).max(2048).optional(),
  nfft: z.coerce.number().int().min(32).max(4096).default(256),
  solape: z.coerce.number().min(0).max(0.95).default(0.5),
  fmaxEsp: z.coerce.number().min(10).max(80).default(60),
  ica: z.enum(["0", "1"]).optional(),
  cond: z.enum(["R01", "R02"]).default("R02"),
  partes: z.string().default("todo"),
});

/** GET /api/eeg/[sujeto] — señal cruda/filtrada, FFT, PSD, espectrograma y topomap. */
export async function GET(request: Request, ctx: { params: Promise<{ sujeto: string }> }) {
  try {
    const { sujeto } = await ctx.params;
    validarSujeto(sujeto);
    const q = Consulta.parse(Object.fromEntries(new URL(request.url).searchParams));
    const cfg = (await obtenerConfig()).dsp;
    const partes = q.partes.split(",");
    const todo = partes.includes("todo");
    const notch = q.notch === undefined ? cfg.notchHz : q.notch === 0 ? null : q.notch;
    const resultado = analizarSujeto({
      sujeto,
      canal: q.canal,
      notchHz: notch,
      fmin: q.fmin ?? cfg.fmin,
      fmax: q.fmax ?? cfg.fmax,
      nperseg: q.nperseg ?? cfg.nperseg,
      nfft: q.nfft,
      solape: q.solape,
      fmaxEspectrograma: q.fmaxEsp,
      usarIca: q.ica ? q.ica === "1" : cfg.usarIca,
      condEspectrograma: q.cond,
      incluirTopo: todo || partes.includes("topo"),
      incluirEspectrograma: todo || partes.includes("espectrograma"),
    });
    return Response.json(resultado);
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    return Response.json({ error: msg }, { status: e instanceof z.ZodError ? 400 : 500 });
  }
}
