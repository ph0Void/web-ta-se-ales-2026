"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variante = "primario" | "contorno" | "fantasma" | "peligro" | "ok" | "ambar";
type Tamano = "sm" | "md" | "lg";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-brand text-white hover:opacity-90 shadow-sm",
  contorno: "border border-line bg-card text-fg hover:bg-soft",
  fantasma: "text-fg hover:bg-soft",
  peligro: "bg-red-600 text-white hover:bg-red-700",
  ok: "bg-ok text-white hover:opacity-90",
  ambar: "bg-cerrados text-white hover:opacity-90",
};
const TAMANOS: Record<Tamano, string> = {
  sm: "h-8 px-2.5 text-xs gap-1.5",
  md: "h-9 px-3.5 text-sm gap-2",
  lg: "h-11 px-5 text-base gap-2",
};

export interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamano?: Tamano;
}

/** Botón base (patrón shadcn/ui con variantes). */
export const Boton = forwardRef<HTMLButtonElement, BotonProps>(function Boton(
  { className, variante = "contorno", tamano = "md", type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTES[variante],
        TAMANOS[tamano],
        className,
      )}
      {...props}
    />
  );
});
