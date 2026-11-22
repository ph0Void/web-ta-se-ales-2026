/** Utilidad mínima para generar CSV con escape correcto. */
export type CeldaCsv = string | number | boolean | null | undefined;

function esc(v: CeldaCsv): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "number" ? (Number.isFinite(v) ? String(v) : "") : String(v);
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function aCsv(filas: CeldaCsv[][]): string {
  return filas.map((f) => f.map(esc).join(",")).join("\n") + "\n";
}

export function respuestaCsv(nombre: string, contenido: string): Response {
  return new Response("\ufeff" + contenido, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
