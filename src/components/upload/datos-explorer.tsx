"use client";

import { AudioWaveform, BarChart3, Brain, Eye, EyeOff, GitCompare, Layers, Loader2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { InterpretadorIA } from "@/components/ai/interpretador-ia";
import { Boton } from "@/components/ui/button";
import { Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Campo, Deslizador, Entrada, Interruptor, Pestanas, Selector } from "@/components/ui/controls";
import { useConfigStore } from "@/lib/store/config-store";
import { useUiStore } from "@/lib/store/ui-store";
import { cn } from "@/lib/utils";
import type { ContextoIa, InfoSujetoApi, InspeccionArchivo, ResultadoAnalisis } from "@/types/api";
import {
  PanelComparacion,
  PanelEspectro,
  PanelMapa,
  PanelTiempo,
  PanelTiempoFrecuencia,
  type VistaCondicion,
} from "./datos-paneles";
import { configInicial, PanelArchivo, ZonaCarga, type ConfigArchivo } from "./panel-archivo";

type Fuente = "physionet" | "archivo";
type Pestana = "tiempo" | "espectro" | "tf" | "mapa" | "comparacion";

interface Params {
  canal: string;
  notch: 0 | 50 | 60;
  fmin: number;
  fmax: number;
  nperseg: number;
  nfft: number;
  solape: number;
  fmaxEsp: number;
  ica: boolean;
  cond: "R01" | "R02";
  canalEsp: string | null;
  usarTramos: boolean;
  tramoA: [number, number];
  tramoB: [number, number];
}

const PARAMS_ESTANDAR: Pick<Params, "notch" | "fmin" | "fmax" | "nperseg" | "nfft" | "solape" | "fmaxEsp" | "ica"> = {
  notch: 60,
  fmin: 1,
  fmax: 40,
  nperseg: 256,
  nfft: 256,
  solape: 0.75,
  fmaxEsp: 60,
  ica: true,
};

const CANALES_COMUNES = ["Oz", "O1", "O2", "Fp1", "Fp2", "Fz", "Cz", "Pz", "P3", "P4", "C3", "C4", "F3", "F4"];

function contextoDesde(r: ResultadoAnalisis, vista: VistaCondicion): ContextoIa {
  const serieElegida =
    r.fuente.tipo === "physionet" && vista !== "ambos"
      ? (r.series.find((s) => s.id === vista) ?? r.series[0])
      : r.series[0];
  const a = serieElegida;
  const b = r.series[1];
  const pot = (s: typeof a) => ({
    delta: s.bandas.absoluta.delta,
    theta: s.bandas.absoluta.theta,
    alfa: s.bandas.absoluta.alfa,
    beta: s.bandas.absoluta.beta,
    gamma: s.bandas.absoluta.gamma,
  });
  const rel = (s: typeof a) => ({
    delta: s.bandas.relativa.delta,
    theta: s.bandas.relativa.theta,
    alfa: s.bandas.relativa.alfa,
    beta: s.bandas.relativa.beta,
    gamma: s.bandas.relativa.gamma,
  });
  const p = r.parametros;
  const ctx: ContextoIa = {
    origen: "datos",
    fuente: r.fuente.descripcion,
    sujeto: r.fuente.sujeto,
    canal: r.canal,
    fs: r.fs,
    filtros: `Notch ${p.notchHz ?? "off"} Hz, Butterworth ${p.fmin.toFixed(1)}–${p.fmax.toFixed(1)} Hz (filtfilt)${p.usarIca ? ", FastICA" : ""}, Welch nperseg=${p.nperseg}`,
    potencias: pot(a),
    relativas: rel(a),
    razonAlfaBeta: a.bandas.razonAlfaBeta,
    picoAlfaHz: a.picoAlfaHz,
    picoDominanteHz: a.picoDominanteHz,
    etiquetaA: a.etiqueta,
  };
  if (r.fuente.tipo === "physionet") {
    if (vista === "ambos" && b) {
      const sAbiertos = r.series[0];
      ctx.potencias = pot(sAbiertos);
      ctx.relativas = rel(sAbiertos);
      ctx.etiquetaA = sAbiertos.etiqueta;
      ctx.potenciasB = pot(b);
      ctx.etiquetaB = b.etiqueta;
      ctx.incrementoAlfaPct =
        sAbiertos.bandas.absoluta.alfa > 0
          ? ((b.bandas.absoluta.alfa - sAbiertos.bandas.absoluta.alfa) / sAbiertos.bandas.absoluta.alfa) * 100
          : null;
      ctx.estado = "comparación ojos abiertos (R01) vs ojos cerrados (R02)";
    } else {
      ctx.estado = vista === "R02" ? "ojos cerrados (R02)" : "ojos abiertos (R01)";
    }
  }
  return ctx;
}

/** Explorador de datos: PhysioNet (con selector de Ojos abiertos / Ojos cerrados / Ambos) o archivo subido. */
export function DatosExplorer() {
  const cfg = useConfigStore((s) => s.config.dsp);
  const cargada = useConfigStore((s) => s.cargada);
  const ponerTelemetria = useUiStore((s) => s.ponerTelemetria);

  const [fuente, setFuente] = useState<Fuente>("physionet");
  const [pestana, setPestana] = useState<Pestana>("espectro");
  const [vistaCondicion, setVistaCondicion] = useState<VistaCondicion>("ambos");
  const [sujetos, setSujetos] = useState<InfoSujetoApi[]>([]);
  const [sujeto, setSujeto] = useState("S001");
  const [params, setParams] = useState<Params>({
    canal: "Oz",
    ...PARAMS_ESTANDAR,
    cond: "R02",
    canalEsp: null,
    usarTramos: false,
    tramoA: [0, 10],
    tramoB: [10, 20],
  });
  const [res, setRes] = useState<ResultadoAnalisis | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [insp, setInsp] = useState<InspeccionArchivo | null>(null);
  const [cfgArchivo, setCfgArchivo] = useState<ConfigArchivo | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [analizado, setAnalizado] = useState(false);

  const set = useCallback(<K extends keyof Params>(k: K, v: Params[K]) => setParams((p) => ({ ...p, [k]: v })), []);

  const restablecerFiltros = useCallback(() => {
    setParams((p) => ({
      ...p,
      ...PARAMS_ESTANDAR,
    }));
  }, []);

  useEffect(() => {
    if (cargada) {
      setParams((p) => ({
        ...p,
        notch: cfg.notchHz,
        fmin: cfg.fmin,
        fmax: cfg.fmax,
        nperseg: cfg.nperseg,
        ica: cfg.usarIca,
      }));
      setSujeto(cfg.sujeto);
    }
  }, [cargada, cfg]);

  useEffect(() => {
    fetch("/api/sujetos", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { sujetos: InfoSujetoApi[] }) => setSujetos(j.sujetos))
      .catch(() => setSujetos([]));
  }, []);

  /* Análisis PhysioNet (con debounce) */
  const pk = JSON.stringify([
    sujeto,
    params.canal,
    params.notch,
    params.fmin,
    params.fmax,
    params.nperseg,
    params.nfft,
    params.solape,
    params.fmaxEsp,
    params.ica,
    params.cond,
  ]);
  useEffect(() => {
    if (fuente !== "physionet") return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setCargando(true);
      setError(null);
      try {
        const q = new URLSearchParams({
          canal: params.canal,
          notch: String(params.notch),
          fmin: String(params.fmin),
          fmax: String(params.fmax),
          nperseg: String(params.nperseg),
          nfft: String(params.nfft),
          solape: String(params.solape),
          fmaxEsp: String(params.fmaxEsp),
          ica: params.ica ? "1" : "0",
          cond: params.cond,
          partes: "todo",
        });
        const r = await fetch(`/api/eeg/${sujeto}?${q}`, { signal: ctrl.signal, cache: "no-store" });
        const j = (await r.json()) as ResultadoAnalisis & { error?: string };
        if (!r.ok) throw new Error(j.error ?? "Error al procesar");
        setRes(j);
        ponerTelemetria({ fuente: j.fuente.descripcion, fs: j.fs });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError((e as Error).message);
      } finally {
        setCargando(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fuente, pk]);

  /* Archivo subido */
  const subir = async (file: File) => {
    setLeyendo(true);
    setError(null);
    setRes(null);
    setAnalizado(false);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const j = (await r.json()) as InspeccionArchivo & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "No se pudo leer el archivo");
      setInsp(j);
      setCfgArchivo(configInicial(j));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLeyendo(false);
    }
  };

  const cambiarHoja = async (hoja: string) => {
    if (!insp) return;
    const r = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archivoId: insp.archivoId, hoja, inspeccionar: true }),
    });
    const j = (await r.json()) as InspeccionArchivo & { error?: string };
    if (!r.ok) return setError(j.error ?? "Error al leer la hoja");
    setInsp(j);
    setCfgArchivo({ ...configInicial(j), hoja });
    setAnalizado(false);
  };

  const analizarArchivo = useCallback(async () => {
    if (!insp || !cfgArchivo) return;
    setCargando(true);
    setError(null);
    try {
      const body = {
        archivoId: insp.archivoId,
        hoja: cfgArchivo.hoja,
        canales: cfgArchivo.canales,
        columnaTiempo: cfgArchivo.columnaTiempo,
        columnaEtiqueta: cfgArchivo.columnaEtiqueta,
        fs: cfgArchivo.fs,
        escala: cfgArchivo.escala,
        notchHz: params.notch,
        fmin: params.fmin,
        fmax: params.fmax,
        nperseg: params.nperseg,
        nfft: params.nfft,
        solape: params.solape,
        fmaxEspectrograma: params.fmaxEsp,
        canalEspectrograma: params.canalEsp,
        tramoA: params.usarTramos ? params.tramoA : null,
        tramoB: params.usarTramos ? params.tramoB : null,
      };
      const r = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = (await r.json()) as ResultadoAnalisis & { error?: string };
      if (!r.ok) throw new Error(j.error ?? "Error de análisis");
      setRes(j);
      setAnalizado(true);
      ponerTelemetria({ fuente: j.fuente.descripcion, fs: j.fs });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, [insp, cfgArchivo, params, ponerTelemetria]);

  const ak = JSON.stringify([
    params.notch,
    params.fmin,
    params.fmax,
    params.nperseg,
    params.nfft,
    params.solape,
    params.fmaxEsp,
    params.canalEsp,
    params.usarTramos,
    params.tramoA,
    params.tramoB,
  ]);
  useEffect(() => {
    if (fuente !== "archivo" || !analizado) return;
    const t = setTimeout(() => void analizarArchivo(), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ak]);

  const contexto = useMemo(() => (res ? contextoDesde(res, vistaCondicion) : null), [res, vistaCondicion]);
  const canalesPhysio = res?.fuente.tipo === "physionet" ? res.canalesDisponibles : CANALES_COMUNES;
  const mostrarPaneles =
    res &&
    ((fuente === "physionet" && res.fuente.tipo === "physionet") ||
      (fuente === "archivo" && res.fuente.tipo === "archivo"));

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          Datos · Explorador y analizador espectral universal
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          Dominio del tiempo, frecuencia (FFT / PSD Welch) y tiempo-frecuencia (STFT) de PhysioNet o de tus propios archivos.
        </p>
      </div>

      <Tarjeta className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["physionet", "Dataset PhysioNet (S001–S020)"],
              ["archivo", "Subir archivo CSV / Excel / EDF"],
            ] as const
          ).map(([id, et]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFuente(id);
                setPestana(id === "archivo" && pestana === "comparacion" ? "espectro" : pestana);
              }}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm",
                fuente === id ? "border-brand bg-brand/12 text-brand" : "border-line text-muted hover:bg-soft",
              )}
            >
              {et}
            </button>
          ))}
          {cargando && (
            <span className="ml-2 flex items-center gap-1.5 text-xs text-muted">
              <Loader2 size={14} className="animate-spin text-brand" /> Procesando…
            </span>
          )}
        </div>

        {fuente === "physionet" && (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Campo etiqueta="Sujeto">
                <Selector value={sujeto} onChange={(e) => setSujeto(e.target.value)} className="w-full">
                  {(sujetos.length ? sujetos : [{ id: "S001" } as InfoSujetoApi]).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id}
                      {s.embebido ? " (embebido)" : ""}
                    </option>
                  ))}
                </Selector>
              </Campo>

              <Campo etiqueta="Canal">
                <Selector value={params.canal} onChange={(e) => set("canal", e.target.value)} className="w-full">
                  {canalesPhysio.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Selector>
              </Campo>

              <Campo etiqueta="Condición ocular a visualizar">
                <Selector
                  value={vistaCondicion}
                  onChange={(e) => {
                    const v = e.target.value as VistaCondicion;
                    setVistaCondicion(v);
                    if (v === "R01" || v === "R02") set("cond", v);
                  }}
                  className="w-full"
                  aria-label="Condición ocular"
                >
                  <option value="ambos">Comparar ambos (R01 vs R02)</option>
                  <option value="R01">Solo Ojos abiertos (R01)</option>
                  <option value="R02">Solo Ojos cerrados (R02)</option>
                </Selector>
              </Campo>

              <div className="flex items-end pb-1">
                <Interruptor
                  activo={params.ica}
                  onCambio={(v) => set("ica", v)}
                  etiqueta="Limpiar parpadeos con FastICA"
                />
              </div>
            </div>

            {/* Conmutador visual rápido de condición ocular */}
            <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
              <span className="text-xs font-medium text-muted">Vista rápida:</span>
              <button
                type="button"
                onClick={() => setVistaCondicion("ambos")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  vistaCondicion === "ambos"
                    ? "border-brand bg-brand/12 text-brand"
                    : "border-line text-muted hover:bg-soft hover:text-fg",
                )}
              >
                <GitCompare size={13} /> Ambos (R01 + R02)
              </button>
              <button
                type="button"
                onClick={() => {
                  setVistaCondicion("R01");
                  set("cond", "R01");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  vistaCondicion === "R01"
                    ? "border-abiertos bg-abiertos/15 text-abiertos"
                    : "border-line text-muted hover:bg-soft hover:text-fg",
                )}
              >
                <Eye size={13} /> Ojos abiertos (R01)
              </button>
              <button
                type="button"
                onClick={() => {
                  setVistaCondicion("R02");
                  set("cond", "R02");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  vistaCondicion === "R02"
                    ? "border-cerrados bg-cerrados/15 text-cerrados"
                    : "border-line text-muted hover:bg-soft hover:text-fg",
                )}
              >
                <EyeOff size={13} /> Ojos cerrados (R02)
              </button>
            </div>
          </div>
        )}
      </Tarjeta>

      {fuente === "archivo" && (
        <>
          {!insp && <ZonaCarga onArchivo={(f) => void subir(f)} cargando={leyendo} />}
          {insp && cfgArchivo && (
            <>
              <div className="flex justify-end">
                <Boton
                  tamano="sm"
                  onClick={() => {
                    setInsp(null);
                    setCfgArchivo(null);
                    setRes(null);
                    setAnalizado(false);
                  }}
                >
                  Subir otro archivo
                </Boton>
              </div>
              <PanelArchivo
                inspeccion={insp}
                config={cfgArchivo}
                onConfig={setCfgArchivo}
                onCambiarHoja={(h) => void cambiarHoja(h)}
                onAnalizar={() => void analizarArchivo()}
                analizando={cargando}
              />
            </>
          )}
        </>
      )}

      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta
          sub="Se recalcula en vivo al mover cualquier control"
          derecha={
            <Boton tamano="sm" onClick={restablecerFiltros} title="Restablecer a Notch 60 Hz · BP 1–40 Hz · Welch 256">
              <RotateCcw size={13} /> Restablecer filtros
            </Boton>
          }
        >
          Filtrado y parámetros espectrales
        </TituloTarjeta>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Campo etiqueta="Notch">
            <Selector
              value={params.notch}
              onChange={(e) => set("notch", Number(e.target.value) as 0 | 50 | 60)}
              className="w-full"
            >
              <option value={0}>Desactivado</option>
              <option value={50}>50 Hz</option>
              <option value={60}>60 Hz</option>
            </Selector>
          </Campo>
          <Deslizador
            etiqueta="Pasabanda: mínimo"
            valor={params.fmin}
            min={0.1}
            max={20}
            paso={0.1}
            decimales={1}
            unidad=" Hz"
            onCambio={(v) => set("fmin", Math.min(v, params.fmax - 1))}
          />
          <Deslizador
            etiqueta="Pasabanda: máximo"
            valor={params.fmax}
            min={10}
            max={79}
            onCambio={(v) => set("fmax", Math.max(v, params.fmin + 1))}
            unidad=" Hz"
          />
          <Deslizador
            etiqueta="Welch nperseg"
            valor={params.nperseg}
            min={32}
            max={1024}
            paso={32}
            onCambio={(v) => set("nperseg", v)}
            unidad=" muestras"
          />
          <div className="rounded-lg border border-line/70 bg-soft/50 px-3 py-2 text-xs text-muted">
            Nyquist fN = <b className="num text-ok">{res ? res.fn.toFixed(1) : "—"} Hz</b>
            <br />
            Δf Welch ={" "}
            <b className="num text-fg">
              {res ? (res.fs / Math.min(params.nperseg, res.series[0]?.muestras ?? params.nperseg)).toFixed(2) : "—"} Hz
            </b>
          </div>
        </div>
      </Tarjeta>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}

      {mostrarPaneles && res && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="max-w-full overflow-x-auto pb-1">
              <Pestanas<Pestana>
                className="flex-nowrap"
                activa={pestana}
                onCambio={setPestana}
                pestanas={[
                  { id: "tiempo", etiqueta: "Señal temporal", icono: <AudioWaveform size={15} /> },
                  { id: "espectro", etiqueta: "Espectro (FFT / PSD)", icono: <BarChart3 size={15} /> },
                  { id: "tf", etiqueta: "Tiempo-frecuencia", icono: <Layers size={15} /> },
                  { id: "mapa", etiqueta: "Mapa cerebral", icono: <Brain size={15} /> },
                  ...(fuente === "physionet"
                    ? [{ id: "comparacion" as const, etiqueta: "Comparación CSV", icono: <GitCompare size={15} /> }]
                    : []),
                ]}
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Insignia color="ok">{res.fuente.descripcion}</Insignia>
              <span className="num text-muted">fs {res.fs} Hz</span>
            </div>
          </div>

          {pestana === "tf" && (
            <Tarjeta className="p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Campo etiqueta="Tamaño de ventana NFFT">
                  <Selector value={params.nfft} onChange={(e) => set("nfft", Number(e.target.value))} className="w-full">
                    {[32, 64, 128, 256, 512, 1024, 2048].map((n) => (
                      <option key={n} value={n}>
                        {n} muestras
                      </option>
                    ))}
                  </Selector>
                </Campo>
                <Deslizador
                  etiqueta="Solapamiento"
                  valor={Math.round(params.solape * 100)}
                  min={0}
                  max={95}
                  paso={5}
                  onCambio={(v) => set("solape", v / 100)}
                  unidad=" %"
                />
                <Deslizador
                  etiqueta="Frecuencia máxima"
                  valor={params.fmaxEsp}
                  min={10}
                  max={80}
                  paso={5}
                  onCambio={(v) => set("fmaxEsp", v)}
                  unidad=" Hz"
                />
                {fuente === "physionet" ? (
                  <Campo etiqueta="Condición en espectrograma">
                    <Selector
                      value={vistaCondicion}
                      onChange={(e) => setVistaCondicion(e.target.value as VistaCondicion)}
                      className="w-full"
                    >
                      <option value="ambos">Ambos (R01 y R02 lado a lado)</option>
                      <option value="R01">Ojos abiertos (R01)</option>
                      <option value="R02">Ojos cerrados (R02)</option>
                    </Selector>
                  </Campo>
                ) : (
                  <Campo etiqueta="Canal">
                    <Selector
                      value={params.canalEsp ?? res.espectrograma?.serieId ?? ""}
                      onChange={(e) => set("canalEsp", e.target.value)}
                      className="w-full"
                    >
                      {res.series.map((s) => (
                        <option key={s.id} value={s.canal}>
                          {s.canal}
                        </option>
                      ))}
                    </Selector>
                  </Campo>
                )}
              </div>
            </Tarjeta>
          )}

          {pestana === "espectro" && fuente === "archivo" && (
            <Tarjeta className="p-4 sm:p-5">
              <div className="flex flex-wrap items-end gap-4">
                <Interruptor
                  activo={params.usarTramos}
                  onCambio={(v) => set("usarTramos", v)}
                  etiqueta="Comparar dos tramos temporales (s)"
                />
                {params.usarTramos && (
                  <>
                    <Campo etiqueta="Tramo A (inicio, fin)" className="w-44">
                      <div className="flex gap-1">
                        <Entrada
                          type="number"
                          step="any"
                          value={params.tramoA[0]}
                          onChange={(e) => set("tramoA", [Number(e.target.value), params.tramoA[1]])}
                        />
                        <Entrada
                          type="number"
                          step="any"
                          value={params.tramoA[1]}
                          onChange={(e) => set("tramoA", [params.tramoA[0], Number(e.target.value)])}
                        />
                      </div>
                    </Campo>
                    <Campo etiqueta="Tramo B (inicio, fin)" className="w-44">
                      <div className="flex gap-1">
                        <Entrada
                          type="number"
                          step="any"
                          value={params.tramoB[0]}
                          onChange={(e) => set("tramoB", [Number(e.target.value), params.tramoB[1]])}
                        />
                        <Entrada
                          type="number"
                          step="any"
                          value={params.tramoB[1]}
                          onChange={(e) => set("tramoB", [params.tramoB[0], Number(e.target.value)])}
                        />
                      </div>
                    </Campo>
                    {res.meta?.tramosEtiquetados.length ? (
                      <div className="text-xs text-muted">
                        Tramos por etiqueta:{" "}
                        {res.meta.tramosEtiquetados.slice(0, 6).map((t, i) => (
                          <button
                            key={i}
                            type="button"
                            className="num mx-1 rounded border border-line px-1.5 py-0.5 hover:bg-soft"
                            onClick={() => set(i % 2 === 0 ? "tramoA" : "tramoB", [t.inicioS, t.finS])}
                          >
                            {t.etiqueta} {t.inicioS.toFixed(1)}–{t.finS.toFixed(1)}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </Tarjeta>
          )}

          {pestana === "tiempo" && <PanelTiempo r={res} vista={vistaCondicion} />}
          {pestana === "espectro" && <PanelEspectro r={res} vista={vistaCondicion} />}
          {pestana === "tf" && <PanelTiempoFrecuencia r={res} vista={vistaCondicion} />}
          {pestana === "mapa" && <PanelMapa r={res} vista={vistaCondicion} />}
          {pestana === "comparacion" && <PanelComparacion r={res} />}

          {res.ica && fuente === "physionet" && (
            <p className="text-xs text-muted">
              FastICA:{" "}
              {res.ica.componentes.length
                ? `componente(s) de parpadeo ${res.ica.componentes.map((c, i) => `IC${c + 1} (r con Fp = ${res.ica?.correlaciones[i]})`).join(", ")} eliminado(s)`
                : "sin componentes de parpadeo detectados"}{" "}
              · {res.ica.iteraciones} iteraciones ({res.ica.convergio ? "convergió" : "máx. iteraciones"}).
            </p>
          )}
          {res.meta && fuente === "archivo" && (
            <p className="text-xs text-muted">
              fs: {res.meta.fsOrigen} · escala {res.meta.escala} · {res.meta.nInterpolados} valores NaN interpolados · fN ={" "}
              {res.fn.toFixed(2)} Hz
            </p>
          )}

          <Tarjeta className="p-4 sm:p-5">
            <TituloTarjeta sub="Envía las métricas numéricas reales de la condición seleccionada al panel lateral empujable de IA">
              Interpretación asistida
            </TituloTarjeta>
            <InterpretadorIA contexto={contexto} />
          </Tarjeta>
        </>
      )}
      {!mostrarPaneles && !error && fuente === "physionet" && (
        <Tarjeta>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Loader2 size={16} className="animate-spin text-brand" /> Procesando EEG real de PhysioNet…
          </p>
        </Tarjeta>
      )}
      {!mostrarPaneles && fuente === "archivo" && insp && !res && (
        <p className="text-sm text-muted">Configura el archivo y pulsa «Analizar señal».</p>
      )}
    </div>
  );
}
