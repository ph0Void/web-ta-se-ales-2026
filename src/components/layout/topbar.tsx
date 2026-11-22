"use client";

import { Maximize2, Menu, Minimize2, Moon, Sparkles, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import { useUiStore } from "@/lib/store/ui-store";
import { cn } from "@/lib/utils";
import { Boton } from "../ui/button";
import { usePantallaCompleta } from "./use-fullscreen";

const NOMBRES_RUTA: Record<string, string> = {
  "/inicio": "Exposición académica",
  "/datos": "Explorador de datos",
  "/demo": "Demo multimodal",
  "/historial": "Historial",
  "/ajustes": "Ajustes",
};

/** Barra superior minimalista y adaptable a celular y escritorio. */
export function Topbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [montado, setMontado] = useState(false);
  const tel = useUiStore((s) => s.telemetria);
  const alternarMenuMovil = useUiStore((s) => s.alternarMenuMovil);
  const chatAbierto = useAiChatStore((s) => s.abierto);
  const alternarChat = useAiChatStore((s) => s.alternar);
  const { activa, alternar } = usePantallaCompleta();

  useEffect(() => setMontado(true), []);
  const oscuro = montado && resolvedTheme === "dark";
  const vivo = tel.estado !== "espera";
  const seccion =
    Object.entries(NOMBRES_RUTA).find(([ruta]) => pathname === ruta || pathname.startsWith(ruta + "/"))?.[1] ??
    "Berger Lab";

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-card/92 px-3 backdrop-blur sm:gap-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* Botón de menú / marca en móvil */}
        <button
          type="button"
          onClick={alternarMenuMovil}
          aria-label="Abrir menú de navegación"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-fg hover:bg-soft md:hidden"
        >
          <Menu size={17} />
        </button>

        <span className="truncate text-sm font-semibold text-fg">{seccion}</span>
        <span className="hidden h-4 w-px bg-line sm:inline-block" />
        <div className="hidden min-w-0 max-w-[280px] items-center gap-2 rounded-full border border-line bg-soft/70 px-3 py-1 text-xs sm:flex lg:max-w-[380px]">
          <span className={cn("h-2 w-2 shrink-0 rounded-full", vivo ? "animate-pulse bg-ok" : "bg-brand")} />
          <span className="num truncate text-muted">{tel.fuente}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <Boton
          tamano="sm"
          variante={chatAbierto ? "primario" : "contorno"}
          onClick={alternarChat}
          title="Abrir / cerrar panel lateral de Asistente IA"
        >
          <Sparkles size={14} />
          <span className="hidden xs:inline sm:inline">IA</span>
          <span className="hidden lg:inline">Asistente</span>
        </Boton>
        <Boton
          tamano="sm"
          onClick={() => setTheme(oscuro ? "light" : "dark")}
          aria-label="Cambiar tema"
          title="Cambiar entre modo claro y oscuro"
        >
          {oscuro ? <Sun size={14} /> : <Moon size={14} />}
          <span className="hidden sm:inline">{oscuro ? "Claro" : "Oscuro"}</span>
        </Boton>
        <Boton tamano="sm" onClick={() => void alternar()} title="Pantalla completa" className="hidden sm:inline-flex">
          {activa ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          <span className="hidden lg:inline">{activa ? "Salir" : "Pantalla completa"}</span>
        </Boton>
      </div>
    </header>
  );
}
