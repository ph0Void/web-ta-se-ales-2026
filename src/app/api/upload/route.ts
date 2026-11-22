import { z } from "zod";
import { analizarArchivo, buscarArchivo, guardarArchivo, inspeccionar, TAMANO_MAX } from "@/lib/server/upload-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Analisis = z.object({
  archivoId: z.string().regex(/^[a-f0-9]{12}$/),
  hoja: z.string().nullable().optional(),
  canales: z.array(z.string()).min(1).max(8),
  columnaTiempo: z.string().nullable().optional(),
  columnaEtiqueta: z.string().nullable().optional(),
  fs: z.number().positive().max(100000).nullable().optional(),
  escala: z.enum(["uV", "mV", "V"]).default("uV"),
  notchHz: z.union([z.literal(50), z.literal(60), z.literal(0)]).default(60),
  fmin: z.number().min(0.05).max(100).default(1),
  fmax: z.number().min(1).max(500).default(40),
  nperseg: z.number().int().min(16).max(8192).default(256),
  nfft: z.number().int().min(16).max(8192).default(256),
  solape: z.number().min(0).max(0.95).default(0.5),
  fmaxEspectrograma: z.number().min(1).max(500).default(60),
  canalEspectrograma: z.string().nullable().optional(),
  tramoA: z.tuple([z.number(), z.number()]).nullable().optional(),
  tramoB: z.tuple([z.number(), z.number()]).nullable().optional(),
});

const Reinspeccion = z.object({ archivoId: z.string().regex(/^[a-f0-9]{12}$/), hoja: z.string().nullable().optional(), inspeccionar: z.literal(true) });

/**
 * POST /api/upload
 *  - multipart/form-data con `file`  → guarda en data/uploads/ y devuelve la inspección (hojas, columnas, fs...).
 *  - application/json con `inspeccionar:true` → reinspecciona otra hoja del libro Excel.
 *  - application/json con parámetros → análisis completo (tiempo, FFT/PSD, espectrograma, topomap).
 */
export async function POST(request: Request) {
  try {
    const tipo = request.headers.get("content-type") ?? "";
    if (tipo.includes("multipart/form-data")) {
      const form = await request.formData();
      const archivo = form.get("file");
      if (!(archivo instanceof File)) return Response.json({ error: "Falta el archivo (campo 'file')" }, { status: 400 });
      if (archivo.size > TAMANO_MAX) return Response.json({ error: "El archivo supera 80 MB" }, { status: 413 });
      const bytes = new Uint8Array(await archivo.arrayBuffer());
      const id = guardarArchivo(archivo.name, bytes);
      return Response.json(inspeccionar(id, archivo.name, bytes));
    }
    const cuerpo: unknown = await request.json();
    if (Reinspeccion.safeParse(cuerpo).success) {
      const r = Reinspeccion.parse(cuerpo);
      const a = buscarArchivo(r.archivoId);
      if (!a) return Response.json({ error: "Archivo no encontrado: vuelva a subirlo" }, { status: 404 });
      return Response.json(inspeccionar(r.archivoId, a.nombre, a.bytes, r.hoja));
    }
    const p = Analisis.parse(cuerpo);
    const a = buscarArchivo(p.archivoId);
    if (!a) return Response.json({ error: "Archivo no encontrado: vuelva a subirlo" }, { status: 404 });
    const resultado = analizarArchivo(a.nombre, a.bytes, {
      ...p,
      notchHz: p.notchHz === 0 ? null : p.notchHz,
      tramoA: p.tramoA ?? null,
      tramoB: p.tramoB ?? null,
    });
    return Response.json(resultado);
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    const estado = (e as { status?: unknown }).status === 503 ? 503 : e instanceof z.ZodError ? 400 : 422;
    return Response.json({ error: msg }, { status: estado });
  }
}
