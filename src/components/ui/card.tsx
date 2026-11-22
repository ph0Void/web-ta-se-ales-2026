import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tarjeta blanca (claro) / elevada (oscuro) con borde fino. */
export function Tarjeta({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]", className)} {...props} />;
}

export function TituloTarjeta({ children, derecha, sub }: { children: ReactNode; derecha?: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div>
        <h3 className="text-sm font-semibold tracking-tight">{children}</h3>
        {sub ? <p className="mt-0.5 text-xs text-muted">{sub}</p> : null}
      </div>
      {derecha}
    </div>
  );
}

/** Título de sección grande (Sección 01 · …). */
export function EncabezadoSeccion({ numero, titulo, descripcion }: { numero: string; titulo: string; descripcion?: string }) {
  return (
    <header className="mb-5">
      <p className="num text-xs font-semibold uppercase tracking-[0.18em] text-brand">Sección {numero}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{titulo}</h2>
      {descripcion ? <p className="mt-2 max-w-3xl text-sm text-muted md:text-base">{descripcion}</p> : null}
    </header>
  );
}

export function Insignia({ children, color = "brand", className }: { children: ReactNode; color?: "brand" | "abiertos" | "cerrados" | "ok" | "gris" | "rojo"; className?: string }) {
  const mapa = {
    brand: "bg-brand/12 text-brand",
    abiertos: "bg-abiertos/15 text-abiertos",
    cerrados: "bg-cerrados/15 text-cerrados",
    ok: "bg-ok/15 text-ok",
    gris: "bg-soft text-muted border border-line",
    rojo: "bg-red-500/12 text-red-500",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", mapa[color], className)}>{children}</span>;
}

export function Metrica({ etiqueta, valor, unidad, color, sub }: { etiqueta: string; valor: ReactNode; unidad?: string; color?: string; sub?: ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-soft/60 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{etiqueta}</p>
      <p className="num text-lg font-semibold leading-tight" style={color ? { color } : undefined}>
        {valor}
        {unidad ? <span className="ml-1 text-xs font-normal text-muted">{unidad}</span> : null}
      </p>
      {sub ? <p className="text-[11px] text-muted">{sub}</p> : null}
    </div>
  );
}
