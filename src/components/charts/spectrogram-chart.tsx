"use client";

import { useMemo } from "react";
import type { Data, Layout, Shape } from "plotly.js";
import type { Espectrograma } from "@/lib/eeg/types";
import { PlotlyChart } from "./plotly-chart";

/** Espectrograma STFT (mapa de calor en dB) con colorbar, zoom 2D y botón ✨ Interpretar. */
export function GraficaEspectrograma({
  datos,
  altura = 320,
  colorscale = "Viridis",
  nombreArchivo = "espectrograma",
  zmin,
  zmax,
  xRange,
  sincGrupo,
  revision,
  iaTitulo,
  iaSubtitulo,
}: {
  datos: Espectrograma;
  altura?: number;
  colorscale?: string;
  nombreArchivo?: string;
  zmin?: number;
  zmax?: number;
  xRange?: [number, number];
  sincGrupo?: string;
  revision?: string | number;
  iaTitulo?: string;
  iaSubtitulo?: string;
}) {
  const plano = useMemo(() => {
    let mn = Infinity;
    let mx = -Infinity;
    for (const fila of datos.potenciaDb)
      for (const v of fila) {
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
    return { mn, mx };
  }, [datos]);

  const data = useMemo<Data[]>(
    () => [
      {
        type: "heatmap",
        name: "Potencia STFT (dB)",
        x: datos.tiempos,
        y: datos.frecuencias,
        z: datos.potenciaDb,
        colorscale,
        zmin: zmin ?? Math.max(plano.mn, plano.mx - 60),
        zmax: zmax ?? plano.mx,
        zsmooth: "best",
        colorbar: { title: { text: "dB (µV²/Hz)", side: "right" }, thickness: 14, len: 0.92 },
        hovertemplate: "t = %{x:.2f} s<br>f = %{y:.1f} Hz<br>%{z:.1f} dB<extra></extra>",
      } as Data,
    ],
    [datos, colorscale, zmin, zmax, plano],
  );
  const layout = useMemo<Partial<Layout>>(() => {
    const fmax = datos.frecuencias[datos.frecuencias.length - 1] ?? 60;
    const lineas: Partial<Shape>[] = [4, 8, 12, 30]
      .filter((f) => f < fmax)
      .map((f) => ({
        type: "line",
        xref: "paper",
        yref: "y",
        x0: 0,
        x1: 1,
        y0: f,
        y1: f,
        line: { color: "rgba(255,255,255,0.55)", width: 1, dash: "dot" },
      }));
    return {
      hovermode: "closest",
      xaxis: {
        title: { text: "Tiempo (s)" },
        hoverformat: ".2f",
        range: xRange ?? (datos.tiempos.length ? [datos.tiempos[0], datos.tiempos[datos.tiempos.length - 1]] : undefined),
        autorange: false,
      },
      yaxis: { title: { text: "Frecuencia (Hz)" }, range: [0, fmax] },
      shapes: lineas,
      margin: { l: 54, r: 14, t: 10, b: 44 },
    };
  }, [datos, xRange]);

  return (
    <PlotlyChart
      data={data}
      layout={layout}
      altura={altura}
      nombreArchivo={nombreArchivo}
      sincGrupo={sincGrupo}
      revision={revision ?? datos.nfft}
      iaTitulo={iaTitulo ?? "Espectrograma tiempo-frecuencia (STFT)"}
      iaSubtitulo={iaSubtitulo ?? `NFFT=${datos.nfft} · Δf=${datos.df.toFixed(2)} Hz · Δt=${datos.dt.toFixed(2)} s`}
    />
  );
}
