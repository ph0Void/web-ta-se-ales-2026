/**
 * Persistencia de experimentos con Prisma + SQLite.
 * Solo se invoca desde «💾 Guardar experimento»: durante la demo todo vive en memoria.
 */
import { z } from "zod";
import { prisma, asegurarEsquema } from "@/lib/server/db";
import type { ExperimentoDetalle, ExperimentoResumen } from "@/types/api";

export const EsquemaExperimento = z.object({
  nombre: z.string().trim().min(1, "Indique un nombre").max(120),
  notas: z.string().max(2000).nullable().optional(),
  sujeto: z.string().regex(/^S\d{3}$/),
  modoEntrada: z.enum(["camara", "imagen", "teclado"]),
  notchHz: z.number().int(),
  pasabandaMin: z.number(),
  pasabandaMax: z.number(),
  umbralConfianza: z.number(),
  retardoMs: z.number().int(),
  fechaInicio: z.string(),
  fechaFin: z.string().nullable().optional(),
  eventos: z
    .array(
      z.object({
        marcaTiempo: z.number(),
        estado: z.enum(["abiertos", "cerrados"]),
        confianza: z.number().nullable(),
        earValor: z.number().nullable(),
      }),
    )
    .max(5000),
  metricas: z
    .array(
      z.object({
        marcaTiempo: z.number(),
        estado: z.enum(["abiertos", "cerrados"]),
        delta: z.number(),
        theta: z.number(),
        alfa: z.number(),
        beta: z.number(),
        gamma: z.number(),
        razonAlfaBeta: z.number(),
      }),
    )
    .max(6000),
  resultado: z.object({
    incrementoAlfaPct: z.number().nullable(),
    similitudCsvPct: z.number().nullable(),
    veredicto: z.string().nullable(),
    interpretacionIa: z.string().nullable(),
  }),
});
export type EntradaExperimento = z.infer<typeof EsquemaExperimento>;

type FilaSesion = {
  id: number;
  nombre: string;
  fechaInicio: Date;
  fechaFin: Date | null;
  sujeto: string;
  modoEntrada: string;
  notchHz: number;
  pasabandaMin: number;
  pasabandaMax: number;
  umbralConfianza: number;
  retardoMs: number;
  notas: string | null;
};

function aResumen(s: FilaSesion, r?: { incrementoAlfaPct: number | null; similitudCsvPct: number | null; veredicto: string | null; interpretacionIa?: string | null } | null): ExperimentoResumen {
  return {
    ...s,
    fechaInicio: s.fechaInicio.toISOString(),
    fechaFin: s.fechaFin ? s.fechaFin.toISOString() : null,
    incrementoAlfaPct: r?.incrementoAlfaPct ?? null,
    similitudCsvPct: r?.similitudCsvPct ?? null,
    veredicto: r?.veredicto ?? null,
    tieneIa: Boolean(r?.interpretacionIa),
  };
}

/** Error controlado para que la API responda 503 sin romper la demo sin base de datos. */
export class ErrorPersistenciaNoDisponible extends Error {
  constructor() {
    super(
      "La persistencia no está disponible en este despliegue (SQLite requiere sistema de archivos LOCAL). Configura una BD externa para guardar experimentos.",
    );
    this.name = "ErrorPersistenciaNoDisponible";
  }
}

export async function crearExperimento(e: EntradaExperimento): Promise<number> {
  try {
    return await guardarExperimento(e);
  } catch {
    throw new ErrorPersistenciaNoDisponible();
  }
}

async function guardarExperimento(e: EntradaExperimento): Promise<number> {
  await asegurarEsquema();
  const sesion = await prisma.sesion.create({
    data: {
      fechaInicio: new Date(e.fechaInicio),
      fechaFin: e.fechaFin ? new Date(e.fechaFin) : new Date(),
      sujeto: e.sujeto,
      modoEntrada: e.modoEntrada,
      notchHz: e.notchHz,
      pasabandaMin: e.pasabandaMin,
      pasabandaMax: e.pasabandaMax,
      umbralConfianza: e.umbralConfianza,
      retardoMs: e.retardoMs,
      nombre: e.nombre,
      notas: e.notas ?? null,
      guardada: true,
      resultado: {
        create: {
          incrementoAlfaPct: e.resultado.incrementoAlfaPct,
          similitudCsvPct: e.resultado.similitudCsvPct,
          veredicto: e.resultado.veredicto,
          interpretacionIa: e.resultado.interpretacionIa,
        },
      },
    },
    select: { id: true },
  });
  const id = sesion.id;
  // SQLite limita el número de parámetros por sentencia: se inserta por lotes.
  for (let i = 0; i < e.eventos.length; i += 400) {
    await prisma.eventoOcular.createMany({ data: e.eventos.slice(i, i + 400).map((v) => ({ sesionId: id, ...v })) });
  }
  for (let i = 0; i < e.metricas.length; i += 400) {
    await prisma.metricaEspectral.createMany({ data: e.metricas.slice(i, i + 400).map((v) => ({ sesionId: id, ...v })) });
  }
  return id;
}

export async function listarExperimentos(q?: string): Promise<ExperimentoResumen[]> {
  try {
    return await consultarExperimentos(q);
  } catch {
    return [];
  }
}

async function consultarExperimentos(q?: string): Promise<ExperimentoResumen[]> {
  await asegurarEsquema();
  const termino = q?.trim();
  const filas = await prisma.sesion.findMany({
    where: termino
      ? {
          OR: [
            { nombre: { contains: termino } },
            { sujeto: { contains: termino } },
            { notas: { contains: termino } },
            { resultado: { veredicto: { contains: termino } } },
          ],
        }
      : undefined,
    include: { resultado: true },
    orderBy: { id: "desc" },
    take: 500,
  });
  return filas.map((s) => aResumen(s, s.resultado));
}

export async function obtenerExperimento(id: number): Promise<ExperimentoDetalle | null> {
  try {
    return await consultarExperimento(id);
  } catch {
    return null;
  }
}

async function consultarExperimento(id: number): Promise<ExperimentoDetalle | null> {
  await asegurarEsquema();
  const s = await prisma.sesion.findUnique({
    where: { id },
    include: { resultado: true, eventos: { orderBy: { marcaTiempo: "asc" } }, metricas: { orderBy: { marcaTiempo: "asc" } } },
  });
  if (!s) return null;
  return {
    ...aResumen(s, s.resultado),
    interpretacionIa: s.resultado?.interpretacionIa ?? null,
    eventos: s.eventos.map((e) => ({
      marcaTiempo: e.marcaTiempo,
      estado: e.estado as "abiertos" | "cerrados",
      confianza: e.confianza,
      earValor: e.earValor,
    })),
    metricas: s.metricas.map((m) => ({
      marcaTiempo: m.marcaTiempo,
      estado: m.estado as "abiertos" | "cerrados",
      delta: m.delta,
      theta: m.theta,
      alfa: m.alfa,
      beta: m.beta,
      gamma: m.gamma,
      razonAlfaBeta: m.razonAlfaBeta,
    })),
  };
}

export async function eliminarExperimento(id: number): Promise<boolean> {
  try {
    await asegurarEsquema();
    await prisma.sesion.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function eliminarTodos(): Promise<number> {
  try {
    await asegurarEsquema();
    const r = await prisma.sesion.deleteMany();
    return r.count;
  } catch {
    return 0;
  }
}

export async function actualizarInterpretacion(id: number, texto: string): Promise<boolean> {
  try {
    await asegurarEsquema();
    await prisma.resultado.upsert({
      where: { sesionId: id },
      create: { sesionId: id, interpretacionIa: texto },
      update: { interpretacionIa: texto },
    });
    return true;
  } catch {
    return false;
  }
}

export async function contarExperimentos(): Promise<number> {
  try {
    await asegurarEsquema();
    return await prisma.sesion.count();
  } catch {
    return 0;
  }
}
