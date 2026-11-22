"use client";

import { useMemo } from "react";
import type { Data, Layout } from "plotly.js";
import { PlotlyChart } from "./plotly-chart";

export interface TiraEeg {
  nombre: string;
  etiquetaY?: string;
  color: string;
  y: ArrayLike<number>;
  ancho?: number;
}

/**
 * Trazado fisiológico EEG multicanal en tiras apiladas (estilo clínico / Imagen 1):
 *  - Cada tira tiene su propio eje Y (µV), línea cero nítida y marco con ticks exteriores.
 *  - El eje X de tiempo se ancla explícitamente a la ÚLTIMA tira inferior para que los
 *    números y el título «Tiempo (s)» nunca aparezcan en medio de las ondas intermedias.
 */
export function GraficaTirasEeg({
  tiempo,
  tiras,
  altura = 365,
  xTitulo = "Tiempo en el registro (s)",
  regiones,
  sincGrupo,
  nombreArchivo = "tiras-eeg",
  revision,
  iaTitulo,
  iaSubtitulo,
}: {
  tiempo: ArrayLike<number>;
  tiras: TiraEeg[];
  altura?: number;
  xTitulo?: string;
  regiones?: { x0: number; x1: number; color: string }[];
  sincGrupo?: string;
  nombreArchivo?: string;
  revision?: string | number;
  iaTitulo?: string;
  iaSubtitulo?: string;
}) {
  const n = Math.max(1, tiras.length);
  const xArr = useMemo(() => Array.from(tiempo), [tiempo]);

  const data = useMemo<Data[]>(
    () =>
      tiras.map((tira, idx) => ({
        type: "scatter",
        mode: "lines",
        name: tira.nombre,
        x: xArr,
        y: Array.from(tira.y),
        xaxis: "x",
        yaxis: idx === 0 ? "y" : `y${idx + 1}`,
        line: { color: tira.color, width: tira.ancho ?? 1.4 },
        hovertemplate: `%{y:.1f} µV<extra>${tira.nombre}</extra>`,
      })) as Data[],
    [tiras, xArr],
  );

  const layout = useMemo<Partial<Layout>>(() => {
    const gap = n === 1 ? 0 : Math.min(0.06, 0.14 / n);
    const banda = (1 - gap * (n - 1)) / n;
    const ultimoY = n === 1 ? "y" : (`y${n}` as Layout["xaxis"]["anchor"]);

    const ejesY: Record<string, unknown> = {};
    tiras.forEach((tira, idx) => {
      const clave = idx === 0 ? "yaxis" : `yaxis${idx + 1}`;
      const tope = 1 - idx * (banda + gap);
      const base = Math.max(0, tope - banda);
      ejesY[clave] = {
        domain: [Number(base.toFixed(4)), Number(tope.toFixed(4))],
        title: { text: tira.etiquetaY ?? `${tira.nombre} µV`, standoff: 6 },
        zeroline: true,
        zerolinewidth: 1.1,
        nticks: n >= 4 ? 3 : 5,
      };
    });

    return {
      showlegend: false,
      xaxis: {
        anchor: ultimoY,
        title: { text: xTitulo },
        hoverformat: ".2f",
        // Todo gráfico inicia en el primer dato (sin espacio vacío a la izquierda)
        range: xArr.length ? [xArr[0], xArr[xArr.length - 1]] : undefined,
        autorange: false,
      },
      ...ejesY,
      margin: { l: 58, r: 14, t: 8, b: 44 },
    } as Partial<Layout>;
  }, [n, tiras, xTitulo, xArr]);

  return (
    <PlotlyChart
      data={data}
      layout={layout}
      altura={altura}
      regiones={regiones}
      sincGrupo={sincGrupo}
      nombreArchivo={nombreArchivo}
      revision={revision}
      iaTitulo={iaTitulo}
      iaSubtitulo={iaSubtitulo}
    />
  );
}
