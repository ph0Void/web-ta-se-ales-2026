"use client";

import { useMemo } from "react";
import type { Annotations, Data, Layout } from "plotly.js";
import { PlotlyChart } from "./plotly-chart";

export interface SerieEspectro {
  nombre: string;
  color: string;
  f: ArrayLike<number>;
  y: ArrayLike<number>;
  dash?: "solid" | "dot" | "dash";
  ancho?: number;
}

export interface MarcaPico {
  f: number;
  y: number;
  etiqueta: string;
  color: string;
}

/**
 * Espectro unilateral FFT (µV) o PSD de Welch (µV²/Hz), escala lineal o logarítmica,
 * con bandas δ–γ sombreadas, marcador del pico alfa y botón ✨ Interpretar.
 */
export function GraficaEspectro({
  series,
  tipo = "psd",
  logY = true,
  fmax = 45,
  picos = [],
  aperiodico,
  altura = 300,
  nombreArchivo = "espectro",
  revision,
  sincGrupo,
  iaTitulo,
  iaSubtitulo,
}: {
  series: SerieEspectro[];
  tipo?: "psd" | "fft";
  logY?: boolean;
  fmax?: number;
  picos?: MarcaPico[];
  aperiodico?: { f: ArrayLike<number>; y: ArrayLike<number>; nombre: string };
  altura?: number;
  nombreArchivo?: string;
  revision?: string | number;
  sincGrupo?: string;
  iaTitulo?: string;
  iaSubtitulo?: string;
}) {
  const unidad = tipo === "psd" ? "µV²/Hz" : "µV";
  const data = useMemo<Data[]>(() => {
    const trazas: Data[] = series.map((s) => ({
      type: "scatter",
      mode: "lines",
      x: Array.from(s.f),
      y: Array.from(s.y),
      name: s.nombre,
      line: { color: s.color, width: s.ancho ?? 1.8, dash: s.dash ?? "solid" },
      hovertemplate: `%{y:.4g} ${unidad}<extra>${s.nombre}</extra>`,
    }));
    if (aperiodico) {
      trazas.push({
        type: "scatter",
        mode: "lines",
        x: Array.from(aperiodico.f),
        y: Array.from(aperiodico.y),
        name: aperiodico.nombre,
        line: { color: "#94A3B8", width: 1.4, dash: "dot" },
        hovertemplate: `%{y:.4g} ${unidad}<extra>${aperiodico.nombre}</extra>`,
      });
    }
    return trazas;
  }, [series, aperiodico, unidad]);

  const layout = useMemo<Partial<Layout>>(() => {
    const anotaciones: Partial<Annotations>[] = picos.map((p) => ({
      x: p.f,
      y: logY ? Math.log10(Math.max(p.y, 1e-12)) : p.y,
      xref: "x",
      yref: "y",
      text: p.etiqueta,
      showarrow: true,
      arrowhead: 2,
      arrowcolor: p.color,
      ax: 24,
      ay: -24,
      font: { size: 11, color: p.color, family: "JetBrains Mono Variable, monospace" },
      bgcolor: "rgba(255,255,255,0.0)",
    }));
    return {
      xaxis: { title: { text: "Frecuencia (Hz)" }, range: [0, fmax], hoverformat: ".2f" },
      yaxis: {
        title: { text: tipo === "psd" ? "PSD (µV²/Hz)" : "Amplitud (µV)" },
        type: logY ? "log" : "linear",
        exponentformat: "power",
      },
      annotations: anotaciones,
    };
  }, [fmax, logY, tipo, picos]);

  return (
    <PlotlyChart
      data={data}
      layout={layout}
      altura={altura}
      bandas={{ fmax }}
      nombreArchivo={nombreArchivo}
      revision={revision ?? `${tipo}-${logY}`}
      sincGrupo={sincGrupo}
      iaTitulo={iaTitulo ?? (tipo === "psd" ? "Espectro de potencia PSD (Welch)" : "Espectro unilateral FFT")}
      iaSubtitulo={iaSubtitulo}
    />
  );
}
