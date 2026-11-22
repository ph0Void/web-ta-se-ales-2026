"use client";

import { FlaskConical } from "lucide-react";
import { useMemo, useState } from "react";
import type { Data, Layout } from "plotly.js";
import { PlotlyChart } from "@/components/charts/plotly-chart";
import { Insignia, Tarjeta } from "@/components/ui/card";
import { Deslizador } from "@/components/ui/controls";
import { cn } from "@/lib/utils";

const F0 = 30;

/**
 * Demo interactiva 2 · Muestreo, Teorema de Nyquist y aliasing.
 * Onda continua de 30 Hz en ventana de 0 a 0.4 s, retención de orden cero (ZOH),
 * muestras discretas y onda alias aparente f_alias = |f0 − fs·round(f0/fs)|.
 */
export function AliasingDemo() {
  const [fs, setFs] = useState(84);
  const fn = fs / 2;
  const nyquistOk = fn > F0;
  const fAliasConSigno = F0 - fs * Math.round(F0 / fs);
  const fAliasAbs = Math.abs(fAliasConSigno);

  const data = useMemo<Data[]>(() => {
    const T = 0.4;
    const tc = Array.from({ length: 1601 }, (_, i) => (i / 1600) * T);
    const nm = Math.floor(T * fs) + 1;
    const tm = Array.from({ length: nm }, (_, k) => k / fs);
    const ym = tm.map((t) => Math.sin(2 * Math.PI * F0 * t));
    return [
      {
        type: "scatter",
        mode: "lines",
        x: tc,
        y: tc.map((t) => Math.sin(2 * Math.PI * F0 * t)),
        name: `Onda real ${F0} Hz`,
        line: { color: "#94A3B8", width: 1.4 },
        hovertemplate: "%{y:.3f}<extra>Real 30 Hz</extra>",
      },
      {
        type: "scatter",
        mode: "lines",
        x: tm,
        y: ym,
        name: "Retención (ZOH)",
        line: { color: "#8B5CF6", width: 1.3, shape: "hv" },
        hovertemplate: "%{y:.3f}<extra>ZOH</extra>",
      },
      {
        type: "scatter",
        mode: "markers",
        x: tm,
        y: ym,
        name: `Muestras (fs = ${fs} Hz)`,
        marker: { color: "#06B6D4", size: 6.5, line: { color: "#FFFFFF", width: 1 } },
        hovertemplate: "%{y:.3f}<extra>Muestra</extra>",
      },
      {
        type: "scatter",
        mode: "lines",
        x: tc,
        y: tc.map((t) => Math.sin(2 * Math.PI * fAliasConSigno * t)),
        name: `Alias aparente ${fAliasAbs.toFixed(1)} Hz`,
        line: { color: nyquistOk ? "#F59E0B" : "#EF4444", width: 2, dash: "dash" },
        hovertemplate: "%{y:.3f}<extra>Reconstrucción / Alias</extra>",
      },
    ];
  }, [fs, fAliasConSigno, fAliasAbs, nyquistOk]);

  const layout = useMemo<Partial<Layout>>(
    () => ({
      xaxis: { title: { text: "Tiempo (s)" }, range: [0, 0.4], hoverformat: ".4f" },
      yaxis: { title: { text: "Amplitud (u.a.)" }, range: [-1.25, 1.25] },
    }),
    [],
  );

  return (
    <Tarjeta className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/15 text-violet-500">
            <FlaskConical size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Demo interactiva 2 · Muestreo, Teorema de Nyquist y aliasing</h3>
            <p className="text-[11px] text-muted">Onda continua de 30 Hz muestreada a frecuencia fs configurable</p>
          </div>
        </div>
        <Insignia color="gris">Señal paramétrica didáctica</Insignia>
      </div>

      <div className="mb-3 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <Deslizador
          etiqueta="Frecuencia de muestreo fs"
          valor={fs}
          min={15}
          max={200}
          paso={1}
          onCambio={setFs}
          unidad=" Hz"
          color="#06B6D4"
        />
        <div className="rounded-lg border border-line bg-soft/70 px-3.5 py-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">fN = fs / 2</p>
          <p className="num text-base font-bold text-fg">{fn.toFixed(1)} Hz</p>
        </div>
        <div
          className={cn(
            "flex h-10 items-center rounded-lg border px-3.5 text-xs font-semibold",
            nyquistOk
              ? "border-ok/35 bg-ok/12 text-ok"
              : "border-red-500/35 bg-red-500/12 text-red-500",
          )}
        >
          {nyquistOk
            ? `✓ Nyquist OK (fs/2 > ${F0} Hz)`
            : `✗ Aliasing: f_alias = ${fAliasAbs.toFixed(1)} Hz (fs/2 ≤ ${F0} Hz)`}
        </div>
      </div>

      <PlotlyChart
        data={data}
        layout={layout}
        altura={275}
        nombreArchivo="muestreo-aliasing"
        revision="alias"
        iaTitulo={`Simulador de Muestreo y Aliasing (fs = ${fs} Hz, señal real = 30 Hz)`}
        iaSubtitulo={nyquistOk ? `Cumple Nyquist (fN = ${fn.toFixed(1)} Hz > 30 Hz)` : `Aliasing activo: frecuencia aparente ${fAliasAbs.toFixed(1)} Hz`}
      />
    </Tarjeta>
  );
}
