"use client";

/**
 * Diagrama interactivo de 8 nodos (7 etapas + Nodo 8 · Resultado) con @xyflow/react:
 *  - Hover sobre el recuadro: descripción flotante; clic: la fija hasta ✕ / Esc / clic fuera.
 *  - Líneas y handles son decorativos: no disparan popups ni propagan clics al lienzo.
 *  - ▶ Ejecutar inicia una simulación 1 → 8 con pausa: Continuar/Finalizar, Detener y Repetir.
 *  - Adaptable a celular: barra de progreso táctil de 8 etapas + lienzo ampliable.
 */
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  ArrowRight,
  Check,
  Expand,
  Play,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Boton } from "@/components/ui/button";
import { Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import type { EstadoNodo, NodoTelemetria } from "@/lib/eeg/types";
import { useDemoStore } from "@/lib/store/demo-store";
import {
  detenerAnimacionPipeline,
  iniciarSimulacionGuiada,
} from "@/lib/sync/demo-client";
import { cn } from "@/lib/utils";
import { NodoPreview } from "./nodo-preview";

type ModoPopup = "hover" | "fijado" | "simulacion";

type DatosNodo = {
  nodo: NodoTelemetria;
  seleccionado: boolean;
  /** Popup fijado por clic (permanece visible con la descripción completa). */
  fijado: boolean;
  /** Nodo con descripción fijada, para suprimir los popups de hover de los demás. */
  fijadoGlobal: number | null;
  /** Nodo actualmente bajo el cursor (para no mostrar dos popups a la vez). */
  hoverGlobal: number | null;
  miniatura: string | null;
  pieResultado: string | null;
  /** true solo en la vista ampliada (modal). */
  ampliado: boolean;
  /** Vista normal mientras el modal está abierto: no debe renderizar popups. */
  ocultarPopups: boolean;
  /** Paso iluminado por la simulación guiada (1..8). */
  pasoDestacado: number | null;
  simulacionActiva: boolean;
  onSeleccionar: (id: number) => void;
  onFijar: (id: number) => void;
  onDesfijar: () => void;
  onHover: (id: number | null) => void;
};
type NodoFlow = Node<DatosNodo, "etapa">;

const COLOR_ESTADO: Record<EstadoNodo, string> = {
  esperando: "#94A3B8",
  procesando: "#2563EB",
  listo: "#10B981",
  error: "#EF4444",
};

const TEORIA: Record<number, string> = {
  1: "MediaPipe Face Landmarker detecta 478 puntos faciales localmente. Con 6 puntos por ojo calcula EAR = (|p2−p6|+|p3−p5|)/(2|p1−p4|).",
  2: "El disparador anti-parpadeo exige estabilidad continua (≥ 450 ms en video) para ignorar parpadeos espontáneos breves.",
  3: "Extrae una ventana occipital de 2.0 s del registro R01 (ojos abiertos) o R02 (ojos cerrados) de PhysioNet con 1 s de guarda.",
  4: "Filtro Notch IIR (Q=30) a 50/60 Hz + Butterworth pasabanda de orden 4 en doble pasada adelante-atrás (filtfilt, fase cero).",
  5: "FastICA separa fuentes estadísticamente independientes y suprime artefactos oculares correlacionados con Fp1/Fp2 sin alterar alfa.",
  6: "Método de Welch (ventana Hann, 50 % solape) en O1, Oz, O2 + interpolación espacial IDW sobre los 64 electrodos craneales.",
  7: "Compara razón α/β frente al umbral poblacional y cuantifica el incremento Δα % y similitud respecto a historico_berger.csv.",
  8: "Fusión multimodal visión + EEG: confirma bloqueo alfa (ERD, cian) con ojos abiertos o reactividad alfa (ERS, ámbar) con ojos cerrados.",
};

function PopupNodo({
  nodo,
  miniatura,
  rect,
  modo,
  paso,
  onCerrar,
}: {
  nodo: NodoTelemetria;
  miniatura: string | null;
  rect: DOMRect;
  modo: ModoPopup;
  paso: number | null;
  onCerrar: () => void;
}) {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const interactivo = modo !== "hover";
  const ancho = Math.min(interactivo ? 340 : 318, vw - 24);
  const altoEst = interactivo ? 300 : 240;
  // El popup de hover es solo informativo: no tapa el hover del Nodo 2, que se abre a la derecha.
  const clases = cn(
    "fixed z-[200] rounded-xl border bg-card/98 p-3 shadow-2xl backdrop-blur",
    interactivo
      ? "pointer-events-auto border-brand ring-1 ring-brand/30"
      : "pointer-events-none border-line",
  );
  const contenido = (
    <ContenidoPopup
      nodo={nodo}
      miniatura={miniatura}
      modo={modo}
      paso={paso}
      onCerrar={onCerrar}
    />
  );

  // Para Nodo 1 (esquina superior izquierda), abrir a la derecha si hay espacio para NO tapar Nodo 8 debajo
  if (nodo.id === 1 && rect.right + ancho + 20 < vw) {
    const topLat = Math.min(Math.max(12, rect.top), vh - altoEst - 16);
    return createPortal(
      <div
        className={clases}
        style={{ width: ancho, left: rect.right + 12, top: topLat }}
        role="dialog"
        aria-live="polite"
      >
        {contenido}
      </div>,
      document.body,
    );
  }

  const x = Math.min(
    Math.max(rect.left + rect.width / 2, ancho / 2 + 12),
    vw - ancho / 2 - 12,
  );
  const cabeAbajo = rect.bottom + altoEst + 20 < vh;
  const cabeArriba = rect.top - altoEst - 12 > 0;
  const arriba = !cabeAbajo && cabeArriba;
  const top = arriba
    ? Math.max(12, rect.top - 10)
    : Math.min(vh - altoEst - 16, rect.bottom + 10);

  return createPortal(
    <div
      className={clases}
      style={{
        width: ancho,
        left: x,
        top,
        transform: arriba ? "translate(-50%, -100%)" : "translate(-50%, 0)",
      }}
      role="dialog"
      aria-live="polite"
    >
      {contenido}
    </div>,
    document.body,
  );
}

function ContenidoPopup({
  nodo,
  miniatura,
  modo,
  paso,
  onCerrar,
}: {
  nodo: NodoTelemetria;
  miniatura: string | null;
  modo: ModoPopup;
  paso: number | null;
  onCerrar: () => void;
}) {
  const expandido = modo !== "hover";
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs font-bold">
          Nodo {nodo.id} · {nodo.titulo}
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          {modo === "simulacion" && (
            <span className="num rounded bg-brand/15 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
              Simulación · paso {paso ?? 1}/8
            </span>
          )}
          <span
            className="num rounded px-1.5 py-0.5 text-[10px] font-semibold text-white"
            style={{ background: COLOR_ESTADO[nodo.estado] }}
          >
            {nodo.estado}
            {nodo.tiempoMs !== null ? ` · ${nodo.tiempoMs.toFixed(1)} ms` : ""}
          </span>
          {modo === "fijado" && (
            <button
              type="button"
              onClick={onCerrar}
              title="Cerrar descripción fijada"
              aria-label="Cerrar descripción fijada"
              className="grid h-5 w-5 place-items-center rounded text-muted hover:bg-soft hover:text-fg"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      <NodoPreview nodo={nodo} miniatura={miniatura} />
      <div className="mt-2 space-y-1 border-t border-line pt-1.5 text-[11px] leading-relaxed text-muted">
        <p className={expandido ? "text-fg/90" : "line-clamp-3 text-fg/90"}>
          <b className="text-fg">Cómo funciona: </b>
          {TEORIA[nodo.id]}
        </p>
        <p className={expandido ? "" : "line-clamp-1"}>
          <b className="text-fg">Salida: </b>
          {nodo.resumenSalida !== "—" ? nodo.resumenSalida : "aún sin datos"}
        </p>
        {modo === "fijado" && (
          <p className="pt-0.5 text-[10px] font-medium text-brand">
            📌 Descripción fijada · pulsa ✕ o haz clic fuera para cerrarla
          </p>
        )}
        {modo === "simulacion" && (
          <p className="pt-0.5 text-[10px] font-medium text-brand">
            Simulación en curso · usa «Continuar» o «Detener» en la cabecera
          </p>
        )}
      </div>
    </>
  );
}

const handlePunto = {
  width: 7,
  height: 7,
  background: "#64748B",
  border: "1.5px solid var(--card)",
  pointerEvents: "none",
} as const;

const EtapaNode = memo(function EtapaNode({ data }: NodeProps<NodoFlow>) {
  const {
    nodo,
    seleccionado,
    fijado,
    fijadoGlobal,
    hoverGlobal,
    miniatura,
    pieResultado,
    ocultarPopups,
    pasoDestacado,
    simulacionActiva,
    onSeleccionar,
    onFijar,
    onDesfijar,
    onHover,
  } = data;
  const ref = useRef<HTMLDivElement>(null);
  const cierreHover = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverGlobalRef = useRef(hoverGlobal);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [hoverLocal, setHoverLocal] = useState(false);
  const destacado = simulacionActiva && pasoDestacado === nodo.id;
  const otroFijado = fijadoGlobal !== null && fijadoGlobal !== nodo.id;
  const mostrarHover =
    !simulacionActiva &&
    !otroFijado &&
    (fijado || (hoverLocal && hoverGlobal === nodo.id));
  const modoPopup: ModoPopup = destacado
    ? "simulacion"
    : fijado
      ? "fijado"
      : "hover";
  const mostrarPopup =
    !ocultarPopups && rect !== null && (destacado || mostrarHover);
  const enProceso = nodo.estado === "procesando";
  const color = COLOR_ESTADO[nodo.estado];
  const pr = nodo.previewData;
  const esRes = nodo.id === 8;
  const cerrados = pr.tipo === "resultado" && pr.estado === "cerrados";
  const colorRes =
    pr.tipo === "resultado" ? (cerrados ? "#F59E0B" : "#06B6D4") : color;

  useEffect(() => {
    if (!destacado) return;
    const actualizar = () =>
      setRect(ref.current?.getBoundingClientRect() ?? null);
    actualizar();
    window.addEventListener("scroll", actualizar, true);
    window.addEventListener("resize", actualizar);
    return () => {
      window.removeEventListener("scroll", actualizar, true);
      window.removeEventListener("resize", actualizar);
    };
  }, [destacado]);

  useEffect(() => {
    hoverGlobalRef.current = hoverGlobal;
  }, [hoverGlobal]);

  useEffect(
    () => () => {
      if (cierreHover.current) clearTimeout(cierreHover.current);
    },
    [],
  );

  const fijar = () => {
    if (cierreHover.current) {
      clearTimeout(cierreHover.current);
      cierreHover.current = null;
    }
    setRect(ref.current?.getBoundingClientRect() ?? null);
    onSeleccionar(nodo.id);
    onFijar(nodo.id);
  };

  return (
    <>
      <div
        ref={ref}
        onMouseEnter={() => {
          if (cierreHover.current) {
            clearTimeout(cierreHover.current);
            cierreHover.current = null;
          }
          setHoverLocal(true);
          setRect(ref.current?.getBoundingClientRect() ?? null);
          onHover(nodo.id);
        }}
        onMouseLeave={() => {
          if (cierreHover.current) clearTimeout(cierreHover.current);
          cierreHover.current = setTimeout(() => {
            setHoverLocal(false);
            if (!fijado) setRect(null);
            // No apagar el hover global si el cursor ya entró en otro nodo.
            if (hoverGlobalRef.current === nodo.id) onHover(null);
            cierreHover.current = null;
          }, 160);
        }}
        onClick={(e) => {
          e.stopPropagation();
          fijar();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          e.stopPropagation();
          fijar();
        }}
        className={cn(
          "cursor-pointer rounded-xl bg-card p-3 text-fg transition-all duration-150 hover:shadow-lg",
          esRes
            ? "w-[274px] border-[2.5px] shadow-md"
            : "w-[242px] border-[1.8px] shadow-sm",
          enProceso && "scale-[1.03] shadow-lg ring-4 ring-blue-500/25",
          seleccionado &&
            !enProceso &&
            "ring-2 ring-brand ring-offset-2 ring-offset-bg",
          fijado && "ring-2 ring-brand/60",
        )}
        style={{
          borderColor: esRes
            ? colorRes
            : enProceso
              ? "#2563EB"
              : nodo.estado === "listo"
                ? "#10B981"
                : "var(--line)",
        }}
        role="button"
        tabIndex={0}
        aria-label={`Nodo ${nodo.id}: ${nodo.titulo}`}
      >
        <Handle
          id="tl"
          type="target"
          position={Position.Left}
          style={handlePunto}
        />
        <Handle
          id="tr"
          type="target"
          position={Position.Right}
          style={handlePunto}
        />
        <Handle
          id="tt"
          type="target"
          position={Position.Top}
          style={handlePunto}
        />
        <Handle
          id="sr"
          type="source"
          position={Position.Right}
          style={handlePunto}
        />
        <Handle
          id="sl"
          type="source"
          position={Position.Left}
          style={handlePunto}
        />
        <Handle
          id="sb"
          type="source"
          position={Position.Bottom}
          style={handlePunto}
        />

        {esRes ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="num text-[10px] font-bold uppercase tracking-wider text-muted">
                NODO 8 · RESULTADO
              </span>
              <span
                className="flex items-center gap-1 text-[10px] font-semibold"
                style={{ color }}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    enProceso && "animate-ping",
                  )}
                  style={{ background: color }}
                />
                {nodo.estado}
              </span>
            </div>

            {pr.tipo === "resultado" ? (
              <div className="mt-1.5">
                <p
                  className="text-xl font-extrabold leading-tight"
                  style={{ color: colorRes }}
                >
                  {pr.titulo}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                  {[
                    ["α µV²", `${pr.alfa.toFixed(0)}`],
                    ["α/β", pr.razon.toFixed(2)],
                    [
                      "Δα %",
                      `${pr.deltaAlfaPct >= 0 ? "+" : ""}${pr.deltaAlfaPct.toFixed(0)}`,
                    ],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md bg-soft px-1 py-1">
                      <p className="text-[9px] font-semibold text-muted">{k}</p>
                      <p className="num text-xs font-bold">{v}</p>
                    </div>
                  ))}
                </div>
                {pieResultado && (
                  <p className="num mt-2 truncate text-[10px] text-muted">
                    {pieResultado}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs font-medium text-muted">
                {enProceso
                  ? "Consolidando veredicto…"
                  : "Esperando captura ocular…"}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <span
                className={cn(
                  "num grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold",
                  enProceso
                    ? "bg-blue-600 text-white"
                    : nodo.estado === "listo"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-soft text-fg",
                )}
              >
                {nodo.id}
              </span>
              <p className="text-[12.5px] font-semibold leading-snug">
                {nodo.titulo}
              </p>
            </div>

            <p className="mt-1.5 line-clamp-1 text-[10.5px] text-muted">
              {enProceso
                ? "Procesando señal en esta etapa…"
                : nodo.resumenSalida !== "—"
                  ? nodo.resumenSalida
                  : "Listo para recibir señal"}
            </p>

            <div className="mt-1.5 flex items-center justify-between border-t border-line/60 pt-1.5 text-[10px]">
              <span
                className="flex items-center gap-1.5 font-semibold"
                style={{ color }}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    enProceso && "animate-ping",
                  )}
                  style={{ background: color }}
                />
                {nodo.estado}
              </span>
              <span className="num text-muted">
                {nodo.tiempoMs !== null
                  ? `${nodo.tiempoMs.toFixed(1)} ms`
                  : "— ms"}
              </span>
            </div>
          </>
        )}
      </div>
      {mostrarPopup && rect && (
        <PopupNodo
          nodo={nodo}
          miniatura={miniatura}
          rect={rect}
          modo={modoPopup}
          paso={pasoDestacado}
          onCerrar={onDesfijar}
        />
      )}
    </>
  );
});

const tiposNodo = { etapa: EtapaNode };
const POSICIONES: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 298, y: 0 },
  3: { x: 596, y: 0 },
  4: { x: 894, y: 0 },
  5: { x: 894, y: 215 },
  6: { x: 596, y: 215 },
  7: { x: 298, y: 215 },
  8: { x: -22, y: 195 },
};

function Flujo({
  ampliado,
  esModal,
  nodos,
  miniatura,
  pieResultado,
  seleccion,
  fijado,
  hover,
  pasoDestacado,
  simulacionActiva,
  onSeleccionar,
  onFijar,
  onDesfijar,
  onHover,
}: {
  ampliado: boolean;
  esModal: boolean;
  nodos: NodoTelemetria[];
  miniatura: string | null;
  pieResultado: string | null;
  seleccion: number;
  fijado: number | null;
  hover: number | null;
  pasoDestacado: number | null;
  simulacionActiva: boolean;
  onSeleccionar: (id: number) => void;
  onFijar: (id: number) => void;
  onDesfijar: () => void;
  onHover: (id: number | null) => void;
}) {
  const nodosFlow = useMemo<NodoFlow[]>(
    () =>
      nodos.map((n) => ({
        id: String(n.id),
        type: "etapa",
        position: POSICIONES[n.id],
        data: {
          nodo: n,
          seleccionado: n.id === seleccion,
          fijado: fijado === n.id,
          fijadoGlobal: fijado,
          hoverGlobal: hover,
          miniatura,
          pieResultado,
          ampliado: esModal,
          ocultarPopups: ampliado && !esModal,
          pasoDestacado,
          simulacionActiva,
          onSeleccionar,
          onFijar,
          onDesfijar,
          onHover,
        },
        draggable: false,
      })),
    [
      nodos,
      miniatura,
      pieResultado,
      seleccion,
      fijado,
      hover,
      ampliado,
      esModal,
      pasoDestacado,
      simulacionActiva,
      onSeleccionar,
      onFijar,
      onDesfijar,
      onHover,
    ],
  );
  const aristas = useMemo<Edge[]>(
    () =>
      nodos.slice(0, 7).map((n, i) => {
        const sig = nodos[i + 1];
        const enTransito =
          sig.estado === "procesando" || n.estado === "procesando";
        const completado = n.estado === "listo" && sig.estado === "listo";
        const color = enTransito
          ? "#2563EB"
          : completado
            ? "#06B6D4"
            : "#94A3B8";
        return {
          id: `e${n.id}`,
          source: String(n.id),
          target: String(sig.id),
          sourceHandle: i < 3 ? "sr" : i === 3 ? "sb" : "sl",
          targetHandle: i < 3 ? "tl" : i === 3 ? "tt" : "tr",
          type: "smoothstep",
          animated: enTransito || completado,
          interactionWidth: 0,
          style: {
            stroke: color,
            strokeWidth: enTransito ? 3 : 2.1,
            strokeDasharray: completado && !enTransito ? "5 4" : undefined,
          },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        };
      }),
    [nodos],
  );
  return (
    <ReactFlow
      nodes={nodosFlow}
      edges={aristas}
      nodeTypes={tiposNodo}
      fitView
      fitViewOptions={{ padding: 0.09 }}
      minZoom={0.22}
      maxZoom={1.8}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      zoomOnScroll={ampliado}
      preventScrolling={ampliado}
      panOnDrag
      // React Flow v13 solo habilita pointer-events en los nodos si registra alguno de estos
      // handlers. Son no-op: el div interno gestiona hover/clic y así no se duplica el fijado.
      onNodeClick={() => {}}
      onNodeMouseEnter={() => {}}
      onNodeMouseLeave={() => {}}
      onPaneClick={onDesfijar}
      onEdgeClick={(e) => e.stopPropagation()}
      proOptions={{ hideAttribution: true }}
    >
      <Background gap={22} size={1} />
      {ampliado && <Controls showInteractive={false} position="bottom-left" />}
    </ReactFlow>
  );
}

function Inspector({ nodo }: { nodo: NodoTelemetria }) {
  return (
    <div className="grid gap-2.5 rounded-xl border border-line bg-soft/50 px-3.5 py-3 text-xs sm:px-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
      <div>
        <p className="font-bold text-fg">
          Nodo {nodo.id} · {nodo.titulo}
        </p>
        <p className="mt-0.5 leading-relaxed text-muted">{TEORIA[nodo.id]}</p>
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
          Entrada
        </p>
        <p className="mt-0.5 font-medium text-fg">{nodo.resumenEntrada}</p>
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
          Salida
        </p>
        <p className="mt-0.5 font-medium text-fg">{nodo.resumenSalida}</p>
      </div>
      <div className="sm:text-right">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
          Tiempo
        </p>
        <p className="num mt-0.5 font-bold text-fg">
          {nodo.tiempoMs !== null ? `${nodo.tiempoMs.toFixed(2)} ms` : "— ms"}
        </p>
      </div>
    </div>
  );
}

function Leyenda() {
  return (
    <div className="hidden flex-wrap items-center gap-3 sm:flex">
      {(Object.keys(COLOR_ESTADO) as EstadoNodo[]).map((e) => (
        <span
          key={e}
          className="flex items-center gap-1.5 text-[11px] text-muted"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: COLOR_ESTADO[e] }}
          />
          {e}
        </span>
      ))}
    </div>
  );
}

function ControlesDiagrama({
  etapaProceso,
  pasoDestacado,
  simulacionActiva,
  esModal,
  onAmpliar,
  onEjecutar,
  onAvanzar,
  onDetener,
  onRepetir,
}: {
  etapaProceso: number | null;
  pasoDestacado: number | null;
  simulacionActiva: boolean;
  esModal: boolean;
  onAmpliar: () => void;
  onEjecutar: () => void;
  onAvanzar: () => void;
  onDetener: () => void;
  onRepetir: () => void;
}) {
  const paso = simulacionActiva ? (pasoDestacado ?? 1) : etapaProceso;
  const ocupado = etapaProceso !== null || simulacionActiva;
  return (
    <>
      {etapaProceso !== null && (
        <Insignia
          color="brand"
          className={simulacionActiva ? undefined : "animate-pulse"}
        >
          {simulacionActiva
            ? `Paso ${paso}/8 · en pausa`
            : `Procesando etapa ${paso}/8…`}
        </Insignia>
      )}
      <Leyenda />
      {!esModal && (
        <Boton
          tamano="sm"
          onClick={onAmpliar}
          aria-label="Ampliar diagrama"
          title="Abre el diagrama en una vista ampliada"
        >
          <Expand size={13} />
          <span className="hidden sm:inline">Ampliar diagrama</span>
          <span className="sm:hidden">Ampliar</span>
        </Boton>
      )}
      <Boton
        tamano="sm"
        variante="primario"
        onClick={onEjecutar}
        disabled={ocupado}
        title="Inicia la simulación guiada del recorrido 1 → 8, con pausa en cada paso"
      >
        <Play size={13} /> Ejecutar
      </Boton>
      {simulacionActiva && (
        <>
          <Boton
            tamano="sm"
            variante="ok"
            onClick={onAvanzar}
            title={
              paso === 8
                ? "Completa la simulación y marca todas las etapas como listas"
                : "Avanza a la siguiente etapa"
            }
          >
            {paso === 8 ? <Check size={13} /> : <ArrowRight size={13} />}
            {paso === 8 ? "Finalizar" : "Continuar →"}
          </Boton>
          <Boton
            tamano="sm"
            variante="peligro"
            onClick={onDetener}
            title="Detiene la simulación y restaura el diagrama"
          >
            <Square size={13} /> Detener
          </Boton>
        </>
      )}
      <Boton
        tamano="sm"
        onClick={onRepetir}
        disabled={ocupado}
        title="Repite la simulación didáctica"
      >
        <RotateCcw size={13} /> Repetir
      </Boton>
    </>
  );
}

export function DiagramaPipeline() {
  const nodos = useDemoStore((s) => s.nodos);
  const etapaProceso = useDemoStore((s) => s.etapaProceso);
  const simulacionActiva = useDemoStore((s) => s.simulacionActiva);
  const pasoDestacado = useDemoStore((s) => s.pasoDestacado);
  const avanzarSimulacion = useDemoStore((s) => s.avanzarSimulacion);
  const detenerSimulacion = useDemoStore((s) => s.detenerSimulacion);
  const miniatura = useDemoStore((s) => s.miniatura);
  const t0 = useDemoStore((s) => s.t0Ventana);
  const t1 = useDemoStore((s) => s.t1Ventana);
  const seg = useDemoStore((s) => s.segmentoActual);
  const ms = useDemoStore((s) => s.tiempoProcesoMs);

  const [sel, setSel] = useState(8);
  const [ampliado, setAmpliado] = useState(false);
  /** Nodo con la descripción fijada (clic) y nodo bajo el cursor (hover). */
  const [fijado, setFijado] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const nodoSel = nodos.find((n) => n.id === sel) ?? nodos[7];

  const pieResultado = useMemo(() => {
    if (!seg) return null;
    return `Ventana ${t0.toFixed(1)}–${t1.toFixed(1)} s · ${seg}${ms !== null ? ` · ${Math.round(ms)} ms` : ""}`;
  }, [seg, t0, t1, ms]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (fijado !== null) setFijado(null);
      else if (ampliado) setAmpliado(false);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [ampliado, fijado]);

  const fijarNodo = (id: number) => {
    setSel(id);
    setFijado(id);
  };

  /** Cierra la descripción fijada (botón ✕, clic en el lienzo o tecla Esc). */
  const desfijar = () => setFijado(null);

  const ejecutarProceso = () => {
    desfijar();
    iniciarSimulacionGuiada();
  };

  const repetirProceso = () => {
    desfijar();
    iniciarSimulacionGuiada();
  };

  const detenerProceso = () => {
    desfijar();
    detenerSimulacion();
    detenerAnimacionPipeline();
  };

  const renderControles = (esModal: boolean) => (
    <ControlesDiagrama
      etapaProceso={etapaProceso}
      pasoDestacado={pasoDestacado}
      simulacionActiva={simulacionActiva}
      esModal={esModal}
      onAmpliar={() => setAmpliado(true)}
      onEjecutar={ejecutarProceso}
      onAvanzar={avanzarSimulacion}
      onDetener={detenerProceso}
      onRepetir={repetirProceso}
    />
  );

  return (
    <Tarjeta className="p-4 sm:p-5">
      <TituloTarjeta
        sub="Pasos del recorrido de la señal desde la etapa 1 hasta la etapa 8"
        derecha={
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {renderControles(false)}
          </div>
        }
      >
        Etapas de procesamiento
      </TituloTarjeta>

      {/* Barra táctil de progreso de las 8 etapas (siempre visible y óptima para celular) */}
      <div className="mb-3 flex items-center gap-1 overflow-x-auto pb-1">
        {nodos.map((n) => {
          const act = n.estado === "procesando";
          const ok = n.estado === "listo";
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => fijarNodo(n.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all",
                act
                  ? "border-blue-500 bg-blue-500/15 font-bold text-blue-600 dark:text-blue-400"
                  : ok
                    ? "border-emerald-500/40 bg-emerald-500/10 text-fg"
                    : "border-line bg-soft/50 text-muted",
                (sel === n.id || fijado === n.id) && "ring-1 ring-brand",
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: COLOR_ESTADO[n.estado] }}
              />
              <span className="num font-bold">{n.id}.</span>
              <span className="max-w-[110px] truncate">
                {n.id === 8 ? "Resultado" : n.titulo.split(" (")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="h-[290px] overflow-hidden rounded-xl border border-line bg-soft/25 sm:h-[405px]">
        <ReactFlowProvider>
          <Flujo
            ampliado={ampliado}
            esModal={false}
            nodos={nodos}
            miniatura={miniatura}
            pieResultado={pieResultado}
            seleccion={sel}
            fijado={fijado}
            hover={hover}
            pasoDestacado={pasoDestacado}
            simulacionActiva={simulacionActiva}
            onSeleccionar={setSel}
            onFijar={fijarNodo}
            onDesfijar={desfijar}
            onHover={setHover}
          />
        </ReactFlowProvider>
      </div>

      {etapaProceso !== null && (
        <div className="mt-2 flex items-start gap-2 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-xs">
          <span className="num shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {etapaProceso}/8
          </span>
          <span className="min-w-0">
            <b className="text-fg">{nodos[etapaProceso - 1]?.titulo}</b>
            <span className="ml-1 text-muted">{TEORIA[etapaProceso]}</span>
          </span>
        </div>
      )}

      <div className="mt-3">
        <Inspector nodo={nodoSel} />
      </div>

      {ampliado &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex flex-col bg-bg"
            role="dialog"
            aria-label="Vista ampliada del pipeline"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-card px-4 py-2.5 sm:px-5">
              <p className="text-sm font-semibold">
                Vista ampliada del pipeline
              </p>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                {renderControles(true)}
                <button
                  type="button"
                  onClick={() => setAmpliado(false)}
                  className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-fg hover:bg-soft"
                >
                  <X size={14} /> Cerrar (Esc)
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              <ReactFlowProvider>
                <Flujo
                  ampliado
                  esModal
                  nodos={nodos}
                  miniatura={miniatura}
                  pieResultado={pieResultado}
                  seleccion={sel}
                  fijado={fijado}
                  hover={hover}
                  pasoDestacado={pasoDestacado}
                  simulacionActiva={simulacionActiva}
                  onSeleccionar={setSel}
                  onFijar={fijarNodo}
                  onDesfijar={desfijar}
                  onHover={setHover}
                />
              </ReactFlowProvider>
            </div>
            <div className="max-h-[36vh] overflow-y-auto border-t border-line bg-card p-3">
              <Inspector nodo={nodoSel} />
            </div>
          </div>,
          document.body,
        )}
    </Tarjeta>
  );
}
