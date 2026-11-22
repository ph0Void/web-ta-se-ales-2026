"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Data, Layout } from "plotly.js";
import { PlotlyChart } from "@/components/charts/plotly-chart";
import { GraficaEspectro, type MarcaPico, type SerieEspectro } from "@/components/charts/spectrum-chart";
import { GraficaEspectrograma } from "@/components/charts/spectrogram-chart";
import { GraficaTirasEeg } from "@/components/charts/stacked-eeg-chart";
import { GraficaTopomapa } from "@/components/charts/topomap-chart";
import { Insignia, Metrica, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Interruptor, Selector } from "@/components/ui/controls";
import { BANDAS, COLOR_ABIERTOS, COLOR_CERRADOS } from "@/lib/eeg/bands";
import type { MallaTopo } from "@/lib/eeg/topomap";
import { puntuacionZ } from "@/lib/eeg/cohorte";
import { fmt } from "@/lib/utils";
import type { ExperimentoResumen, RespuestaHistorico, ResultadoAnalisis } from "@/types/api";

export type VistaCondicion = "ambos" | "R01" | "R02";

function filtrarSeries(r: ResultadoAnalisis, vista: VistaCondicion) {
  if (r.fuente.tipo !== "physionet" || vista === "ambos") return r.series;
  const f = r.series.filter((s) => s.id === vista);
  return f.length ? f : r.series;
}

/* ───────────────────────── Señal temporal (estilo tiras apiladas Imagen 1) ───────────────────────── */
export function PanelTiempo({ r, vista = "ambos" }: { r: ResultadoAnalisis; vista?: VistaCondicion }) {
  const [multicanalUnificado, setMulticanalUnificado] = useState(true);
  const seriesVisibles = useMemo(() => filtrarSeries(r, vista), [r, vista]);
  const esArchivoMulti = r.fuente.tipo === "archivo" && seriesVisibles.length > 1;

  return (
    <div className="space-y-4">
      {esArchivoMulti && (
        <div className="flex justify-end">
          <Interruptor
            activo={multicanalUnificado}
            onCambio={setMulticanalUnificado}
            etiqueta="Agrupar canales filtrados en tiras apiladas"
          />
        </div>
      )}

      {esArchivoMulti && multicanalUnificado ? (
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta
            sub={`fs ${r.fs} Hz · ${seriesVisibles[0].duracionS.toFixed(1)} s · ${seriesVisibles.length} canales sincronizados`}
            derecha={<Insignia color="ok">Multicanal filtrado</Insignia>}
          >
            Trazado EEG multicanal apilado
          </TituloTarjeta>
          <GraficaTirasEeg
            tiempo={seriesVisibles[0].tiempo}
            tiras={seriesVisibles.map((s) => ({
              nombre: s.etiqueta,
              etiquetaY: `${s.canal} µV`,
              color: s.color,
              y: s.filtrado,
              ancho: 1.35,
            }))}
            altura={Math.max(320, seriesVisibles.length * 115)}
            xTitulo="Tiempo (s)"
            nombreArchivo="multicanal-filtrado"
            iaTitulo={`Trazado multicanal filtrado (${seriesVisibles.map((s) => s.canal).join(", ")})`}
            iaSubtitulo={`${r.fuente.descripcion} · fs=${r.fs} Hz`}
          />
        </Tarjeta>
      ) : (
        seriesVisibles.map((s) => (
          <Tarjeta key={s.id} className="p-4 sm:p-5">
            <TituloTarjeta
              sub={`${s.canal} · fs ${s.fs} Hz · ${s.duracionS.toFixed(1)} s · ${s.muestras.toLocaleString("es")} muestras · eje temporal compartido cruda ↔ filtrada`}
              derecha={
                <Insignia color={s.id === "R02" ? "cerrados" : s.id === "R01" ? "abiertos" : "gris"}>
                  {s.etiqueta}
                </Insignia>
              }
            >
              <span style={{ color: s.color }}>●</span> {s.etiqueta} · Canal {s.canal}
            </TituloTarjeta>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_230px]">
              <GraficaTirasEeg
                tiempo={s.tiempo}
                tiras={[
                  {
                    nombre: `${s.etiqueta} · Cruda`,
                    etiquetaY: "Cruda µV",
                    color: "#94A3B8",
                    y: s.crudo,
                    ancho: 1.1,
                  },
                  {
                    nombre: `${s.etiqueta} · Filtrada`,
                    etiquetaY: "Filtrada µV",
                    color: s.color,
                    y: s.filtrado,
                    ancho: 1.4,
                  },
                ]}
                altura={330}
                xTitulo="Tiempo (s)"
                sincGrupo={`tiempo-${r.canal}`}
                nombreArchivo={`tiempo-${s.canal}-${s.id}`}
                revision={`${s.id}-${s.canal}`}
                iaTitulo={`Señal temporal Cruda vs. Filtrada · ${s.etiqueta} (${s.canal})`}
                iaSubtitulo={`${r.fuente.descripcion} · fs=${s.fs} Hz · RMS filtrada=${fmt(s.metricasFiltrado.rms)} µV`}
              />
              <div className="grid grid-cols-2 content-start gap-2 xl:grid-cols-1">
                <Metrica etiqueta="RMS filtrada" valor={fmt(s.metricasFiltrado.rms)} unidad="µV" />
                <Metrica
                  etiqueta="Pico a pico"
                  valor={fmt(s.metricasFiltrado.picoAPico)}
                  unidad="µV"
                  sub={`cruda ${fmt(s.metricasCrudo.picoAPico)} µV`}
                />
                <Metrica
                  etiqueta="Media · σ"
                  valor={`${fmt(s.metricasFiltrado.media, 2)} · ${fmt(s.metricasFiltrado.desviacion, 2)}`}
                  unidad="µV"
                  sub={`cruda ${fmt(s.metricasCrudo.media, 1)} µV`}
                />
                <Metrica etiqueta="Duración" valor={fmt(s.duracionS, 1)} unidad="s" />
              </div>
            </div>
          </Tarjeta>
        ))
      )}
    </div>
  );
}

/* ───────────────────────── Espectro ───────────────────────── */
export function PanelEspectro({ r, vista = "ambos" }: { r: ResultadoAnalisis; vista?: VistaCondicion }) {
  const [tipo, setTipo] = useState<"psd" | "fft">("psd");
  const [logY, setLogY] = useState(true);
  const [ap, setAp] = useState(false);
  const fmax = Math.min(r.fn, 45);

  const seriesBase = useMemo(() => filtrarSeries(r, vista), [r, vista]);

  const series = useMemo<SerieEspectro[]>(
    () =>
      seriesBase.map((s) =>
        tipo === "psd"
          ? { nombre: s.etiqueta, color: s.color, f: s.welch.f, y: s.welch.psd }
          : { nombre: s.etiqueta, color: s.color, f: s.fft.f, y: s.fft.amp },
      ),
    [seriesBase, tipo],
  );
  const picos = useMemo<MarcaPico[]>(
    () =>
      tipo === "psd"
        ? seriesBase
            .filter((s) => s.picoAlfaHz && s.picoAlfaPsd)
            .map((s) => ({
              f: s.picoAlfaHz as number,
              y: s.picoAlfaPsd as number,
              etiqueta: `α ${(s.picoAlfaHz as number).toFixed(1)} Hz`,
              color: s.color,
            }))
        : [],
    [seriesBase, tipo],
  );
  const aperiodico = useMemo(() => {
    const s = seriesBase[0];
    return ap && tipo === "psd" && s?.aperiodico
      ? { f: s.welch.f, y: s.aperiodico.curva, nombre: `Fondo 1/f^${s.aperiodico.exponente.toFixed(2)} (${s.etiqueta})` }
      : undefined;
  }, [seriesBase, ap, tipo]);

  const tr = r.comparacionTramos;
  const seriesTramos = useMemo<SerieEspectro[]>(
    () =>
      tr
        ? [
            { nombre: `Tramo A (${tr.a.rango[0].toFixed(1)}–${tr.a.rango[1].toFixed(1)} s)`, color: COLOR_ABIERTOS, f: tr.a.f, y: tr.a.psd },
            { nombre: `Tramo B (${tr.b.rango[0].toFixed(1)}–${tr.b.rango[1].toFixed(1)} s)`, color: COLOR_CERRADOS, f: tr.b.f, y: tr.b.psd },
          ]
        : [],
    [tr],
  );

  return (
    <div className="space-y-4">
      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta
          sub="Bandas δ–γ sombreadas · marcador automático del pico alfa · superposición o condición individual"
          derecha={
            <div className="flex flex-wrap items-center gap-3">
              <Selector value={tipo} onChange={(e) => setTipo(e.target.value as "psd" | "fft")} aria-label="Tipo de espectro">
                <option value="psd">PSD Welch (µV²/Hz)</option>
                <option value="fft">FFT unilateral (µV)</option>
              </Selector>
              <Interruptor activo={logY} onCambio={setLogY} etiqueta="Escala log" />
              {tipo === "psd" && <Interruptor activo={ap} onCambio={setAp} etiqueta="Fondo 1/f" />}
            </div>
          }
        >
          Espectro de frecuencia ({vista === "R01" ? "Ojos abiertos R01" : vista === "R02" ? "Ojos cerrados R02" : "Comparativo"})
        </TituloTarjeta>
        <GraficaEspectro
          series={series}
          tipo={tipo}
          logY={logY}
          fmax={fmax}
          picos={picos}
          aperiodico={aperiodico}
          altura={385}
          nombreArchivo={`espectro-${tipo}-${r.canal}-${vista}`}
          revision={`${tipo}-${logY}-${vista}`}
          iaTitulo={`Espectro ${tipo.toUpperCase()} · Canal ${r.canal} (${r.fuente.descripcion})`}
          iaSubtitulo={`Condición: ${vista} · Notch ${r.parametros.notchHz ?? "off"} Hz · BP ${r.parametros.fmin}–${r.parametros.fmax} Hz`}
        />
      </Tarjeta>

      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Potencia absoluta (µV²) y relativa (%) por banda, razón α/β y frecuencias pico">
          Potencia por bandas
        </TituloTarjeta>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 text-left">Serie</th>
                {BANDAS.map((b) => (
                  <th key={b.id} style={{ color: b.color }} className="text-right">
                    {b.simbolo} µV² (%)
                  </th>
                ))}
                <th className="text-right">α/β</th>
                <th className="text-right">f pico</th>
                <th className="text-right">f pico α</th>
                <th className="text-right">Δf</th>
              </tr>
            </thead>
            <tbody>
              {seriesBase.map((s) => (
                <tr key={s.id} className="num border-b border-line/60">
                  <td className="py-1.5 font-sans font-medium">
                    <span style={{ color: s.color }}>●</span> {s.etiqueta}
                  </td>
                  {BANDAS.map((b) => (
                    <td key={b.id} className="text-right">
                      {fmt(s.bandas.absoluta[b.id], 2)}{" "}
                      <span className="text-muted">({fmt(s.bandas.relativa[b.id], 1)})</span>
                    </td>
                  ))}
                  <td className="text-right font-semibold">{fmt(s.bandas.razonAlfaBeta, 2)}</td>
                  <td className="text-right">{fmt(s.picoDominanteHz, 2)} Hz</td>
                  <td className="text-right">{fmt(s.picoAlfaHz, 2)} Hz</td>
                  <td className="text-right">{fmt(s.welch.resolucionHz, 2)} Hz</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {r.series.length >= 2 && r.fuente.tipo === "physionet" && (() => {
          const a = r.series[0].bandas.absoluta.alfa;
          const c = r.series[1].bandas.absoluta.alfa;
          return (
            <p className="mt-2 text-xs">
              Δα global (ojos cerrados vs abiertos) en {r.canal}:{" "}
              <b className="num text-cerrados">{a > 0 ? `${(((c - a) / a) * 100).toFixed(1)} %` : "—"}</b>
            </p>
          );
        })()}
      </Tarjeta>

      {tr && (
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta sub={`Canal ${tr.canal}`}>Comparación entre dos tramos temporales</TituloTarjeta>
          <GraficaEspectro series={seriesTramos} fmax={fmax} altura={300} nombreArchivo="comparacion-tramos" revision="tramos" />
          <p className="num mt-1 text-xs text-muted">
            α/β: tramo A {fmt(tr.a.bandas.razonAlfaBeta)} · tramo B {fmt(tr.b.bandas.razonAlfaBeta)} · α A{" "}
            {fmt(tr.a.bandas.absoluta.alfa)} µV² · α B {fmt(tr.b.bandas.absoluta.alfa)} µV²
          </p>
        </Tarjeta>
      )}
    </div>
  );
}

/* ───────────────────────── Tiempo-frecuencia ───────────────────────── */
export function PanelTiempoFrecuencia({ r, vista = "ambos" }: { r: ResultadoAnalisis; vista?: VistaCondicion }) {
  const lista = useMemo(() => {
    if (r.fuente.tipo === "physionet" && r.espectrogramas?.length) {
      if (vista === "ambos") return r.espectrogramas;
      const f = r.espectrogramas.filter((e) => e.serieId === vista);
      return f.length ? f : r.espectrogramas;
    }
    return r.espectrograma ? [r.espectrograma] : [];
  }, [r, vista]);

  // Escala dB común cuando se comparan ambos espectrogramas R01 y R02 lado a lado
  const rangoDbComun = useMemo(() => {
    if (lista.length < 2) return null;
    let mx = -Infinity;
    let mn = Infinity;
    for (const item of lista) {
      for (const fila of item.datos.potenciaDb) {
        for (const v of fila) {
          if (v > mx) mx = v;
          if (v < mn) mn = v;
        }
      }
    }
    return { zmin: Math.max(mn, mx - 55), zmax: mx };
  }, [lista]);

  if (lista.length === 0) return <Tarjeta>Sin espectrograma disponible.</Tarjeta>;
  const ref = lista[0].datos;

  return (
    <div className="space-y-4">
      <div className={lista.length > 1 ? "grid gap-4 xl:grid-cols-2" : "space-y-4"}>
        {lista.map((e) => (
          <Tarjeta key={e.serieId} className="p-4 sm:p-5">
            <TituloTarjeta
              sub={`Canal ${r.canal} · STFT con ventana de Hann`}
              derecha={
                <Insignia color={e.serieId === "R02" ? "cerrados" : e.serieId === "R01" ? "abiertos" : "gris"}>
                  {e.etiqueta}
                </Insignia>
              }
            >
              Espectrograma STFT · {e.etiqueta}
            </TituloTarjeta>
            <GraficaEspectrograma
              datos={e.datos}
              altura={lista.length > 1 ? 355 : 410}
              zmin={rangoDbComun?.zmin}
              zmax={rangoDbComun?.zmax}
              sincGrupo="tf-datos"
              nombreArchivo={`espectrograma-${r.canal}-${e.serieId}`}
              iaTitulo={`Espectrograma STFT · ${e.etiqueta} (${r.canal})`}
              iaSubtitulo={`${r.fuente.descripcion} · NFFT=${e.datos.nfft} · Δf=${e.datos.df.toFixed(2)} Hz · Δt=${e.datos.dt.toFixed(2)} s`}
            />
          </Tarjeta>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metrica etiqueta="Resolución Δf" valor={fmt(ref.df, 3)} unidad="Hz" sub="= fs / NFFT" />
        <Metrica etiqueta="Resolución Δt" valor={fmt(ref.dt, 3)} unidad="s" sub="= NFFT / fs" />
        <Metrica etiqueta="Δf · Δt" valor={fmt(ref.df * ref.dt, 2)} sub="principio de incertidumbre" />
        <Metrica etiqueta="Paso entre tramas" valor={fmt(ref.pasoS, 3)} unidad="s" />
      </div>
    </div>
  );
}

/* ───────────────────────── Mapa cerebral ───────────────────────── */
export function PanelMapa({ r, vista = "ambos" }: { r: ResultadoAnalisis; vista?: VistaCondicion }) {
  const todos = r.topo.filter((t) => t.malla);
  const visibles = useMemo(() => {
    if (r.fuente.tipo !== "physionet" || vista === "ambos") return todos;
    const f = todos.filter((t) => t.id === vista);
    return f.length ? f : todos;
  }, [r.fuente.tipo, todos, vista]);

  const diff = useMemo<MallaTopo | null>(() => {
    if (r.fuente.tipo !== "physionet" || vista !== "ambos" || todos.length < 2 || !todos[0].malla || !todos[1].malla) return null;
    const a = todos[0].malla;
    const b = todos[1].malla;
    const z = b.z.map((fila, i) => fila.map((v, j) => (v === null || a.z[i][j] === null ? null : v - (a.z[i][j] as number))));
    const puntos = b.puntos.map((p) => ({ ...p, valor: p.valor - (a.puntos.find((q) => q.nombre === p.nombre)?.valor ?? 0) }));
    const m = Math.max(...puntos.map((p) => Math.abs(p.valor)), 1e-6);
    return { ...b, z, puntos, min: -m, max: m };
  }, [r.fuente.tipo, vista, todos]);

  if (todos.length === 0) {
    return (
      <Tarjeta>
        <p className="text-sm text-muted">
          El mapa cerebral necesita al menos 4 electrodos con nombres del sistema 10-10 (p. ej. O1, Oz, Cz, Fp1…). El archivo subido no los contiene.
        </p>
      </Tarjeta>
    );
  }

  // Escala común entre R01 y R02 cuando se comparan ambos; escala propia cuando se inspecciona una sola condición

  return (
    <div className="space-y-4">
      <div className={visibles.length === 1 && !diff ? "mx-auto max-w-2xl" : "grid gap-4 lg:grid-cols-3"}>
        {visibles.map((m) => {
          // Escala propia por condición: así el máximo occipital realmente se ilumina (Imagen 7)
          const zmaxTarjeta = Math.max(m.malla?.max ?? 1, 1);
          const occ = ["O1", "Oz", "O2"].filter((c) => c in m.valores);
          return (
            <Tarjeta key={m.id} className="p-4 sm:p-5">
              <TituloTarjeta
                sub="Potencia alfa 8–12 Hz (µV²) · IDW sobre el contorno craneal · escala propia de la condición"
                derecha={
                  <Insignia color={m.id === "R02" ? "cerrados" : m.id === "R01" ? "abiertos" : "gris"}>
                    {m.id}
                  </Insignia>
                }
              >
                {m.etiqueta}
              </TituloTarjeta>
              {m.malla && (
                <GraficaTopomapa
                  malla={m.malla}
                  zmin={0}
                  zmax={zmaxTarjeta}
                  altura={visibles.length === 1 ? 370 : 330}
                  soloNombresClave={true}
                  herramientas={true}
                  nombreArchivo={`topomapa-${m.id}`}
                  iaTitulo={`Topomapa Alfa · ${m.etiqueta} (${r.fuente.descripcion})`}
                />
              )}
              {occ.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {occ.map((c) => (
                    <div key={c} className="rounded-lg border border-line bg-soft/60 px-2 py-1.5 text-center">
                      <span className="block text-[10px] font-bold text-muted">{c}</span>
                      <span className="num text-xs font-bold text-fg">{m.valores[c].toFixed(1)} µV²</span>
                    </div>
                  ))}
                </div>
              )}
            </Tarjeta>
          );
        })}
        {diff && (
          <Tarjeta className="p-4 sm:p-5">
            <TituloTarjeta
              sub="Cerrados − abiertos: máximo occipital = Efecto Berger"
              derecha={<Insignia color="brand">R02 − R01</Insignia>}
            >
              Diferencia de potencia α
            </TituloTarjeta>
            <GraficaTopomapa
              malla={diff}
              colorscale="RdBu"
              zmin={-diff.max}
              zmax={diff.max}
              altura={330}
              soloNombresClave={true}
              herramientas={true}
              titulo="Δα (µV²)"
              nombreArchivo="topomapa-diferencia"
              iaTitulo={`Diferencia topográfica Alfa (Ojos cerrados − Ojos abiertos) · ${r.fuente.descripcion}`}
            />
          </Tarjeta>
        )}
      </div>
      <p className="text-xs text-muted">
        Interpolación IDW (potencia 2.5) de la potencia alfa calculada en cada electrodo tras filtrado Notch + Butterworth de fase cero.
      </p>
    </div>
  );
}

/* ───────────────────────── Comparación CSV ───────────────────────── */
export function PanelComparacion({ r }: { r: ResultadoAnalisis }) {
  const [hist, setHist] = useState<RespuestaHistorico | null>(null);
  const [exps, setExps] = useState<ExperimentoResumen[]>([]);
  useEffect(() => {
    fetch("/api/historico", { cache: "no-store" })
      .then((x) => (x.ok ? x.json() : null))
      .then(setHist)
      .catch(() => setHist(null));
    fetch("/api/experimentos", { cache: "no-store" })
      .then((x) => (x.ok ? x.json() : { experimentos: [] }))
      .then((j: { experimentos: ExperimentoResumen[] }) => setExps(j.experimentos))
      .catch(() => setExps([]));
  }, []);

  const actual = useMemo(() => {
    if (r.series.length >= 2 && r.fuente.tipo === "physionet") {
      const a = r.series[0].bandas.absoluta.alfa;
      const c = r.series[1].bandas.absoluta.alfa;
      return a > 0 ? ((c - a) / a) * 100 : null;
    }
    return null;
  }, [r]);

  const dataBarras = useMemo<Data[]>(() => {
    if (!hist) return [];
    const x = ["Cohorte μ (±σ)", actual !== null ? `${r.fuente.sujeto ?? "Actual"} · ${r.canal}` : null, ...exps.map((e) => `Exp #${e.id}`)].filter(Boolean) as string[];
    const y = [hist.resumen.incremento.media, ...(actual !== null ? [actual] : []), ...exps.map((e) => e.incrementoAlfaPct ?? 0)];
    const col = ["#64748B", ...(actual !== null ? [COLOR_CERRADOS] : []), ...exps.map(() => COLOR_ABIERTOS)];
    return [
      {
        type: "bar",
        x,
        y,
        marker: { color: col },
        error_y: { type: "data", array: [hist.resumen.incremento.sd, ...y.slice(1).map(() => 0)], visible: true, color: "#64748B" },
        hovertemplate: "%{y:.1f} %<extra>Δα</extra>",
      } as Data,
    ];
  }, [hist, actual, exps, r]);
  const layoutBarras = useMemo<Partial<Layout>>(() => ({ yaxis: { title: { text: "Incremento α (%)" } }, hovermode: "closest", showlegend: false }), []);

  const dataSujetos = useMemo<Data[]>(() => {
    if (!hist) return [];
    const ids = hist.filas.map((f) => f.sujeto_id);
    return [
      { type: "bar", name: "α ojos abiertos", x: ids, y: hist.filas.map((f) => f.alfa_abiertos), marker: { color: COLOR_ABIERTOS } } as Data,
      { type: "bar", name: "α ojos cerrados", x: ids, y: hist.filas.map((f) => f.alfa_cerrados), marker: { color: COLOR_CERRADOS } } as Data,
    ];
  }, [hist]);
  const layoutSujetos = useMemo<Partial<Layout>>(() => ({ barmode: "group", yaxis: { title: { text: "α occipital (µV²)" }, type: "log" } }), []);

  if (!hist)
    return (
      <Tarjeta>
        <p className="text-sm text-muted">
          No existe aún la línea base histórica. Ejecute <code className="num">npx tsx scripts/generar-historico.ts</code> o use Ajustes → Recalcular línea base.
        </p>
      </Tarjeta>
    );
  const z = actual !== null ? puntuacionZ(actual, hist.resumen.incremento) : null;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metrica etiqueta="Cohorte (n)" valor={hist.resumen.n} sub="historico_berger.csv" />
        <Metrica etiqueta="Δα cohorte μ ± σ" valor={`${fmt(hist.resumen.incremento.media, 0)} ± ${fmt(hist.resumen.incremento.sd, 0)}`} unidad="%" color={COLOR_CERRADOS} />
        <Metrica etiqueta={`Δα actual (${r.canal})`} valor={actual === null ? "—" : fmt(actual, 0)} unidad="%" sub={z === null ? "solo PhysioNet" : `z = ${fmt(z, 2)} respecto a la cohorte`} />
        <Metrica etiqueta="Experimentos guardados" valor={exps.length} sub="en la base de datos" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta sub="Barras agrupadas: línea base histórica, sujeto actual y experimentos guardados">
            Incremento alfa (Δα %)
          </TituloTarjeta>
          <PlotlyChart
            data={dataBarras}
            layout={layoutBarras}
            altura={300}
            nombreArchivo="comparacion-delta-alfa"
            herramientas={false}
            iaTitulo="Comparación estadística de Δα (%) frente a la cohorte histórica"
          />
        </Tarjeta>
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta sub="Potencia alfa occipital de cada sujeto de la cohorte (escala log)">
            α por sujeto: abiertos vs cerrados
          </TituloTarjeta>
          <PlotlyChart
            data={dataSujetos}
            layout={layoutSujetos}
            altura={300}
            nombreArchivo="cohorte-alfa"
            iaTitulo="Potencia Alfa occipital por sujeto en la cohorte PhysioNet (n=20)"
          />
        </Tarjeta>
      </div>
      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Datos de data/referencia/historico_berger.csv">Tabla de la cohorte histórica</TituloTarjeta>
        <div className="max-h-72 overflow-auto">
          <table className="num w-full min-w-[560px] text-xs">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-line text-muted">
                <th className="py-1 text-left">sujeto_id</th>
                <th className="text-right">alfa_abiertos</th>
                <th className="text-right">beta_abiertos</th>
                <th className="text-right">alfa_cerrados</th>
                <th className="text-right">beta_cerrados</th>
                <th className="text-right">incremento_alfa_pct</th>
              </tr>
            </thead>
            <tbody>
              {hist.filas.map((f) => (
                <tr key={f.sujeto_id} className={`border-b border-line/50 ${f.sujeto_id === r.fuente.sujeto ? "bg-cerrados/10 font-semibold" : ""}`}>
                  <td className="py-0.5">{f.sujeto_id}</td>
                  <td className="text-right">{fmt(f.alfa_abiertos, 3)}</td>
                  <td className="text-right">{fmt(f.beta_abiertos, 3)}</td>
                  <td className="text-right">{fmt(f.alfa_cerrados, 3)}</td>
                  <td className="text-right">{fmt(f.beta_cerrados, 3)}</td>
                  <td className="text-right">{fmt(f.incremento_alfa_pct, 2)}</td>
                </tr>
              ))}
              <tr className="border-t-2 border-line font-semibold">
                <td>μ</td>
                <td className="text-right">{fmt(hist.resumen.alfaAbiertos.media, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.betaAbiertos.media, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.alfaCerrados.media, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.betaCerrados.media, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.incremento.media, 2)}</td>
              </tr>
              <tr className="font-semibold">
                <td>σ</td>
                <td className="text-right">{fmt(hist.resumen.alfaAbiertos.sd, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.betaAbiertos.sd, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.alfaCerrados.sd, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.betaCerrados.sd, 3)}</td>
                <td className="text-right">{fmt(hist.resumen.incremento.sd, 2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/api/export/historico" download className="text-xs font-medium text-brand underline">
            Descargar historico_berger.csv
          </Link>
          <Link href="/api/export/comparativa" download className="text-xs font-medium text-brand underline">
            Descargar comparativa (CSV)
          </Link>
        </div>
      </Tarjeta>
    </div>
  );
}
