"use client";

import { FlaskConical } from "lucide-react";
import { useMemo, useState } from "react";
import { GraficaEspectro } from "@/components/charts/spectrum-chart";
import { GraficaTiempo } from "@/components/charts/time-chart";
import { Insignia, Metrica, Tarjeta } from "@/components/ui/card";
import { Deslizador, Interruptor } from "@/components/ui/controls";
import { filtrarEEG } from "@/lib/eeg/filters";
import { welch } from "@/lib/eeg/spectral";
import { crearRng, gauss, sintetizarRitmos } from "@/lib/eeg/synth";
import { cn } from "@/lib/utils";

const FS = 256;
const PASOS = [
  { n: 1, t: "Carga e inspección", d: "Lectura del registro EDF/CSV, verificación de canales, frecuencia de muestreo fs, escala en µV y detección visual de artefactos." },
  { n: 2, t: "Re-referencia", d: "Transformación al montaje adecuado (promedio común CAR, mastoides o bipolar) para aislar topografías corticales." },
  { n: 3, t: "Filtrado digital", d: "Filtro Notch IIR 50/60 Hz (Q = 30) + Butterworth pasabanda de fase cero (filtfilt), típicamente 1–40 Hz." },
  { n: 4, t: "Remoción de artefactos", d: "FastICA separa fuentes oculares (parpadeos EOG correlacionados con Fp1/Fp2) y musculares (EMG) sin distorsionar el ritmo alfa." },
  { n: 5, t: "Segmentación (epochs)", d: "Extracción de ventanas temporales (2 s con solapamiento de 0.5 s) sincronizadas con cambios de estado ocular." },
  { n: 6, t: "Extracción de características", d: "Cálculo de PSD por método de Welch, potencias absolutas/relativas en δ–γ, razón α/β y frecuencia pico." },
  { n: 7, t: "Clasificación", d: "Decisión automática sobre reactividad alfa (Efecto Berger) y validación estadística frente a la cohorte histórica." },
];

/**
 * Demo interactiva 3 · Pipeline típico de procesamiento y filtrado frente a artefactos (imagen 6):
 * 3 gráficas apiladas sincronizadas (Cruda contaminada · Filtrada vs. EEG ideal · PSD comparativa).
 */
export function LaboratorioArtefactos() {
  const [paso, setPaso] = useState(3);
  const [art, setArt] = useState({ dc: true, red: true, parpadeo: true, emg: false });
  const [red, setRed] = useState<50 | 60>(60);
  const [hp, setHp] = useState(1.0);
  const [lp, setLp] = useState(40);
  const [notch, setNotch] = useState(true);
  const [icaSim, setIcaSim] = useState(false);

  const d = useMemo(() => {
    const n = FS * 8;
    const t = Array.from({ length: n }, (_, i) => i / FS);
    const base = sintetizarRitmos({ delta: 3, theta: 4, alfa: 14, beta: 5, gamma: 0.8, ruido: 3 }, FS, 8, 33).total;
    const rng = crearRng(5);
    const emgBlanco = Array.from({ length: n }, () => gauss(rng) * 7);
    const sucia = new Float64Array(n);
    const soloSinEog = new Float64Array(n);

    for (let i = 0; i < n; i++) {
      let v = base[i];
      if (art.dc) v += 110 * Math.sin(2 * Math.PI * 0.08 * t[i]) + 12 * t[i];
      if (art.red) v += 25 * Math.sin(2 * Math.PI * red * t[i]);
      if (art.emg && i > 0) v += emgBlanco[i] - emgBlanco[i - 1];
      soloSinEog[i] = v;
      if (art.parpadeo) {
        for (const tb of [1.2, 3.6, 6.1]) {
          v += 135 * Math.exp(-((t[i] - tb) ** 2) / (2 * 0.12 ** 2));
        }
      }
      sucia[i] = v;
    }

    // Si FastICA está activo, suprime la componente ocular (parpadeo) antes/después del filtrado lineal
    const entradaFiltro = icaSim ? soloSinEog : sucia;
    const filt = filtrarEEG(entradaFiltro, FS, { notchHz: notch ? red : null, fmin: hp, fmax: lp });
    let s2 = 0;
    for (let i = 0; i < n; i++) s2 += (filt[i] - base[i]) ** 2;
    const rmsError = Math.sqrt(s2 / n);

    const w = (x: ArrayLike<number>) => welch(x, FS, { nperseg: 512 });
    const ws = w(sucia);
    const wf = w(filt);
    const wb = w(base);
    const idx = ws.frecuencias.findIndex((v) => v > 100);
    const kk = idx < 0 ? ws.frecuencias.length : idx;
    return { t, base, sucia, filt, rmsError, ws, wf, wb, kk };
  }, [art, red, hp, lp, notch, icaSim]);

  const tog = (k: keyof typeof art) => setArt((a) => ({ ...a, [k]: !a[k] }));

  return (
    <Tarjeta className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-500/15 text-cyan-500">
            <FlaskConical size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Pipeline típico de procesamiento y filtrado frente a artefactos</h3>
            <p className="text-[11px] text-muted">Simulación didáctica: EEG sintético + artefactos activables + filtros Butterworth de fase cero y FastICA</p>
          </div>
        </div>
        <Insignia color="gris">Demo interactiva 3</Insignia>
      </div>

      {/* 7 etapas clicables del pipeline típico */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PASOS.map((p) => (
          <button
            key={p.n}
            type="button"
            onClick={() => setPaso(p.n)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
              paso === p.n ? "border-brand bg-brand/12 text-brand" : "border-line text-muted hover:bg-soft",
            )}
          >
            <span className="num grid h-4 w-4 place-items-center rounded-full bg-current/15 text-[10px] font-bold">
              {p.n}
            </span>
            {p.t}
          </button>
        ))}
      </div>
      <p className="mb-4 rounded-lg border border-line/70 bg-soft p-3 text-xs leading-relaxed">
        <b className="text-fg">
          {PASOS[paso - 1].n}. {PASOS[paso - 1].t}:
        </b>{" "}
        <span className="text-muted">{PASOS[paso - 1].d}</span>
      </p>

      <div className="grid gap-5 lg:grid-cols-[285px_minmax(0,1fr)]">
        {/* Panel izquierdo de artefactos y filtros */}
        <div className="space-y-4">
          <div className="space-y-2.5 rounded-xl border border-line p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Artefactos en la señal</p>
            <Interruptor activo={art.dc} onCambio={() => tog("dc")} etiqueta="Deriva DC (< 0.2 Hz)" />
            <Interruptor activo={art.red} onCambio={() => tog("red")} etiqueta={`Red eléctrica ${red} Hz`} />
            <Interruptor activo={art.parpadeo} onCambio={() => tog("parpadeo")} etiqueta="Parpadeos (EOG)" />
            <Interruptor activo={art.emg} onCambio={() => tog("emg")} etiqueta="EMG (ruido muscular)" />
            <div className="flex gap-2 pt-1">
              {([50, 60] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRed(f)}
                  className={cn(
                    "flex-1 rounded-md border px-2 py-1 text-xs font-medium",
                    red === f ? "border-brand bg-brand/12 text-brand" : "border-line text-muted",
                  )}
                >
                  {f} Hz
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-line p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Filtros Butterworth (fase cero)</p>
            <Deslizador
              etiqueta="Pasa-altos"
              valor={hp}
              min={0.1}
              max={8}
              paso={0.1}
              decimales={1}
              unidad=" Hz"
              onCambio={setHp}
            />
            <Deslizador etiqueta="Pasa-bajos" valor={lp} min={15} max={100} onCambio={setLp} unidad=" Hz" />
            <Interruptor activo={notch} onCambio={setNotch} etiqueta={`Notch ${red} Hz (Q = 30)`} />
            <Interruptor activo={icaSim} onCambio={setIcaSim} etiqueta="FastICA (suprimir EOG)" />
          </div>

          <Metrica
            etiqueta="Error RMS vs EEG ideal"
            valor={d.rmsError.toFixed(2)}
            unidad="µV"
            color={d.rmsError < 4 ? "#10B981" : d.rmsError < 12 ? "#F59E0B" : "#EF4444"}
            sub="RMS(filtrada − señal cortical limpia)"
          />
        </div>

        {/* 3 gráficas apiladas sincronizadas (tal como imagen 6, con leyendas limpias) */}
        <div className="space-y-3">
          <div>
            <p className="mb-0.5 text-xs font-semibold text-red-500">1. Señal cruda contaminada (µV vs. tiempo)</p>
            <GraficaTiempo
              altura={175}
              sincGrupo="art"
              series={[{ nombre: "Cruda (con artefactos)", color: "#EF4444", x: d.t, y: d.sucia, ancho: 1.1 }]}
              nombreArchivo="artefactos-cruda"
              iaTitulo="Señal EEG cruda contaminada con artefactos"
              iaSubtitulo={`Deriva DC=${art.dc ? "ON" : "OFF"}, Red ${red}Hz=${art.red ? "ON" : "OFF"}, EOG=${art.parpadeo ? "ON" : "OFF"}, EMG=${art.emg ? "ON" : "OFF"}`}
            />
          </div>

          <div>
            <p className="mb-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              2. Señal reconstruida tras filtrado vs. EEG ideal (error RMS = {d.rmsError.toFixed(2)} µV)
            </p>
            <GraficaTiempo
              altura={185}
              sincGrupo="art"
              series={[
                { nombre: "Filtrada", color: "#10B981", x: d.t, y: d.filt, ancho: 1.3 },
                { nombre: "EEG ideal", color: "#38BDF8", x: d.t, y: d.base, ancho: 1.1, dash: "dot" },
              ]}
              nombreArchivo="artefactos-filtrada"
              iaTitulo="Señal EEG filtrada comparada contra EEG ideal"
              iaSubtitulo={`HP=${hp.toFixed(1)} Hz · LP=${lp} Hz · Notch=${notch ? `${red} Hz` : "OFF"} · ICA=${icaSim ? "ON" : "OFF"} · Error RMS=${d.rmsError.toFixed(2)} µV`}
            />
          </div>

          <div>
            <p className="mb-0.5 text-xs font-semibold text-fg">
              3. Densidad espectral de potencia comparativa — PSD Welch (0–100 Hz)
            </p>
            <GraficaEspectro
              altura={255}
              fmax={100}
              series={[
                { nombre: "Cruda", color: "#EF4444", f: d.ws.frecuencias.subarray(0, d.kk), y: d.ws.psd.subarray(0, d.kk) },
                { nombre: "Filtrada", color: "#10B981", f: d.wf.frecuencias.subarray(0, d.kk), y: d.wf.psd.subarray(0, d.kk) },
                { nombre: "EEG ideal", color: "#38BDF8", f: d.wb.frecuencias.subarray(0, d.kk), y: d.wb.psd.subarray(0, d.kk), dash: "dot" },
              ]}
              nombreArchivo="artefactos-psd"
              iaTitulo="Comparación espectral PSD: Cruda vs. Filtrada vs. EEG ideal"
              iaSubtitulo="Efecto del filtro Notch, pasabanda Butterworth de fase cero y supresión de artefactos"
            />
          </div>
        </div>
      </div>
    </Tarjeta>
  );
}
