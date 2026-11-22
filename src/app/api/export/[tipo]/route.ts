import fs from "node:fs";
import { puntuacionZ } from "@/lib/eeg/cohorte";
import { aCsv, respuestaCsv } from "@/lib/server/csv";
import { listarExperimentos, obtenerExperimento } from "@/lib/server/experimentos";
import { leerHistorico, RUTA_HISTORICO } from "@/lib/server/historico";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/export/[tipo] — reportes CSV:
 *   historial  → todos los experimentos guardados
 *   metricas   → métricas espectrales por ventana (?id= para un experimento)
 *   comparativa→ experimentos frente a la cohorte histórica (z y desviación)
 *   historico  → data/referencia/historico_berger.csv
 */
export async function GET(request: Request, ctx: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await ctx.params;
  const sp = new URL(request.url).searchParams;
  try {
    if (tipo === "historico") {
      if (!fs.existsSync(RUTA_HISTORICO)) return Response.json({ error: "Aún no existe historico_berger.csv" }, { status: 404 });
      return respuestaCsv("historico_berger.csv", fs.readFileSync(RUTA_HISTORICO, "utf8"));
    }
    if (tipo === "historial") {
      const exps = await listarExperimentos();
      const filas = [
        ["id", "nombre", "fecha_inicio", "sujeto", "modo_entrada", "notch_hz", "pasabanda_min", "pasabanda_max", "umbral_confianza", "retardo_ms", "incremento_alfa_pct", "similitud_csv_pct", "veredicto", "notas"],
        ...exps.map((e) => [e.id, e.nombre, e.fechaInicio, e.sujeto, e.modoEntrada, e.notchHz, e.pasabandaMin, e.pasabandaMax, e.umbralConfianza, e.retardoMs, e.incrementoAlfaPct, e.similitudCsvPct, e.veredicto, e.notas]),
      ];
      return respuestaCsv("berger_historial.csv", aCsv(filas));
    }
    if (tipo === "metricas") {
      const id = Number(sp.get("id"));
      const ids = Number.isInteger(id) && id > 0 ? [id] : (await listarExperimentos()).map((e) => e.id);
      const filas: (string | number | null)[][] = [["sesion_id", "marca_tiempo_ms", "estado", "delta_uV2", "theta_uV2", "alfa_uV2", "beta_uV2", "gamma_uV2", "razon_alfa_beta"]];
      for (const i of ids) {
        const d = await obtenerExperimento(i);
        if (!d) continue;
        for (const m of d.metricas) filas.push([i, m.marcaTiempo, m.estado, m.delta, m.theta, m.alfa, m.beta, m.gamma, m.razonAlfaBeta]);
      }
      return respuestaCsv("berger_metricas.csv", aCsv(filas));
    }
    if (tipo === "comparativa") {
      const h = leerHistorico();
      const exps = await listarExperimentos();
      const filas: (string | number | null)[][] = [["id", "nombre", "sujeto", "incremento_alfa_pct", "cohorte_mu", "cohorte_sigma", "z", "desviacion_pct_vs_mu", "similitud_csv_pct", "veredicto"]];
      for (const e of exps) {
        const mu = h?.resumen.incremento.media ?? null;
        const sd = h?.resumen.incremento.sd ?? null;
        const z = h && e.incrementoAlfaPct !== null ? puntuacionZ(e.incrementoAlfaPct, h.resumen.incremento) : null;
        const dev = mu && e.incrementoAlfaPct !== null ? ((e.incrementoAlfaPct - mu) / Math.abs(mu)) * 100 : null;
        filas.push([e.id, e.nombre, e.sujeto, e.incrementoAlfaPct, mu, sd, z, dev, e.similitudCsvPct, e.veredicto]);
      }
      return respuestaCsv("berger_comparativa.csv", aCsv(filas));
    }
    return Response.json({ error: "Tipo de reporte desconocido (historial | metricas | comparativa | historico)" }, { status: 404 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
