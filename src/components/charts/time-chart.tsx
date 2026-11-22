"use client";

import { useMemo } from "react";
import type { Data, Layout } from "plotly.js";
import { PlotlyChart } from "./plotly-chart";

export interface SerieTiempo {
  nombre: string;
  color: string;
  x: ArrayLike<number>;
  y: ArrayLike<number>;
  ancho?: number;
  dash?: "solid" | "dot" | "dash";
}

/** Dominio del tiempo: µV vs t con crosshair, zoom sincronizable y botón ✨ Interpretar. */
export function GraficaTiempo({
  series,
  altura = 260,
  sincGrupo,
  yTitulo = "Amplitud (µV)",
  xTitulo = "Tiempo (s)",
  regiones,
  nombreArchivo = "senal-temporal",
  revision,
  layoutExtra,
  iaTitulo,
  iaSubtitulo,
}: {
  series: SerieTiempo[];
  altura?: number;
  sincGrupo?: string;
  yTitulo?: string;
  xTitulo?: string;
  regiones?: { x0: number; x1: number; color: string }[];
  nombreArchivo?: string;
  revision?: string | number;
  layoutExtra?: Partial<Layout>;
  iaTitulo?: string;
  iaSubtitulo?: string;
}) {
  const data = useMemo<Data[]>(
    () =>
      series.map((s) => ({
        type: "scatter",
        mode: "lines",
        x: Array.from(s.x),
        y: Array.from(s.y),
        name: s.nombre,
        line: { color: s.color, width: s.ancho ?? 1.3, dash: s.dash ?? "solid" },
        hovertemplate: `%{y:.2f} µV<extra>${s.nombre}</extra>`,
      })),
    [series],
  );
  const rangoX = useMemo<[number, number] | undefined>(() => {
    const xs = series.flatMap((s) => Array.from(s.x)).filter((v) => Number.isFinite(v));
    if (!xs.length) return undefined;
    return [Math.min(...xs), Math.max(...xs)];
  }, [series]);
  const layout = useMemo<Partial<Layout>>(
    () => ({
      xaxis: {
        title: { text: xTitulo },
        hoverformat: ".3f",
        ...(rangoX ? { range: rangoX, autorange: false } : {}),
        ...(layoutExtra?.xaxis ?? {}),
      },
      yaxis: { title: { text: yTitulo }, zeroline: true, ...(layoutExtra?.yaxis ?? {}) },
      ...layoutExtra,
    }),
    [xTitulo, yTitulo, layoutExtra, rangoX],
  );
  return (
    <PlotlyChart
      data={data}
      layout={layout}
      altura={altura}
      sincGrupo={sincGrupo}
      regiones={regiones}
      nombreArchivo={nombreArchivo}
      revision={revision}
      iaTitulo={iaTitulo}
      iaSubtitulo={iaSubtitulo}
    />
  );
}
