"use client";

import { BarChart2, Bot, Loader2, PanelRightClose, Send, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import { useConfigStore } from "@/lib/store/config-store";
import { cn } from "@/lib/utils";

function renderInline(t: string): ReactNode[] {
  const partes = t.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g);
  return partes.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <b key={i} className="font-semibold text-fg">{p.slice(2, -2)}</b>;
    if (p.startsWith("_") && p.endsWith("_") && p.length > 2) return <i key={i}>{p.slice(1, -1)}</i>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2)
      return <code key={i} className="num rounded bg-soft px-1 py-0.5 text-[11px]">{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  });
}

export function MarkdownMensaje({ texto }: { texto: string }) {
  const lineas = texto.split("\n");
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lineas.map((raw, i) => {
        const l = raw.trim();
        if (!l) return <div key={i} className="h-1" />;
        if (l.startsWith("## ")) {
          return (
            <p key={i} className="pt-1 text-xs font-bold uppercase tracking-wider text-brand">
              {l.slice(3)}
            </p>
          );
        }
        if (l.startsWith("### ")) {
          return (
            <p key={i} className="pt-0.5 text-xs font-semibold text-fg">
              {l.slice(4)}
            </p>
          );
        }
        if (/^[-*•]\s+/.test(l)) {
          return (
            <p key={i} className="flex gap-2 pl-0.5 text-fg/90">
              <span className="mt-0.5 text-brand">•</span>
              <span>{renderInline(l.replace(/^[-*•]\s+/, ""))}</span>
            </p>
          );
        }
        if (/^\d+\.\s+/.test(l)) {
          const m = /^(\d+\.)\s+(.*)$/.exec(l);
          return (
            <p key={i} className="flex gap-2 pl-0.5 text-fg/90">
              <span className="num font-semibold text-brand">{m?.[1]}</span>
              <span>{renderInline(m?.[2] ?? l)}</span>
            </p>
          );
        }
        return <p key={i} className="text-fg/90">{renderInline(l)}</p>;
      })}
    </div>
  );
}

const SUGERENCIAS = [
  "¿Cómo explico esta gráfica al docente?",
  "¿Se observan artefactos (EOG, EMG, 60 Hz)?",
  "¿Cómo se relaciona con el Efecto Berger?",
];

/**
 * Panel lateral derecho EMPUJABLE (push panel):
 * En pantallas de escritorio empuja el área de trabajo sin tapar las gráficas;
 * en pantallas pequeñas se desliza limpiamente en el borde derecho.
 */
export function ChatPanel() {
  const abierto = useAiChatStore((s) => s.abierto);
  const cerrar = useAiChatStore((s) => s.cerrar);
  const limpiar = useAiChatStore((s) => s.limpiar);
  const cargando = useAiChatStore((s) => s.cargando);
  const error = useAiChatStore((s) => s.error);
  const grafica = useAiChatStore((s) => s.graficaActiva);
  const mensajes = useAiChatStore((s) => s.mensajes);
  const enviarPregunta = useAiChatStore((s) => s.enviarPregunta);
  const iaCfg = useConfigStore((s) => s.config.ia);

  const [entrada, setEntrada] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes, cargando]);

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    if (!entrada.trim() || cargando) return;
    const texto = entrada;
    setEntrada("");
    void enviarPregunta(texto);
  };

  if (!abierto) return null;

  return (
    <>
      {/* Fondo sutil solo en móvil/tablet */}
      <div
        className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px] lg:hidden"
        onClick={cerrar}
        aria-hidden
      />
      <aside
        aria-label="Asistente IA de interpretación"
        className={cn(
          "z-[80] flex h-screen w-[360px] max-w-[92vw] shrink-0 flex-col border-l border-line bg-card shadow-xl transition-all duration-200 xl:w-[400px]",
          "fixed right-0 top-0 lg:sticky lg:top-0 lg:shadow-none",
        )}
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand to-cerrados text-white">
              <Sparkles size={16} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold">Asistente IA · EEG</p>
              <p className="truncate text-[11px] text-muted">
                {iaCfg.apiKeyConfigurada
                  ? `${iaCfg.proveedor} · ${iaCfg.modelo}`
                  : "Motor neurofisiológico local (.env)"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {mensajes.length > 0 && (
              <button
                type="button"
                onClick={limpiar}
                title="Limpiar conversación"
                className="rounded-lg p-1.5 text-muted hover:bg-soft hover:text-fg"
              >
                <Trash2 size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={cerrar}
              title="Ocultar panel lateral"
              className="rounded-lg p-1.5 text-muted hover:bg-soft hover:text-fg"
            >
              <PanelRightClose size={17} />
            </button>
          </div>
        </div>

        {/* Gráfica activa en contexto */}
        {grafica && (
          <div className="flex items-center gap-2 border-b border-line bg-soft/70 px-4 py-2 text-xs">
            <BarChart2 size={14} className="shrink-0 text-brand" />
            <span className="truncate font-medium">
              Contexto: <b className="text-fg">{grafica.titulo}</b>
            </span>
          </div>
        )}

        {/* Historial de mensajes */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {mensajes.length === 0 && !cargando && (
            <div className="rounded-xl border border-dashed border-line bg-soft/40 p-4 text-xs text-muted">
              <p className="font-semibold text-fg">Interpreta cualquier gráfica con un clic</p>
              <p className="mt-1.5 leading-relaxed">
                Pulsa el botón <b className="text-brand">✨ Interpretar</b> en la esquina superior derecha de cualquier gráfica para recibir su lectura cuantitativa y explicación neurofisiológica, o escribe tu consulta abajo.
              </p>
            </div>
          )}

          {mensajes.map((m) =>
            m.rol === "user" ? (
              <div key={m.id} className="ml-8 rounded-2xl rounded-tr-sm bg-brand px-3.5 py-2.5 text-xs text-white shadow-sm">
                <p className="leading-relaxed">{m.contenido}</p>
                <p className="mt-1 text-right text-[10px] opacity-75">{m.hora}</p>
              </div>
            ) : (
              <div key={m.id} className="rounded-2xl rounded-tl-sm border border-line bg-soft/50 p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="mb-2 flex items-center justify-between gap-2 text-[10px] text-muted">
                  <span className="inline-flex items-center gap-1 font-semibold text-brand">
                    <Bot size={12} />
                    {m.origen === "ia" ? `LLM (${m.modelo ?? "IA"})` : "Análisis neurofisiológico"}
                  </span>
                  <span>{m.hora}</span>
                </div>
                <MarkdownMensaje texto={m.contenido} />
              </div>
            ),
          )}

          {cargando && (
            <div className="flex items-center gap-2 rounded-xl border border-line bg-soft/50 px-3.5 py-3 text-xs text-muted">
              <Loader2 size={14} className="animate-spin text-brand" />
              Analizando datos espectrales y fisiológicos…
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-500">{error}</p>
          )}
        </div>

        {/* Sugerencias rápidas + caja de texto */}
        <div className="border-t border-line bg-card p-3">
          <div className="mb-2 flex flex-wrap gap-1">
            {SUGERENCIAS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={cargando}
                onClick={() => void enviarPregunta(s)}
                className="rounded-full border border-line bg-soft px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={alEnviar} className="flex items-center gap-1.5">
            <input
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
              placeholder="Pregunta sobre la gráfica o EEG…"
              className="h-9 min-w-0 flex-1 rounded-xl border border-line bg-soft/60 px-3 text-xs text-fg outline-none placeholder:text-muted focus:border-brand focus:bg-card"
            />
            <button
              type="submit"
              disabled={!entrada.trim() || cargando}
              aria-label="Enviar pregunta"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
