"use client";

import { FlaskConical } from "lucide-react";
import { useMemo, useState } from "react";
import { GraficaTiempo } from "@/components/charts/time-chart";
import { Insignia, Tarjeta } from "@/components/ui/card";
import { Deslizador } from "@/components/ui/controls";
import { cn } from "@/lib/utils";

/**
 * Demo interactiva 1 · Amplificación diferencial y CMRR.
 * Dos gráficas sincronizadas lado a lado (0 a 0.5 s):
 *  - Izquierda: entrada unipolar contaminada por modo común de 50/60 Hz (hasta 20 000 µV).
 *  - Derecha: salida diferencial (V⁺ − V⁻) comparada contra el EEG ideal (~25 µV).
 */
export function CmrrDemo() {
  const [vcm, setVcm] = useState(14700);
  const [cmrr, setCmrr] = useState(100);
  const [red, setRed] = useState<50 | 60>(60);

  const d = useMemo(() => {
    const fs = 2000;
    const duracionS = 0.5;
    const n = Math.round(fs * duracionS);
    const t = Array.from({ length: n }, (_, i) => i / fs);
    // EEG diferencial realista (~25–30 µV pico): ritmo alfa 10 Hz + armónicos suaves y theta
    const eeg = t.map(
      (x) =>
        22 * Math.sin(2 * Math.PI * 10 * x + 0.4) +
        6 * Math.sin(2 * Math.PI * 21 * x + 1.1) +
        4.5 * Math.sin(2 * Math.PI * 5 * x),
    );
    const comun = t.map((x) => vcm * Math.sin(2 * Math.PI * red * x));
    const factor = 10 ** (-cmrr / 20);
    // V⁺ = +EEG/2 + V_cm, V⁻ = −EEG/2 + V_cm → entrada unipolar V⁺ vs tierra contiene V_cm íntegro
    const entradaUnipolar = t.map((_, i) => eeg[i] * 0.5 + comun[i]);
    // Salida diferencial normalizada por ganancia diferencial A_d: (V⁺ − V⁻) + (A_cm/A_d)·V_cm
    const salidaDiferencial = t.map((_, i) => eeg[i] + comun[i] * factor);
    return { t, eeg, entradaUnipolar, salidaDiferencial, factor, residuo: vcm * factor };
  }, [vcm, cmrr, red]);

  const atenuacionTxt = `×${d.factor.toExponential(1)}`;
  const residuoTxt = d.residuo < 0.01 ? d.residuo.toExponential(2) : d.residuo < 1 ? d.residuo.toFixed(3) : d.residuo.toFixed(1);

  return (
    <Tarjeta className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-500">
            <FlaskConical size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Demo interactiva 1 · Amplificación diferencial y CMRR</h3>
            <p className="text-[11px] text-muted">Rechazo de interferencia de red eléctrica en modo común frente a microvoltaje cortical</p>
          </div>
        </div>
        <Insignia color="gris">Señal paramétrica didáctica</Insignia>
      </div>

      {/* Controles superiores alineados */}
      <div className="mb-4 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
        <Deslizador
          etiqueta={`Interferencia de red ${red} Hz en modo común`}
          valor={vcm}
          min={0}
          max={20000}
          paso={100}
          onCambio={setVcm}
          unidad=" µV"
          color="#06B6D4"
        />
        <Deslizador
          etiqueta="CMRR del amplificador"
          valor={cmrr}
          min={40}
          max={130}
          paso={1}
          onCambio={setCmrr}
          unidad=" dB"
          color="#06B6D4"
        />
        <div className="flex gap-1.5">
          {([50, 60] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setRed(f)}
              className={cn(
                "h-9 rounded-lg border px-3 text-xs font-semibold transition-colors",
                red === f ? "border-brand bg-brand/12 text-brand" : "border-line text-muted hover:bg-soft",
              )}
            >
              {f} Hz
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-line bg-soft/70 px-3.5 py-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Atenuación</p>
          <p className="num text-base font-bold text-fg">{atenuacionTxt}</p>
        </div>
      </div>

      {/* Dos gráficas lado a lado sincronizadas */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-semibold text-red-500">
            Entrada unipolar respecto a tierra (EEG + modo común {red} Hz)
          </p>
          <GraficaTiempo
            altura={245}
            sincGrupo="cmrr"
            xTitulo="Tiempo (s)"
            yTitulo="µV"
            nombreArchivo="cmrr-entrada-unipolar"
            iaTitulo={`Entrada unipolar contaminada (${red} Hz en modo común = ${vcm} µV)`}
            iaSubtitulo="Demo 1 · Amplificación diferencial y CMRR"
            layoutExtra={{ xaxis: { range: [0, 0.5], hoverformat: ".3f" } }}
            series={[{ nombre: "Entrada unipolar", color: "#DC2626", x: d.t, y: d.entradaUnipolar, ancho: 1.2 }]}
          />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Salida del amplificador diferencial (V⁺ − V⁻) vs. EEG ideal
          </p>
          <GraficaTiempo
            altura={245}
            sincGrupo="cmrr"
            xTitulo="Tiempo (s)"
            yTitulo="µV"
            nombreArchivo="cmrr-salida-diferencial"
            iaTitulo={`Salida diferencial con CMRR = ${cmrr} dB (residuo ${residuoTxt} µV)`}
            iaSubtitulo="Comparación entre salida diferencial (V⁺ − V⁻) y EEG ideal sin ruido"
            layoutExtra={{ xaxis: { range: [0, 0.5], hoverformat: ".3f" } }}
            series={[
              { nombre: "Salida diferencial (V⁺ − V⁻)", color: "#0D9488", x: d.t, y: d.salidaDiferencial, ancho: 1.8 },
              { nombre: "EEG ideal", color: "#64748B", x: d.t, y: d.eeg, ancho: 1.3, dash: "dot" },
            ]}
          />
        </div>
      </div>

      <p className="mt-2 text-xs text-muted">
        <span className="num font-medium text-fg">CMRR = 20·log₁₀(A_d / A_cm)</span>. Con{" "}
        <b className="num text-fg">{cmrr} dB</b>, los <span className="num">{vcm} µV</span> de modo común quedan en{" "}
        <b className="num text-fg">{residuoTxt} µV</b> a la salida, mientras el EEG diferencial (~25 µV) pasa intacto.
      </p>
    </Tarjeta>
  );
}
