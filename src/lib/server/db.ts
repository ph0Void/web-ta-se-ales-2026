/**
 * Cliente Prisma con SQLite local (data/berger.db).
 * El cliente se genera en src/generated/prisma (queda versionado con el proyecto).
 * `asegurarEsquema()` crea las tablas si aún no existen para que la app arranque
 * en un entorno limpio sin ejecutar migraciones manualmente.
 */
import { PrismaClient } from "@/generated/prisma";

const g = globalThis as typeof globalThis & { __bergerPrisma?: PrismaClient };

export const prisma: PrismaClient =
  g.__bergerPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") g.__bergerPrisma = prisma;

let listo: Promise<void> | null = null;

/** DDL idempotente equivalente a prisma/schema.prisma. */
export function asegurarEsquema(): Promise<void> {
  if (!listo) {
    listo = (async () => {
      const sentencias = [
        `CREATE TABLE IF NOT EXISTS "Sesion" (
          "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
          "fechaInicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "fechaFin" DATETIME,
          "sujeto" TEXT NOT NULL,
          "modoEntrada" TEXT NOT NULL,
          "notchHz" INTEGER NOT NULL,
          "pasabandaMin" REAL NOT NULL,
          "pasabandaMax" REAL NOT NULL,
          "umbralConfianza" REAL NOT NULL,
          "retardoMs" INTEGER NOT NULL,
          "nombre" TEXT NOT NULL,
          "notas" TEXT,
          "guardada" BOOLEAN NOT NULL DEFAULT true
        )`,
        `CREATE TABLE IF NOT EXISTS "EventoOcular" (
          "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
          "sesionId" INTEGER NOT NULL,
          "marcaTiempo" REAL NOT NULL,
          "estado" TEXT NOT NULL,
          "confianza" REAL,
          "earValor" REAL,
          CONSTRAINT "EventoOcular_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "Sesion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS "MetricaEspectral" (
          "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
          "sesionId" INTEGER NOT NULL,
          "marcaTiempo" REAL NOT NULL,
          "estado" TEXT NOT NULL,
          "delta" REAL NOT NULL,
          "theta" REAL NOT NULL,
          "alfa" REAL NOT NULL,
          "beta" REAL NOT NULL,
          "gamma" REAL NOT NULL,
          "razonAlfaBeta" REAL NOT NULL,
          CONSTRAINT "MetricaEspectral_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "Sesion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS "Resultado" (
          "sesionId" INTEGER NOT NULL PRIMARY KEY,
          "incrementoAlfaPct" REAL,
          "similitudCsvPct" REAL,
          "veredicto" TEXT,
          "interpretacionIa" TEXT,
          CONSTRAINT "Resultado_sesionId_fkey" FOREIGN KEY ("sesionId") REFERENCES "Sesion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS "Configuracion" ("clave" TEXT NOT NULL PRIMARY KEY, "valor" TEXT NOT NULL)`,
        `CREATE INDEX IF NOT EXISTS "EventoOcular_sesionId_idx" ON "EventoOcular"("sesionId")`,
        `CREATE INDEX IF NOT EXISTS "MetricaEspectral_sesionId_idx" ON "MetricaEspectral"("sesionId")`,
      ];
      for (const sql of sentencias) await prisma.$executeRawUnsafe(sql);
    })().catch((e) => {
      listo = null;
      throw e;
    });
  }
  return listo;
}
