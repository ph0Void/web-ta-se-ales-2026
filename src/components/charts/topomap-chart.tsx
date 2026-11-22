"use client";

import { useTheme } from "next-themes";
import { useMemo } from "react";
import type { Annotations, Data, Layout, Shape } from "plotly.js";
import type { MallaTopo } from "@/lib/eeg/topomap";
import { PlotlyChart } from "./plotly-chart";

const ELECTRODOS_DESTACADOS = new Set(["O1", "Oz", "O2", "Fp1", "Fp2", "Cz", "Pz"]);

/** Escala térmica neurofisiológica: baja actividad oscura/rojiza → alta sincronización α en ámbar y amarillo brillante. */
const ESCALA_ALFA_TERMICA: [number, string][] = [
  [0.0, "#67001F"],
  [0.18, "#9E0142"],
  [0.36, "#D53E4F"],
  [0.55, "#F46D43"],
  [0.74, "#FDAE61"],
  [0.9, "#FEE08B"],
  [1.0, "#FEF9C3"],
];

/** Mapa topográfico 2D de potencia Alfa (IDW) amplio, centrado y con electrodos occipitales destacados. */
export function GraficaTopomapa({
  malla,
  altura = 340,
  colorscale,
  zmin,
  zmax,
  titulo = "α (µV²)",
  mostrarNombres = true,
  soloNombresClave = false,
  nombreArchivo = "topomapa-alfa",
  herramientas = true,
  iaTitulo,
  iaSubtitulo,
}: {
  malla: MallaTopo;
  altura?: number;
  colorscale?: string | [number, string][];
  zmin?: number;
  zmax?: number;
  titulo?: string;
  mostrarNombres?: boolean;
  soloNombresClave?: boolean;
  nombreArchivo?: string;
  herramientas?: boolean;
  iaTitulo?: string;
  iaSubtitulo?: string;
}) {
  const { resolvedTheme } = useTheme();
  const oscuro = resolvedTheme === "dark";

  const data = useMemo<Data[]>(() => {
    const occ = malla.puntos.filter((p) => p.nombre === "O1" || p.nombre === "Oz" || p.nombre === "O2");
    const resto = malla.puntos.filter((p) => p.nombre !== "O1" && p.nombre !== "Oz" && p.nombre !== "O2");

    return [
      {
        type: "heatmap",
        name: "Topomapa potencia α",
        x: malla.x,
        y: malla.y,
        z: malla.z,
        colorscale: colorscale ?? ESCALA_ALFA_TERMICA,
        zmin: zmin ?? malla.min,
        zmax: zmax ?? malla.max,
        zsmooth: "best",
        connectgaps: false,
        colorbar: {
          title: { text: titulo, side: "right" },
          thickness: 14,
          len: 0.84,
        },
        hovertemplate: "%{z:.2f} µV²<extra></extra>",
      } as Data,
      {
        type: "scatter",
        name: "Electrodos",
        mode: mostrarNombres ? "text+markers" : "markers",
        x: resto.map((p) => p.x),
        y: resto.map((p) => p.y),
        text: resto.map((p) => (soloNombresClave && !ELECTRODOS_DESTACADOS.has(p.nombre) ? "" : p.nombre)),
        textposition: "top center",
        textfont: { size: 9, color: "#FFFFFF" },
        marker: {
          size: 5.5,
          color: "#0F172A",
          line: { color: "#FFFFFF", width: 1.2 },
        },
        customdata: resto.map((p) => [p.nombre, p.valor]),
        hovertemplate: "<b>%{customdata[0]}</b>: %{customdata[1]:.2f} µV²<extra></extra>",
        showlegend: false,
      } as Data,
      ...(occ.length
        ? [
            {
              type: "scatter",
              name: "Occipitales (O1·Oz·O2)",
              mode: "text+markers",
              x: occ.map((p) => p.x),
              y: occ.map((p) => p.y),
              text: occ.map((p) => p.nombre),
              textposition: "bottom center",
              textfont: {
                size: 10.5,
                color: "#FFFFFF",
                family: "JetBrains Mono Variable, monospace",
              },
              marker: {
                size: 9.5,
                color: "#F59E0B",
                line: { color: "#0F172A", width: 2 },
              },
              customdata: occ.map((p) => p.valor),
              hovertemplate: "<b>%{text}</b> (occipital): %{customdata:.2f} µV²<extra></extra>",
              showlegend: false,
            } as Data,
          ]
        : []),
    ];
  }, [malla, colorscale, zmin, zmax, titulo, mostrarNombres, soloNombresClave]);

  const layout = useMemo<Partial<Layout>>(() => {
    const colorTrazo = oscuro ? "#CBD5E1" : "#475569";
    const trazo = { color: colorTrazo, width: 2.3 };
    const formas: Partial<Shape>[] = [
      { type: "circle", xref: "x", yref: "y", x0: -1, y0: -1, x1: 1, y1: 1, line: trazo },
      { type: "path", path: "M -0.12,0.985 L 0,1.15 L 0.12,0.985", line: trazo },
      { type: "path", path: "M -1,0.18 Q -1.11,0.1 -1.09,-0.1 Q -1.08,-0.2 -1,-0.2", line: trazo },
      { type: "path", path: "M 1,0.18 Q 1.11,0.1 1.09,-0.1 Q 1.08,-0.2 1,-0.2", line: trazo },
    ];
    const anotaciones: Partial<Annotations>[] = [
      {
        x: 0,
        y: 1.21,
        xref: "x",
        yref: "y",
        text: "Anterior (Nasion)",
        showarrow: false,
        font: { size: 10.5, color: colorTrazo },
      },
      {
        x: 0,
        y: -1.14,
        xref: "x",
        yref: "y",
        text: "Occipital (O1 · Oz · O2)",
        showarrow: false,
        font: { size: 10.5, color: oscuro ? "#FBBF24" : "#B45309" },
      },
    ];
    return {
      hovermode: "closest",
      dragmode: "pan",
      showlegend: false,
      xaxis: {
        visible: false,
        range: [-1.18, 1.2],
        constrain: "domain",
        showspikes: false,
      },
      yaxis: {
        visible: false,
        range: [-1.22, 1.28],
        scaleanchor: "x",
        scaleratio: 1,
        constrain: "domain",
        showspikes: false,
      },
      shapes: formas,
      annotations: anotaciones,
      margin: { l: 8, r: 24, t: 8, b: 8 },
    };
  }, [oscuro]);

  return (
    <PlotlyChart
      data={data}
      layout={layout}
      altura={altura}
      nombreArchivo={nombreArchivo}
      herramientas={herramientas}
      iaTitulo={iaTitulo ?? "Mapa topográfico cerebral de potencia Alfa (8–12 Hz)"}
      iaSubtitulo={iaSubtitulo ?? "Interpolación espacial 2D sobre cuero cabelludo (O1, Oz, O2 occipitales)"}
    />
  );
}
