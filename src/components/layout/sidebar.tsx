"use client";

import {
  ChevronLeft,
  ChevronRight,
  Database,
  History,
  Home,
  Presentation,
  Radio,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useUiStore } from "@/lib/store/ui-store";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/inicio", etiqueta: "Inicio", corta: "Inicio", icono: Home },
  { href: "/datos", etiqueta: "Datos", corta: "Datos", icono: Database },
  { href: "/demo", etiqueta: "Demo en vivo", corta: "Demo", icono: Radio },
  {
    href: "/historial",
    etiqueta: "Historial",
    corta: "Historial",
    icono: History,
  },
  { href: "/ajustes", etiqueta: "Ajustes", corta: "Ajustes", icono: Settings },
];

function LogoBerger() {
  return (
    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-abiertos to-cerrados text-white shadow-sm transition-transform group-hover:scale-105">
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M2 12h3l2-6 3 12 3-9 2 5 2-2h5" />
      </svg>
    </div>
  );
}

/**
 * Navegación responsiva:
 *  - Escritorio (md+): barra lateral fija colapsable pulsando el icono/logo «Berger Lab».
 *  - Móvil (< md): cajón deslizable + barra inferior táctil para aprovechar el 100 % del ancho.
 */
export function Sidebar() {
  const pathname = usePathname();
  const colapsado = useUiStore((s) => s.sidebarColapsado);
  const alternar = useUiStore((s) => s.alternarSidebar);
  const movilAbierto = useUiStore((s) => s.menuMovilAbierto);
  const cerrarMovil = useUiStore((s) => s.cerrarMenuMovil);
  const proyector = useUiStore((s) => s.proyector);
  const alternarProyector = useUiStore((s) => s.alternarProyector);

  // Cerrar cajón móvil automáticamente al cambiar de ruta
  useEffect(() => {
    cerrarMovil();
  }, [pathname, cerrarMovil]);

  return (
    <>
      {/* ── Barra lateral de escritorio (md+) ── */}
      <aside
        className={cn(
          "sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-line bg-card transition-[width] duration-200 md:flex",
          colapsado ? "w-[68px]" : "w-60",
        )}
      >
        <button
          type="button"
          onClick={alternar}
          title={colapsado ? "Expandir menú lateral" : "Colapsar menú lateral"}
          aria-label={
            colapsado ? "Expandir menú lateral" : "Colapsar menú lateral"
          }
          className={cn(
            "group flex h-14 w-full cursor-pointer items-center gap-2.5 border-b border-line/60 px-3.5 text-left transition-colors hover:bg-soft",
            colapsado && "justify-center px-0",
          )}
        >
          <LogoBerger />
          {!colapsado && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-bold tracking-tight text-fg">
                Berger Lab
              </p>
              <p className="truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                Introduccion a EEG
              </p>
            </div>
          )}
          {!colapsado && (
            <ChevronLeft
              size={15}
              className="shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
            />
          )}
        </button>

        <nav className="flex-1 space-y-1 px-2.5 pt-3">
          {NAV_ITEMS.map(({ href, etiqueta, icono: Icono }) => {
            const activo = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                title={etiqueta}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  activo
                    ? "bg-brand/12 text-brand"
                    : "text-muted hover:bg-soft hover:text-fg",
                  colapsado && "justify-center px-0",
                )}
              >
                <Icono size={18} className="shrink-0" />
                {!colapsado && etiqueta}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-line p-2.5">
          <button
            type="button"
            onClick={alternarProyector}
            title="Modo proyector: aumenta fuentes y gráficas"
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              proyector
                ? "bg-cerrados/15 text-cerrados"
                : "text-muted hover:bg-soft hover:text-fg",
              colapsado && "justify-center px-0",
            )}
          >
            <Presentation size={18} className="shrink-0" />
            {!colapsado &&
              (proyector ? "Modo proyector: ON" : "Modo proyector")}
          </button>
          {colapsado && (
            <button
              type="button"
              onClick={alternar}
              title="Expandir menú"
              className="flex w-full items-center justify-center rounded-lg py-2 text-xs font-medium text-muted hover:bg-soft hover:text-fg"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ── Cajón lateral deslizable en móvil (< md) ── */}
      {movilAbierto && (
        <div
          className="fixed inset-0 z-[85] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={cerrarMovil}
            aria-hidden
          />
          <aside className="relative flex h-full w-72 max-w-[84vw] flex-col border-r border-line bg-card shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <button
                type="button"
                onClick={cerrarMovil}
                className="group flex items-center gap-2.5 text-left"
              >
                <LogoBerger />
                <div className="leading-tight">
                  <p className="text-sm font-bold tracking-tight text-fg">
                    Berger Lab
                  </p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Estación EEG multimodal
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={cerrarMovil}
                aria-label="Cerrar menú"
                className="rounded-lg p-1.5 text-muted hover:bg-soft hover:text-fg"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map(({ href, etiqueta, icono: Icono }) => {
                const activo =
                  pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={cerrarMovil}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                      activo
                        ? "bg-brand/12 text-brand"
                        : "text-muted hover:bg-soft hover:text-fg",
                    )}
                  >
                    <Icono size={18} className="shrink-0" />
                    {etiqueta}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-line p-3">
              <button
                type="button"
                onClick={alternarProyector}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                  proyector
                    ? "bg-cerrados/15 text-cerrados"
                    : "text-muted hover:bg-soft hover:text-fg",
                )}
              >
                <Presentation size={18} className="shrink-0" />
                {proyector ? "Modo proyector: ON" : "Modo proyector"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Barra inferior táctil en celular (< md) ── */}
      <nav
        aria-label="Navegación rápida móvil"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card/95 px-1 py-1 backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map(({ href, corta, icono: Icono }) => {
          const activo = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-semibold transition-colors",
                activo ? "text-brand" : "text-muted hover:text-fg",
              )}
            >
              <Icono size={17} className="shrink-0" />
              <span className="truncate">{corta}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
