"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** Diálogo modal con portal, cierre con Esc y clic en el fondo. */
export function Modal({
  abierto,
  onCerrar,
  titulo,
  children,
  ancho = "max-w-lg",
  pie,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo?: ReactNode;
  children: ReactNode;
  ancho?: string;
  pie?: ReactNode;
}) {
  useEffect(() => {
    if (!abierto) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [abierto, onCerrar]);

  if (!abierto || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()} role="dialog" aria-modal="true">
      <div className={cn("max-h-[90vh] w-full overflow-auto rounded-2xl border border-line bg-card p-5 shadow-2xl", ancho)}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          <button onClick={onCerrar} className="rounded-md p-1 text-muted hover:bg-soft" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        {children}
        {pie ? <div className="mt-4 flex flex-wrap justify-end gap-2">{pie}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
