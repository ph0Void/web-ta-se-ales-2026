import { prisma } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/health — estado de la BD. Sin BD persistente la app sigue disponible (200). */
export async function GET() {
  const base = { motor: "Prisma + SQLite" };
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true, ...base, bd: "disponible" });
  } catch {
    return Response.json({ ok: true, ...base, bd: "no-disponible" });
  }
}
