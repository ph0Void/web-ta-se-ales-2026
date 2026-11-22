"use client";

import { Bot, Loader2, Sparkles } from "lucide-react";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Boton } from "@/components/ui/button";
import { Insignia } from "@/components/ui/card";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import type { ContextoIa, RespuestaIa } from "@/types/api";

function lineaInline(t: string): ReactNode[] {
  const partes = t.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return partes.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <b key={i}>{p.slice(2, -2)}</b>;
    if (p.startsWith("_") && p.endsWith("_") && p.length > 2) return <i key={i}>{p.slice(1, -1)}</i>;
    return <span key={i}>{p}</span>;
  });
}

function Cuerpo({ texto }: { texto: string }) {
  const lineas = texto.split("\n").filter((l) => l.trim() !== "");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lineas.map((l, i) =>
        /^[-*•]\s+/.test(l) ? (
          <p key={i} className="flex gap-2 pl-1">
            <span className="text-brand">•</span>
            <span>{lineaInline(l.replace(/^[-*•]\s+/, ""))}</span>
          </p>
        ) : (
          <p key={i}>{lineaInline(l)}</p>
        ),
      )}
    </div>
  );
}

const ACENTOS = ["var(--cerrados)", "var(--abiertos)", "#8B5CF6"];

export function TarjetaInterpretacion({ texto }: { texto: string }) {
  const secciones = useMemo(() => {
    const trozos = texto.split(/^##\s+/m).filter((s) => s.trim());
    if (trozos.length <= 1 && !texto.trimStart().startsWith("##")) return [{ titulo: "Interpretación", cuerpo: texto }];
    return trozos.map((s) => {
      const [t, ...resto] = s.split("\n");
      return { titulo: t.trim(), cuerpo: resto.join("\n") };
    });
  }, [texto]);
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {secciones.map((s, i) => (
        <div
          key={s.titulo + i}
          className="rounded-xl border border-line bg-card p-4"
          style={{ borderTop: `3px solid ${ACENTOS[i % ACENTOS.length]}` }}
        >
          <p className="mb-2 text-sm font-bold">{s.titulo}</p>
          <Cuerpo texto={s.cuerpo} />
        </div>
      ))}
    </div>
  );
}

/**
 * Hook de interpretación integrado con el panel lateral empujable:
 * abre el chat lateral a la derecha y además guarda el texto para persistencia de sesión.
 */
export function useInterpretacion(
  contexto: ContextoIa | null,
  inicial?: string | null,
  onInterpretado?: (texto: string, origen: "ia" | "local") => void,
) {
  const interpretarEnPanel = useAiChatStore((s) => s.interpretarContextoEeg);
  const cargandoGlobal = useAiChatStore((s) => s.cargando);
  const [resp, setResp] = useState<RespuestaIa | null>(inicial ? { origen: "ia", texto: inicial } : null);
  const [error, setError] = useState<string | null>(null);

  const interpretar = useCallback(async () => {
    if (!contexto) return;
    setError(null);
    await interpretarEnPanel(contexto, undefined, (texto, origen) => {
      setResp({ origen, texto });
      onInterpretado?.(texto, origen);
    });
  }, [contexto, interpretarEnPanel, onInterpretado]);

  const limpiar = useCallback(() => {
    setResp(null);
    setError(null);
  }, []);

  return { cargando: cargandoGlobal, resp, error, interpretar, limpiar };
}

export function BotonIa({
  cargando,
  onClick,
  deshabilitado,
  etiqueta = "✨ Interpretar en panel IA",
}: {
  cargando: boolean;
  onClick: () => void;
  deshabilitado?: boolean;
  etiqueta?: string;
}) {
  return (
    <Boton variante="primario" onClick={onClick} disabled={cargando || deshabilitado}>
      {cargando ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
      {cargando ? "Interpretando…" : etiqueta}
    </Boton>
  );
}

export function ResultadoIa({ resp, error }: { resp: RespuestaIa | null; error: string | null }) {
  if (!resp && !error) return null;
  return (
    <div className="space-y-3">
      {resp && (
        <div className="flex flex-wrap items-center gap-2">
          <Insignia color={resp.origen === "ia" ? "ok" : "gris"}>
            <Bot size={12} /> {resp.origen === "ia" ? "Interpretación IA" : "Análisis neurofisiológico"}
          </Insignia>
        </div>
      )}
      {error && <p className="rounded-lg bg-red-500/10 p-2 text-xs text-red-500">{error}</p>}
      {resp && <TarjetaInterpretacion texto={resp.texto} />}
    </div>
  );
}

export function InterpretadorIA({
  contexto,
  textoGuardado,
  onInterpretado,
  etiqueta = "✨ Interpretar con IA",
  deshabilitado,
}: {
  contexto: ContextoIa | null;
  textoGuardado?: string | null;
  onInterpretado?: (texto: string, origen: "ia" | "local") => void;
  etiqueta?: string;
  deshabilitado?: boolean;
}) {
  const { cargando, resp, error, interpretar } = useInterpretacion(contexto, textoGuardado, onInterpretado);
  return (
    <div className="space-y-3">
      <BotonIa cargando={cargando} onClick={() => void interpretar()} deshabilitado={!contexto || deshabilitado} etiqueta={etiqueta} />
      <ResultadoIa resp={resp} error={error} />
    </div>
  );
}
