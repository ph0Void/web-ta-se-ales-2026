"use client";

/**
 * Inicio · plataforma interactiva de exposición académica.
 * Modo normal: todas las secciones apiladas.
 * Modo Presentación (PPT): cada sección es una diapositiva a pantalla completa (←, →, Esc),
 * manteniendo vivos todos los gráficos, sliders y simuladores.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Sparkles,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Boton } from "@/components/ui/button";
import { Selector } from "@/components/ui/controls";
import { usePantallaCompleta } from "@/components/layout/use-fullscreen";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import { cn } from "@/lib/utils";
import { HeroBerger } from "./hero-berger";
import { SeccionAdquisicion } from "./seccion-adquisicion";
import { SeccionAplicaciones } from "./seccion-aplicaciones";
import { SeccionBibliografia } from "./seccion-bibliografia";
import { SeccionContexto } from "./seccion-contexto";
import { SeccionEcosistema } from "./seccion-ecosistema";
import { SeccionEspectral } from "./seccion-espectral";
import { SeccionRitmos } from "./seccion-ritmos";
import { SeccionTeoria } from "./seccion-teoria";

/**
 * Orden único para el scroll de /inicio y para el Modo Presentación:
 * Introducción (hero, sin número de sección) + Secciones 01–08.
 * `numero` es el rótulo «Sección NN» que muestra cada EncabezadoSeccion.
 */
const DIAPOSITIVAS: {
  id: string;
  titulo: string;
  numero?: string;
  contenido: ReactNode;
}[] = [
  { id: "berger", titulo: "Introducción", contenido: <HeroBerger /> },
  { id: "teoria", titulo: "Marco Teórico", numero: "01", contenido: <SeccionTeoria /> },
  {
    id: "contexto",
    titulo: "Contexto Histórico",
    numero: "02",
    contenido: <SeccionContexto />,
  },
  {
    id: "adquisicion",
    titulo: "Cadena de adquisición",
    numero: "03",
    contenido: <SeccionAdquisicion />,
  },
  {
    id: "ritmos",
    titulo: "Señales y Procesamiento",
    numero: "04",
    contenido: <SeccionRitmos />,
  },
  {
    id: "espectral",
    titulo: "Análisis Espectral y Frecuencia",
    numero: "05",
    contenido: <SeccionEspectral />,
  },
  {
    id: "ecosistema",
    titulo: "Librerías, herramientas y tecnologías",
    numero: "06",
    contenido: <SeccionEcosistema />,
  },
  {
    id: "aplicaciones",
    titulo: "Aplicaciones clínicas y tecnológicas",
    numero: "07",
    contenido: <SeccionAplicaciones />,
  },
  {
    id: "bibliografia",
    titulo: "Bibliografía",
    numero: "08",
    contenido: <SeccionBibliografia />,
  },
];

/** «Sección 07 · Aplicaciones clínicas y tecnológicas» (o solo el título en la Introducción). */
function etiqueta(d: (typeof DIAPOSITIVAS)[number]) {
  return d.numero ? `Sección ${d.numero} · ${d.titulo}` : d.titulo;
}

export function InicioView() {
  const [ppt, setPpt] = useState(false);
  const [idx, setIdx] = useState(0);
  const reducir = useReducedMotion();
  const chatAbierto = useAiChatStore((s) => s.abierto);
  const alternarChat = useAiChatStore((s) => s.alternar);
  const { activa, entrar, salir, alternar } = usePantallaCompleta();
  const pidioFs = useRef(false);
  const total = DIAPOSITIVAS.length;

  const iniciarPpt = useCallback(async () => {
    setIdx(0);
    setPpt(true);
    pidioFs.current = true;
    await entrar();
  }, [entrar]);

  const salirPpt = useCallback(async () => {
    pidioFs.current = false;
    setPpt(false);
    await salir();
  }, [salir]);

  const ir = useCallback(
    (d: number) => setIdx((i) => Math.min(total - 1, Math.max(0, i + d))),
    [total],
  );

  // Atajos de teclado (← → Esc, Re Pág / Av Pág)
  useEffect(() => {
    if (!ppt) return;
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") ir(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") ir(-1);
      else if (e.key === "Escape") void salirPpt();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [ppt, ir, salirPpt]);

  // Si el usuario sale de pantalla completa con Esc del navegador, se cierra también la presentación
  useEffect(() => {
    if (ppt && pidioFs.current && !activa) {
      const t = setTimeout(() => {
        if (!document.fullscreenElement) setPpt(false);
      }, 250);
      return () => clearTimeout(t);
    }
  }, [activa, ppt]);

  const cabecera = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3">
      <div>
        <p className="text-sm font-semibold">Trabajo Aplicativo 2026 - II</p>
        <p className="text-xs text-muted">Curso: Señales y Sistemas</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => void alternar()}>
          {activa ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          {activa ? "Salir de pantalla completa" : "Pantalla completa"}
        </Boton>
        <Boton variante="primario" onClick={() => void iniciarPpt()}>
          <MonitorPlay size={15} /> Modo Presentación
        </Boton>
      </div>
    </div>
  );

  return (
    <>
      <div className="mx-auto max-w-[1500px]">
        {cabecera}
        <nav
          className="mb-5 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap"
          aria-label="Secciones"
        >
          {DIAPOSITIVAS.map((d) => (
            <a
              key={d.id}
              href={`#sec-${d.id}`}
              className="shrink-0 rounded-full border border-line bg-card px-3 py-1 text-xs font-medium text-muted hover:text-brand"
            >
              {etiqueta(d)}
            </a>
          ))}
        </nav>
        <div className="space-y-12">
          {DIAPOSITIVAS.map((d) => (
            <div key={d.id} id={`sec-${d.id}`} className="scroll-mt-20">
              {!ppt ? d.contenido : null}
            </div>
          ))}
        </div>
      </div>

      {ppt && (
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-[70] flex flex-col bg-bg transition-[right] duration-200",
            chatAbierto
              ? "right-0 lg:right-[360px] xl:right-[400px]"
              : "right-0",
          )}
          role="dialog"
          aria-label="Modo presentación"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line bg-card px-3 py-2 sm:px-5">
            <p className="truncate text-xs font-semibold sm:text-sm">
              Berger Lab · {etiqueta(DIAPOSITIVAS[idx])}
            </p>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Boton
                tamano="sm"
                variante={chatAbierto ? "primario" : "contorno"}
                onClick={alternarChat}
              >
                <Sparkles size={13} />{" "}
                <span className="hidden sm:inline">Asistente</span> IA
              </Boton>
              <button
                type="button"
                onClick={() => void salirPpt()}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-soft"
                aria-label="Salir de la presentación"
              >
                <X size={14} />{" "}
                <span className="hidden sm:inline">Salir (Esc)</span>
              </button>
            </div>
          </div>
          <div className="slide-scroll min-h-0 flex-1 overflow-auto p-3 sm:p-5 md:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={DIAPOSITIVAS[idx].id}
                className="mx-auto max-w-[1500px]"
                initial={reducir ? false : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducir ? undefined : { opacity: 0, x: -40 }}
                transition={{ duration: 0.22 }}
              >
                {DIAPOSITIVAS[idx].contenido}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-line bg-card/95 px-3 py-2 sm:gap-3 sm:px-4">
            <Boton tamano="sm" onClick={() => ir(-1)} disabled={idx === 0}>
              <ChevronLeft size={15} />{" "}
              <span className="hidden xs:inline">Anterior</span>
            </Boton>
            <span className="num text-xs font-medium sm:text-sm">
              {idx + 1} / {total}
            </span>
            <Selector
              value={idx}
              onChange={(e) => setIdx(Number(e.target.value))}
              aria-label="Ir a diapositiva"
              className="h-8 max-w-[170px] text-xs sm:max-w-[260px]"
            >
              {DIAPOSITIVAS.map((d, k) => (
                <option key={d.id} value={k}>
                  {etiqueta(d)}
                </option>
              ))}
            </Selector>
            <Boton
              tamano="sm"
              onClick={() => ir(1)}
              disabled={idx === total - 1}
            >
              <span className="hidden xs:inline">Siguiente</span>{" "}
              <ChevronRight size={15} />
            </Boton>
            <span className="hidden text-[11px] text-muted md:inline">
              Atajos: ← → · Esc
            </span>
          </div>
        </div>
      )}
    </>
  );
}
