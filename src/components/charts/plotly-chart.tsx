"use client";

/**
 * Gráfica Plotly con estética tipo Python / Matplotlib adaptable a celular y escritorio:
 *  - Barra de acciones dedicada ARRIBA del lienzo (nunca tapa leyendas, bandas δ–γ ni marcos).
 *  - Botón «✨ Interpretar» en todas las gráficas conectado al panel lateral empujable de IA.
 *  - Márgenes responsivos para pantallas móviles.
 */
import { Download, Home, Maximize, Move, Search, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Annotations, Config, Data, Layout, PlotlyHTMLElement, Shape } from "plotly.js";
import type { GraficaSnapshot, SerieResumenIa } from "@/lib/ai/chart-interpreter";
import { BANDAS } from "@/lib/eeg/bands";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import { useUiStore } from "@/lib/store/ui-store";
import { cn } from "@/lib/utils";

type PlotlyApi = typeof import("plotly.js");
let promesaPlotly: Promise<PlotlyApi> | null = null;

function cargarPlotly(): Promise<PlotlyApi> {
  promesaPlotly ??= import("plotly.js-cartesian-dist-min").then((m) => {
    const modulo = m as unknown as { default?: PlotlyApi };
    return (modulo.default ?? (m as unknown as PlotlyApi)) as PlotlyApi;
  });
  return promesaPlotly;
}

const grupos = new Map<string, Set<PlotlyHTMLElement>>();
let sincronizando = false;

export interface PlotlyChartProps {
  data: Data[];
  layout?: Partial<Layout>;
  altura?: number;
  className?: string;
  sincGrupo?: string;
  nombreArchivo?: string;
  revision?: string | number;
  herramientas?: boolean;
  bandas?: { fmax: number } | false;
  regiones?: { x0: number; x1: number; color: string }[];
  iaTitulo?: string;
  iaSubtitulo?: string;
  interpretable?: boolean;
}

const CONFIG: Partial<Config> = {
  displayModeBar: false,
  responsive: true,
  displaylogo: false,
  scrollZoom: false,
  doubleClick: "reset+autosize",
};

export function capasBandas(fmax: number, escalaLog = false): { shapes: Partial<Shape>[]; annotations: Partial<Annotations>[] } {
  const shapes: Partial<Shape>[] = [];
  const annotations: Partial<Annotations>[] = [];
  for (const b of BANDAS) {
    if (b.min >= fmax) continue;
    const x1 = Math.min(b.max, fmax);
    shapes.push({
      type: "rect",
      xref: "x",
      yref: "paper",
      x0: b.min,
      x1,
      y0: 0,
      y1: 1,
      fillcolor: b.relleno,
      line: { width: 0 },
      layer: "below",
    });
    annotations.push({
      x: escalaLog ? Math.log10((b.min + x1) / 2) : (b.min + x1) / 2,
      xref: "x",
      yref: "paper",
      y: 1.01,
      yanchor: "bottom",
      text: `<b>${b.simbolo}</b>`,
      showarrow: false,
      font: { size: 12.5, color: b.color },
    });
  }
  return { shapes, annotations };
}

function textoTituloEje(t: unknown): string {
  if (!t) return "";
  if (typeof t === "string") return t;
  if (typeof t === "object" && t !== null && "text" in t && typeof (t as { text?: unknown }).text === "string") {
    return (t as { text: string }).text;
  }
  return "";
}

function humanizarNombre(slug: string): string {
  const limpio = slug.replace(/[-_]+/g, " ").trim();
  if (!limpio) return "Gráfica EEG";
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

/** Extrae métricas cuantitativas reales de las trazas Plotly para alimentar el Asistente IA. */
function extraerSnapshot(p: PlotlyChartProps): GraficaSnapshot {
  const ejeX = textoTituloEje(p.layout?.xaxis?.title);
  const ejeY = textoTituloEje(p.layout?.yaxis?.title);
  const escalaLog = p.layout?.yaxis?.type === "log";
  const series: SerieResumenIa[] = [];

  for (const traza of p.data) {
    const rec = traza as unknown as Record<string, unknown>;
    const tipo = typeof rec.type === "string" ? rec.type : "scatter";
    const nombre = typeof rec.name === "string" && rec.name.trim() ? rec.name : tipo;

    if (tipo === "heatmap" && Array.isArray(rec.z)) {
      let zMin = Infinity;
      let zMax = -Infinity;
      let cuenta = 0;
      for (const fila of rec.z as unknown[]) {
        if (!Array.isArray(fila)) continue;
        for (const v of fila) {
          if (typeof v === "number" && Number.isFinite(v)) {
            if (v < zMin) zMin = v;
            if (v > zMax) zMax = v;
            cuenta++;
          }
        }
      }
      if (cuenta > 0) {
        series.push({
          nombre: nombre === "heatmap" ? "Mapa de potencia" : nombre,
          tipo: "heatmap",
          puntos: cuenta,
          yMin: zMin,
          yMax: zMax,
          picoY: zMax,
        });
      }
      continue;
    }

    if (rec.showlegend === false && (nombre === "Electrodos" || nombre.includes("Occipitales"))) {
      continue;
    }

    const xs = Array.isArray(rec.x) ? (rec.x as unknown[]) : [];
    const ys = Array.isArray(rec.y) ? (rec.y as unknown[]) : [];
    if (ys.length === 0) continue;

    let yMin = Infinity;
    let yMax = -Infinity;
    let xMin = Infinity;
    let xMax = -Infinity;
    let suma = 0;
    let suma2 = 0;
    let cuenta = 0;
    let picoX: number | null = null;
    let picoEtiqueta: string | null = null;

    for (let i = 0; i < ys.length; i++) {
      const y = ys[i];
      if (typeof y !== "number" || !Number.isFinite(y)) continue;
      const x = xs[i];
      if (typeof x === "number" && Number.isFinite(x)) {
        if (x < xMin) xMin = x;
        if (x > xMax) xMax = x;
      }
      if (y < yMin) yMin = y;
      if (y > yMax) {
        yMax = y;
        if (typeof x === "number" && Number.isFinite(x)) picoX = x;
        else if (typeof x === "string") picoEtiqueta = x;
      }
      suma += y;
      suma2 += y * y;
      cuenta++;
    }
    if (cuenta === 0) continue;

    series.push({
      nombre,
      tipo,
      puntos: cuenta,
      xMin: Number.isFinite(xMin) ? xMin : null,
      xMax: Number.isFinite(xMax) ? xMax : null,
      yMin,
      yMax,
      media: suma / cuenta,
      rms: Math.sqrt(suma2 / cuenta),
      picoX,
      picoY: yMax,
      detalle: picoEtiqueta ? `máximo en «${picoEtiqueta}»` : undefined,
    });
  }

  const titulo =
    p.iaTitulo ||
    (p.nombreArchivo && p.nombreArchivo !== "grafica-berger-lab"
      ? humanizarNombre(p.nombreArchivo)
      : ejeY && ejeX
        ? `${ejeY} vs. ${ejeX}`
        : "Gráfica científica EEG");

  return {
    id: p.nombreArchivo ?? "grafica",
    titulo,
    subtitulo: p.iaSubtitulo,
    ejeX: ejeX || undefined,
    ejeY: ejeY || undefined,
    escalaLog,
    tieneBandas: Boolean(p.bandas),
    series,
  };
}

function construirLayout(
  p: PlotlyChartProps,
  oscuro: boolean,
  proyector: boolean,
  movil: boolean,
): Partial<Layout> {
  const texto = oscuro ? "#CBD5E1" : "#334155";
  const rejilla = oscuro ? "rgba(148,163,184,0.16)" : "rgba(100,116,139,0.18)";
  const marco = oscuro ? "#475569" : "#94A3B8";
  const fuente = proyector ? 14 : movil ? 10.5 : 12;
  const capas = p.bandas ? capasBandas(p.bandas.fmax) : { shapes: [], annotations: [] };
  const regiones: Partial<Shape>[] = (p.regiones ?? []).map((r) => ({
    type: "rect",
    xref: "x",
    yref: "paper",
    x0: r.x0,
    x1: r.x1,
    y0: 0,
    y1: 1,
    fillcolor: r.color,
    line: { width: 0 },
    layer: "below",
  }));
  const ejeBase = {
    gridcolor: rejilla,
    zerolinecolor: rejilla,
    linecolor: marco,
    showline: true,
    mirror: "ticks" as const,
    ticks: "outside" as const,
    tickcolor: marco,
    automargin: true,
  };

  const lay = p.layout ?? {};
  const trazasConLeyenda = p.data.filter(
    (t) => (t as { showlegend?: boolean }).showlegend !== false && (t as { type?: string }).type !== "heatmap",
  ).length;
  const mostrarLeyenda = lay.showlegend !== undefined ? lay.showlegend : trazasConLeyenda > 1;

  const margenTopCalculado = p.bandas ? (mostrarLeyenda ? 52 : 28) : mostrarLeyenda ? 32 : 10;
  const yLeyenda = p.bandas ? 1.15 : 1.04;
  const margenL = movil ? 46 : 56;
  const margenR = movil ? 10 : 16;

  // Aplicar estilo base también a ejes secundarios (yaxis2, yaxis3, ...) si existen
  const ejesSecundarios: Record<string, unknown> = {};
  for (const clave of Object.keys(lay)) {
    if (/^yaxis[2-9]\d*$/.test(clave)) {
      ejesSecundarios[clave] = {
        ...ejeBase,
        ...((lay as Record<string, Record<string, unknown>>)[clave] ?? {}),
      };
    }
  }

  return {
    autosize: true,
    height: movil ? Math.max(220, Math.round((p.altura ?? 300) * 0.9)) : (p.altura ?? 300),
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: { family: "Inter Variable, Inter, system-ui, sans-serif", size: fuente, color: texto },
    hovermode: "x unified",
    dragmode: "zoom",
    uirevision: String(p.revision ?? "fijo"),
    showlegend: mostrarLeyenda,
    legend: {
      orientation: "h",
      x: 0,
      xanchor: "left",
      y: yLeyenda,
      yanchor: "bottom",
      font: { size: Math.max(10, fuente - 1) },
      bgcolor: "rgba(0,0,0,0)",
    },
    hoverlabel: {
      bgcolor: oscuro ? "#111827" : "#FFFFFF",
      bordercolor: marco,
      font: {
        family: "JetBrains Mono Variable, JetBrains Mono, monospace",
        size: Math.max(10, fuente - 1),
        color: oscuro ? "#E5E7EB" : "#0F172A",
      },
      namelength: -1,
    },
    ...lay,
    ...ejesSecundarios,
    margin: {
      l: lay.margin?.l ?? margenL,
      r: lay.margin?.r ?? margenR,
      t: lay.margin?.t !== undefined ? Math.max(lay.margin.t, p.bandas ? 28 : lay.margin.t) : margenTopCalculado,
      b: lay.margin?.b ?? (movil ? 40 : 44),
    },
    xaxis: {
      ...ejeBase,
      showspikes: true,
      spikemode: "across",
      spikesnap: "cursor",
      spikedash: "dot",
      spikethickness: 1,
      spikecolor: oscuro ? "#94A3B8" : "#475569",
      ...(lay.xaxis ?? {}),
    },
    yaxis: { ...ejeBase, ...(lay.yaxis ?? {}) },
    shapes: [...regiones, ...capas.shapes, ...((lay.shapes as Partial<Shape>[] | undefined) ?? [])],
    annotations: [...capas.annotations, ...((lay.annotations as Partial<Annotations>[] | undefined) ?? [])],
  };
}

export function PlotlyChart(props: PlotlyChartProps) {
  const {
    data,
    altura = 300,
    className,
    sincGrupo,
    nombreArchivo = "grafica-berger-lab",
    herramientas = true,
    interpretable = true,
  } = props;
  const ref = useRef<HTMLDivElement>(null);
  const plotlyRef = useRef<PlotlyApi | null>(null);
  const [listo, setListo] = useState(false);
  const [modo, setModo] = useState<"zoom" | "pan">("zoom");
  const [esMovil, setEsMovil] = useState(false);
  const { resolvedTheme } = useTheme();
  const proyector = useUiStore((s) => s.proyector);
  const interpretarGrafica = useAiChatStore((s) => s.interpretarGrafica);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const actualizar = () => setEsMovil(window.innerWidth < 640);
    actualizar();
    window.addEventListener("resize", actualizar);
    return () => window.removeEventListener("resize", actualizar);
  }, []);

  useEffect(() => {
    let cancelado = false;
    const el = ref.current;
    if (!el) return;
    void cargarPlotly().then(async (Plotly) => {
      if (cancelado || !ref.current) return;
      plotlyRef.current = Plotly;
      const layout = construirLayout(propsRef.current, resolvedTheme === "dark", proyector, esMovil);
      await Plotly.react(el, data, layout, CONFIG);
      if (cancelado) return;
      setListo(true);
    });
    return () => {
      cancelado = true;
    };
  }, [data, props.layout, props.altura, props.bandas, props.regiones, props.revision, resolvedTheme, proyector, esMovil]);

  useEffect(() => {
    const el = ref.current as PlotlyHTMLElement | null;
    if (!el || !listo) return;
    const Plotly = plotlyRef.current;
    if (!Plotly) return;
    if (sincGrupo) {
      if (!grupos.has(sincGrupo)) grupos.set(sincGrupo, new Set());
      grupos.get(sincGrupo)?.add(el);
    }
    const on = el.on.bind(el) as unknown as (n: string, cb: (e: Record<string, unknown>) => void) => void;
    on("plotly_relayout", (ev) => {
      if (!sincGrupo || sincronizando) return;
      const r0 = ev["xaxis.range[0]"];
      const r1 = ev["xaxis.range[1]"];
      const auto = ev["xaxis.autorange"];
      if (r0 === undefined && !auto) return;
      sincronizando = true;
      const otros = [...(grupos.get(sincGrupo) ?? [])].filter((o) => o !== el);
      void Promise.all(
        otros.map((o) =>
          Plotly.relayout(o, auto ? { "xaxis.autorange": true } : ({ "xaxis.range": [r0, r1] } as Partial<Layout>)),
        ),
      ).finally(() => {
        sincronizando = false;
      });
    });
    const ro = new ResizeObserver(() => {
      if (ref.current) Plotly.Plots.resize(ref.current);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      grupos.get(sincGrupo ?? "")?.delete(el);
      try {
        el.removeAllListeners?.("plotly_relayout");
      } catch {
        /* sin listeners */
      }
    };
  }, [listo, sincGrupo]);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el && plotlyRef.current) plotlyRef.current.purge(el);
    };
  }, []);

  const cambiarModo = useCallback(async (m: "zoom" | "pan") => {
    setModo(m);
    if (ref.current && plotlyRef.current) await plotlyRef.current.relayout(ref.current, { dragmode: m });
  }, []);

  const escalar = useCallback(async (factor: number) => {
    const el = ref.current as (PlotlyHTMLElement & { _fullLayout?: Record<string, { range?: number[] } | undefined> }) | null;
    const Plotly = plotlyRef.current;
    if (!el || !Plotly || !el._fullLayout) return;
    const cambios: Record<string, number[]> = {};
    for (const eje of Object.keys(el._fullLayout)) {
      if (eje === "xaxis" || /^yaxis\d*$/.test(eje)) {
        const r = el._fullLayout[eje]?.range;
        if (r && typeof r[0] === "number" && typeof r[1] === "number") {
          const c = (r[0] + r[1]) / 2;
          const h = ((r[1] - r[0]) / 2) * factor;
          cambios[`${eje}.range`] = [c - h, c + h];
        }
      }
    }
    await Plotly.relayout(el, cambios as Partial<Layout>);
  }, []);

  const autoescalar = useCallback(async () => {
    const el = ref.current as (PlotlyHTMLElement & { _fullLayout?: Record<string, unknown> }) | null;
    if (!el || !plotlyRef.current) return;
    const cambios: Record<string, boolean> = { "xaxis.autorange": true, "yaxis.autorange": true };
    if (el._fullLayout) {
      for (const k of Object.keys(el._fullLayout)) {
        if (/^yaxis[2-9]\d*$/.test(k)) cambios[`${k}.autorange`] = true;
      }
    }
    await plotlyRef.current.relayout(el, cambios as Partial<Layout>);
  }, []);

  const casa = useCallback(async () => {
    const Plotly = plotlyRef.current;
    const el = ref.current as (PlotlyHTMLElement & { _fullLayout?: Record<string, unknown> }) | null;
    if (!el || !Plotly) return;
    const lay = propsRef.current.layout;
    const cambios: Record<string, unknown> = {};
    const rx = lay?.xaxis?.range;
    const ry = lay?.yaxis?.range;
    if (rx) cambios["xaxis.range"] = rx;
    else cambios["xaxis.autorange"] = true;
    if (ry) cambios["yaxis.range"] = ry;
    else cambios["yaxis.autorange"] = true;
    if (el._fullLayout) {
      for (const k of Object.keys(el._fullLayout)) {
        if (/^yaxis[2-9]\d*$/.test(k)) cambios[`${k}.autorange`] = true;
      }
    }
    await Plotly.relayout(el, cambios as Partial<Layout>);
  }, []);

  const descargar = useCallback(async () => {
    if (ref.current && plotlyRef.current) {
      await plotlyRef.current.downloadImage(ref.current, {
        format: "png",
        filename: nombreArchivo,
        width: 1400,
        height: Math.round(altura * 1.5),
        scale: 2,
      });
    }
  }, [nombreArchivo, altura]);

  const alInterpretar = useCallback(() => {
    const snapshot = extraerSnapshot(propsRef.current);
    void interpretarGrafica(snapshot);
  }, [interpretarGrafica]);

  const botones: { id: string; titulo: string; icono: React.ReactNode; accion: () => void; activo?: boolean; ocultarMovil?: boolean }[] = [
    { id: "png", titulo: "Descargar PNG", icono: <Download size={13} />, accion: () => void descargar() },
    { id: "zoom", titulo: "Box Zoom (selección rectangular)", icono: <Search size={13} />, accion: () => void cambiarModo("zoom"), activo: modo === "zoom" },
    { id: "pan", titulo: "Pan (arrastrar)", icono: <Move size={13} />, accion: () => void cambiarModo("pan"), activo: modo === "pan" },
    { id: "mas", titulo: "Zoom +", icono: <ZoomIn size={13} />, accion: () => void escalar(0.6) },
    { id: "menos", titulo: "Zoom −", icono: <ZoomOut size={13} />, accion: () => void escalar(1 / 0.6) },
    { id: "auto", titulo: "Autoescalar", icono: <Maximize size={13} />, accion: () => void autoescalar(), ocultarMovil: true },
    { id: "home", titulo: "Restaurar vista (Home)", icono: <Home size={13} />, accion: () => void casa() },
  ];

  const altoEfectivo = esMovil ? Math.max(220, Math.round(altura * 0.9)) : altura;

  return (
    <div className={cn("w-full min-w-0", className)}>
      {(herramientas || interpretable) && (
        <div className="mb-1 flex flex-wrap items-center justify-end gap-1">
          <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-line bg-soft/70 px-1 py-0.5">
            {interpretable && (
              <button
                type="button"
                onClick={alInterpretar}
                title="Interpretar esta gráfica con IA en el panel lateral"
                className="inline-flex h-6 items-center gap-1 rounded-md bg-brand/15 px-2 text-[11px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
              >
                <Sparkles size={11} />
                <span>Interpretar</span>
              </button>
            )}
            {herramientas &&
              botones.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  title={b.titulo}
                  aria-label={b.titulo}
                  onClick={b.accion}
                  className={cn(
                    "grid h-6 w-6 place-items-center rounded text-muted hover:bg-card hover:text-fg",
                    b.activo && "bg-brand/15 text-brand",
                    b.ocultarMovil && "hidden sm:grid",
                  )}
                >
                  {b.icono}
                </button>
              ))}
          </div>
        </div>
      )}
      <div className="relative w-full min-w-0">
        <div ref={ref} style={{ height: altoEfectivo }} className="w-full" />
        {!listo && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-muted">
            Cargando gráfica…
          </div>
        )}
      </div>
    </div>
  );
}
