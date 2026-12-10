"use client";

import { FlaskConical } from "lucide-react";
import { useMemo, useState } from "react";
import type { Data, Layout } from "plotly.js";
import { PlotlyChart } from "@/components/charts/plotly-chart";
import { GraficaEspectro } from "@/components/charts/spectrum-chart";
import { GraficaEspectrograma } from "@/components/charts/spectrogram-chart";
import { GraficaTiempo } from "@/components/charts/time-chart";
import {
  Insignia,
  Metrica,
  Tarjeta,
  TituloTarjeta,
} from "@/components/ui/card";
import { Deslizador } from "@/components/ui/controls";
import { BANDAS } from "@/lib/eeg/bands";
import { potenciaPorBandas, welch } from "@/lib/eeg/spectral";
import { calcularEspectrograma } from "@/lib/eeg/spectrogram";
import { senalTresEstadosChirp } from "@/lib/eeg/synth";

const FS = 128;
const OPCIONES_NFFT = [32, 64, 128, 256, 512, 1024];
const ESTADOS = [
  {
    n: "Ojos cerrados (α)",
    t0: 0,
    t1: 6,
    c: "rgba(245,158,11,0.16)",
    col: "#F59E0B",
  },
  {
    n: "Tarea activa (β)",
    t0: 6,
    t1: 11,
    c: "rgba(6,182,212,0.14)",
    col: "#06B6D4",
  },
  {
    n: "Somnolencia (θ/δ)",
    t0: 11,
    t1: 15,
    c: "rgba(139,92,246,0.16)",
    col: "#8B5CF6",
  },
  {
    n: "Chirp 5→40 Hz",
    t0: 15,
    t1: 18,
    c: "rgba(236,72,153,0.14)",
    col: "#EC4899",
  },
];

/** Laboratorio de espectrograma STFT (señal de 18 s con 3 estados + chirp) y PSD global de Welch. */
export function LaboratorioStft() {
  const [idxNfft, setIdxNfft] = useState(2); // 128 muestras por defecto (Δf = 1.00 Hz, Δt = 1.00 s)
  const [solape, setSolape] = useState(85);
  const [nperseg, setNperseg] = useState(256);
  const nfft = OPCIONES_NFFT[idxNfft];

  const x = useMemo(() => senalTresEstadosChirp(FS), []);
  const t = useMemo(
    () => Array.from({ length: x.length }, (_, i) => i / FS),
    [x],
  );
  const esp = useMemo(
    () =>
      calcularEspectrograma(x, FS, { nfft, solape: solape / 100, fmax: 50 }),
    [x, nfft, solape],
  );
  const df = FS / nfft;
  const dt = nfft / FS;

  const psdGlobal = useMemo(() => welch(x, FS, { nperseg }), [x, nperseg]);
  const kG = useMemo(() => {
    const i = psdGlobal.frecuencias.findIndex((f) => f > 50);
    return i < 0 ? psdGlobal.frecuencias.length : i;
  }, [psdGlobal]);

  const relativas = useMemo(
    () =>
      ESTADOS.slice(0, 3).map((e) => {
        const seg = Array.from(
          x.subarray(Math.floor(e.t0 * FS), Math.floor(e.t1 * FS)),
        );
        const w = welch(seg, FS, { nperseg: Math.min(256, seg.length) });
        return { ...e, rel: potenciaPorBandas(w.frecuencias, w.psd).relativa };
      }),
    [x],
  );
  const dataBarras = useMemo<Data[]>(
    () =>
      relativas.map((e) => ({
        type: "bar",
        name: e.n,
        x: BANDAS.map((b) => `${b.simbolo} ${b.nombre}`),
        y: BANDAS.map((b) => Math.round(e.rel[b.id] * 10) / 10),
        marker: { color: e.col },
        hovertemplate: "%{y:.1f} %<extra>" + e.n + "</extra>",
      })),
    [relativas],
  );
  const layoutBarras = useMemo<Partial<Layout>>(
    () => ({
      barmode: "group",
      yaxis: { title: { text: "Potencia relativa (%)" } },
      xaxis: { title: { text: "Banda" } },
    }),
    [],
  );
  const regiones = ESTADOS.map((e) => ({ x0: e.t0, x1: e.t1, color: e.c }));

  return (
    <div className="space-y-5">
      <Tarjeta className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-purple-500/15 text-purple-500">
              <FlaskConical size={17} />
            </span>
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                Laboratorio interactivo de espectrograma STFT
              </h3>
              <p className="text-[11px] text-muted">
                Señal sintética de 18 s: ojos cerrados (α) → tarea activa (β) →
                somnolencia (θ/δ) → chirp lineal
              </p>
            </div>
          </div>
          <Insignia color="gris">Simulador · Viridis en dB</Insignia>
        </div>

        <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
          <div className="space-y-4">
            <Deslizador
              etiqueta="Tamaño de ventana NFFT"
              valor={idxNfft}
              min={0}
              max={OPCIONES_NFFT.length - 1}
              paso={1}
              textoValor={`${nfft} muestras`}
              color="#0EA5E9"
              onCambio={(v) => setIdxNfft(Math.round(v))}
            />
            <Deslizador
              etiqueta="Solapamiento"
              valor={solape}
              min={0}
              max={95}
              paso={5}
              onCambio={setSolape}
              unidad=" %"
              color="#0EA5E9"
            />
            <div className="grid grid-cols-2 gap-2">
              <Metrica
                etiqueta="Resolución Δf"
                valor={df.toFixed(2)}
                unidad="Hz"
                sub="= fs / NFFT"
                color="#8B5CF6"
              />
              <Metrica
                etiqueta="Resolución Δt"
                valor={dt.toFixed(2)}
                unidad="s"
                sub="= NFFT / fs"
                color="#F59E0B"
              />
            </div>
            <Metrica
              etiqueta="Δf · Δt (incertidumbre de Gabor)"
              valor={(df * dt).toFixed(2)}
              sub="≈ 1: mejorar uno empeora el otro"
              color="#10B981"
            />
            <p className="text-xs leading-relaxed text-muted">
              Ventana larga → líneas finas en frecuencia pero transiciones
              borrosas en el tiempo. Ventana corta → buena localización temporal
              pero bandas anchas. Los wavelets de Morlet adaptan la ventana a
              cada frecuencia.
            </p>
            <div className="space-y-1.5 pt-1">
              {ESTADOS.map((e) => (
                <p key={e.n} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: e.col }}
                  />
                  <span className="num font-medium">
                    {e.t0}–{e.t1} s
                  </span>
                  <span className="text-muted">{e.n}</span>
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <GraficaTiempo
              altura={185}
              sincGrupo="stft"
              regiones={regiones}
              layoutExtra={{ xaxis: { range: [0, 18], hoverformat: ".2f" } }}
              series={[
                {
                  nombre: "Señal multi-estado (18 s)",
                  color: "#0EA5E9",
                  x: t,
                  y: x,
                  ancho: 1.1,
                },
              ]}
              nombreArchivo="stft-senal"
              iaTitulo="Señal no estacionaria de 18 s (α → β → θ/δ → chirp)"
              iaSubtitulo="0–6 s ojos cerrados (10 Hz), 6–11 s tarea (15/20 Hz), 11–15 s somnolencia (2/6 Hz), 15–18 s chirp 5→40 Hz"
            />
            <GraficaEspectrograma
              datos={esp}
              altura={335}
              xRange={[0, 18]}
              sincGrupo="stft"
              nombreArchivo="stft-espectrograma"
              iaTitulo={`Espectrograma STFT (NFFT = ${nfft}, Δf = ${df.toFixed(2)} Hz, Δt = ${dt.toFixed(2)} s)`}
              iaSubtitulo="Demostración del principio de incertidumbre tiempo-frecuencia de Gabor"
            />
          </div>
        </div>
      </Tarjeta>

      <div className="grid gap-5 xl:grid-cols-2">
        <Tarjeta className="p-5">
          <TituloTarjeta sub="Con segmentos más cortos la PSD es más suave (menor varianza) pero pierde resolución Δf">
            PSD global (Welch) de la señal simulada
          </TituloTarjeta>
          <Deslizador
            etiqueta="nperseg"
            valor={nperseg}
            min={32}
            max={1024}
            paso={32}
            onCambio={setNperseg}
            unidad=" muestras"
            className="mb-3 max-w-sm"
          />
          <GraficaEspectro
            altura={275}
            fmax={50}
            series={[
              {
                nombre: `Welch nperseg=${nperseg}`,
                color: "#F59E0B",
                f: psdGlobal.frecuencias.subarray(0, kG),
                y: psdGlobal.psd.subarray(0, kG),
              },
            ]}
            nombreArchivo="psd-global"
            iaTitulo={`PSD global de Welch (nperseg = ${nperseg})`}
            iaSubtitulo="Integra los 18 s completos: muestra todos los picos pero pierde el instante en que ocurrieron"
          />
          <p className="num mt-1.5 text-xs text-muted">
            Resolución real Δf = fs/nperseg ={" "}
            {(FS / Math.min(nperseg, x.length)).toFixed(2)} Hz · segmentos
            promediados: {psdGlobal.nSegmentos}
          </p>
        </Tarjeta>

        <Tarjeta className="p-5">
          <TituloTarjeta sub="Cada tramo estacionario analizado por separado con Welch">
            Potencia relativa por banda y estado
          </TituloTarjeta>
          <PlotlyChart
            data={dataBarras}
            layout={layoutBarras}
            altura={245}
            nombreArchivo="potencia-relativa-estados"
            herramientas={false}
            iaTitulo="Potencia relativa (%) por banda en cada estado fisiológico"
            iaSubtitulo="Comparación cuantitativa entre Ojos cerrados (α), Tarea activa (β) y Somnolencia (θ/δ)"
          />
          <div className="overflow-x-auto">
            <table className="mt-2 w-full min-w-[420px] text-xs">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-1.5 text-left">Estado</th>
                  {BANDAS.map((b) => (
                    <th key={b.id} style={{ color: b.color }}>
                      {b.simbolo} %
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {relativas.map((r) => {
                  const max = Math.max(...BANDAS.map((b) => r.rel[b.id]));
                  return (
                    <tr key={r.n} className="border-b border-line/60">
                      <td className="py-1.5 font-medium">{r.n}</td>
                      {BANDAS.map((b) => (
                        <td
                          key={b.id}
                          className={`num text-center ${r.rel[b.id] === max ? "font-bold text-brand" : ""}`}
                        >
                          {r.rel[b.id].toFixed(1)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Tarjeta>
      </div>

      {/* <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Sin fragmentos de código: qué hace cada librería y cómo se refleja en Berger Lab">
          Cómo se compara con las librerías estándar
        </TituloTarjeta>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-soft/50 p-3.5">
            <p className="text-sm font-semibold text-brand">SciPy</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Aporta las funciones matemáticas de señal: diseño de filtros, transformada de Fourier, densidad espectral
              y espectrogramas. En Berger Lab replicamos esas operaciones en TypeScript, de modo que el navegador y el
              servidor obtienen los mismos resultados sin usar Python.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-soft/50 p-3.5">
            <p className="text-sm font-semibold text-brand">MNE-Python</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Se ocupa de la parte clínica del flujo: leer el archivo EDF, conocer los canales y la frecuencia de
              muestreo, rechazar artefactos con ICA y organizar los eventos. Nuestro lector EDF propio y el motor
              FastICA cumplen esa misma función.
            </p>
          </div>
          <div className="rounded-xl border border-line bg-soft/50 p-3.5">
            <p className="text-sm font-semibold text-brand">EEGLAB y OpenViBE</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              EEGLAB ofrece la inspección visual interactiva y OpenViBE el procesamiento en tiempo real por bloques.
              La Demo reproduce esa lógica con un diagrama de ocho nodos y transmisión por eventos del servidor.
            </p>
          </div>
        </div>
      </Tarjeta> */}
    </div>
  );
}
