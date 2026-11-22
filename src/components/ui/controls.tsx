"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Slider con etiqueta y valor en tipografía monoespaciada. */
export function Deslizador({
  etiqueta,
  valor,
  min,
  max,
  paso = 1,
  onCambio,
  unidad,
  decimales = 0,
  textoValor,
  color,
  className,
}: {
  etiqueta: ReactNode;
  valor: number;
  min: number;
  max: number;
  paso?: number;
  onCambio: (v: number) => void;
  unidad?: string;
  decimales?: number;
  textoValor?: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium">{etiqueta}</span>
        <span className="num font-semibold" style={color ? { color } : undefined}>
          {textoValor !== undefined ? (
            textoValor
          ) : (
            <>
              {valor.toFixed(decimales)}
              {unidad ? <span className="ml-0.5 font-normal text-muted">{unidad}</span> : null}
            </>
          )}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => onCambio(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-[var(--brand)]"
        style={color ? { accentColor: color } : undefined}
      />
    </label>
  );
}

export function Selector({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 rounded-lg border border-line bg-card px-2.5 text-sm text-fg outline-none focus:border-brand",
        className,
      )}
      {...props}
    />
  );
}

export function Entrada({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-9 w-full rounded-lg border border-line bg-card px-2.5 text-sm text-fg outline-none placeholder:text-muted focus:border-brand",
        className,
      )}
      {...props}
    />
  );
}

export function Campo({
  etiqueta,
  children,
  ayuda,
  className,
}: {
  etiqueta: ReactNode;
  children: ReactNode;
  ayuda?: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-medium">{etiqueta}</span>
      {children}
      {ayuda ? <span className="mt-1 block text-[11px] text-muted">{ayuda}</span> : null}
    </label>
  );
}

export function Interruptor({
  activo,
  onCambio,
  etiqueta,
}: {
  activo: boolean;
  onCambio: (v: boolean) => void;
  etiqueta: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => onCambio(!activo)}
      className="flex items-center gap-2 text-xs font-medium"
    >
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", activo ? "bg-ok" : "bg-line")}>
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
            activo ? "left-[18px]" : "left-0.5",
          )}
        />
      </span>
      <span className="text-left">{etiqueta}</span>
    </button>
  );
}

export interface PestanaDef<T extends string> {
  id: T;
  etiqueta: string;
  icono?: ReactNode;
}

export function Pestanas<T extends string>({
  pestanas,
  activa,
  onCambio,
  className,
}: {
  pestanas: PestanaDef<T>[];
  activa: T;
  onCambio: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-1 rounded-xl border border-line bg-soft p-1", className)} role="tablist">
      {pestanas.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={activa === p.id}
          onClick={() => onCambio(p.id)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            activa === p.id ? "bg-card text-brand shadow-sm" : "text-muted hover:text-fg",
          )}
        >
          {p.icono}
          {p.etiqueta}
        </button>
      ))}
    </div>
  );
}
