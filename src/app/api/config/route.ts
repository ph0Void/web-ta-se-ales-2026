import { z } from "zod";
import { EsquemaConfigParcial } from "@/lib/config-types";
import { actualizarConfig, aPublica, obtenerConfig } from "@/lib/server/config";
import { invalidarLineasBase } from "@/lib/server/eeg-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/config — configuración vigente (el proveedor IA es de solo lectura desde .env). */
export async function GET() {
  return Response.json(aPublica(await obtenerConfig()));
}

/** POST /api/config — actualiza filtrado y visión en vivo (nunca modifica credenciales IA). */
export async function POST(request: Request) {
  try {
    const cuerpo = EsquemaConfigParcial.parse(await request.json());
    if (cuerpo.dsp) invalidarLineasBase();
    const nueva = await actualizarConfig(cuerpo);
    return Response.json(aPublica(nueva));
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") : (e as Error).message;
    return Response.json({ error: msg }, { status: 400 });
  }
}
