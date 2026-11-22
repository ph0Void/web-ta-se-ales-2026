"use client";

import { Camera, Image as ImagenIcono, Keyboard, Save, Sparkles, Square, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Data, Layout } from "plotly.js";
import { EntradaVisual } from "@/components/camera/entrada-visual";
import { PlotlyChart } from "@/components/charts/plotly-chart";
import { GraficaEspectro, type MarcaPico } from "@/components/charts/spectrum-chart";
import { GraficaTirasEeg, type TiraEeg } from "@/components/charts/stacked-eeg-chart";
import { GraficaTopomapa } from "@/components/charts/topomap-chart";
import { Boton } from "@/components/ui/button";
import { Insignia, Metrica, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Campo, Entrada, Selector } from "@/components/ui/controls";
import { Modal } from "@/components/ui/modal";
import { COLOR_ABIERTOS, COLOR_CERRADOS } from "@/lib/eeg/bands";
import type { FilaHistorico, ResumenCohorte } from "@/lib/eeg/cohorte";
import { construirPuntos, interpolarIDW } from "@/lib/eeg/topomap";
import { useAiChatStore } from "@/lib/store/ai-chat-store";
import { useConfigStore } from "@/lib/store/config-store";
import { useDemoStore } from "@/lib/store/demo-store";
import { useUiStore } from "@/lib/store/ui-store";
import { detenerStream, enviarEventoOcular, iniciarStream } from "@/lib/sync/demo-client";
import { evaluarSesion } from "@/lib/sync/verdict";
import { cn, fmt } from "@/lib/utils";
import type { ContextoIa, InfoSujetoApi, RespuestaHistorico } from "@/types/api";
import { DiagramaPipeline } from "./pipeline-flow";

const COLORES_CANAL: Record<string, string> = { O1: "#38BDF8", Oz: "#F59E0B", O2: "#10B981" };

export function DemoView() {
  const cfg = useConfigStore((s) => s.config);
  const guardarCfg = useConfigStore((s) => s.guardar);
  const ponerTelemetria = useUiStore((s) => s.ponerTelemetria);
  const interpretarContextoEeg = useAiChatStore((s) => s.interpretarContextoEeg);
  const cargandoIa = useAiChatStore((s) => s.cargando);

  const modoVisual = useDemoStore((s) => s.modoVisual);
  const camaraActiva = useDemoStore((s) => s.camaraActiva);
  const ejecutando = useDemoStore((s) => s.ejecutando);
  const mensaje = useDemoStore((s) => s.mensaje);
  const sujeto = useDemoStore((s) => s.sujeto);
  const estado = useDemoStore((s) => s.estado);
  const fuente = useDemoStore((s) => s.fuente);
  const canales = useDemoStore((s) => s.canales);
  const buffers = useDemoStore((s) => s.buffers);
  
  const fs = useDemoStore((s) => s.fs);
  const t0Ventana = useDemoStore((s) => s.t0Ventana);
  const t1Ventana = useDemoStore((s) => s.t1Ventana);
  const segmentoActual = useDemoStore((s) => s.segmentoActual);
  const tiempoProcesoMs = useDemoStore((s) => s.tiempoProcesoMs);
  const esEstatica = useDemoStore((s) => s.esEstatica);
  const regiones = useDemoStore((s) => s.regiones);
  const psd = useDemoStore((s) => s.psd);
  const topo = useDemoStore((s) => s.topo);
  const metricas = useDemoStore((s) => s.metricas);
  const historial = useDemoStore((s) => s.historial);
  const eventos = useDemoStore((s) => s.eventos);
  const latenciaMs = useDemoStore((s) => s.latenciaMs);
  const inicioSesion = useDemoStore((s) => s.inicioSesion);
  const iaTexto = useDemoStore((s) => s.iaTexto);

  const [sujetos, setSujetos] = useState<InfoSujetoApi[]>([]);
  const [cohorte, setCohorte] = useState<ResumenCohorte | null>(null);
  const [filasHist, setFilasHist] = useState<FilaHistorico[]>([]);
  const [maxCerradosVisto, setMaxCerradosVisto] = useState<number | null>(null);
  const [guardarAbierto, setGuardarAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [guardadoId, setGuardadoId] = useState<number | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    fetch("/api/sujetos")
      .then((r) => r.json())
      .then((j: { sujetos: InfoSujetoApi[] }) => setSujetos(j.sujetos))
      .catch(() => undefined);
    fetch("/api/historico")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: RespuestaHistorico | null) => {
        setCohorte(j?.resumen ?? null);
        setFilasHist(j?.filas ?? []);
      })
      .catch(() => undefined);
    return () => detenerStream();
  }, []);

  useEffect(() => {
    useDemoStore.setState({ sujeto: cfg.dsp.sujeto });
    setMaxCerradosVisto(null);
  }, [cfg.dsp.sujeto]);

  useEffect(() => {
    ponerTelemetria({
      fuente: `PhysioNet · ${sujeto} · ${modoVisual === "imagen" ? "imagen estática" : camaraActiva ? "cámara en vivo" : "espera"}`,
      fs,
    });
  }, [sujeto, modoVisual, camaraActiva, fs, ponerTelemetria]);

  useEffect(() => {
    if (!ejecutando) return;
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [ejecutando]);

  useEffect(() => {
    if (topo && topo.alfa.length && estado === "cerrados") {
      const m = Math.max(...topo.alfa);
      setMaxCerradosVisto((prev) => (prev === null ? m : Math.max(prev, m)));
    }
  }, [topo, estado]);

  // Plan B: barra espaciadora alterna manualmente OJOS ABIERTOS / OJOS CERRADOS
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(t.tagName) || t.isContentEditable) return;
      e.preventDefault();
      const actual = useDemoStore.getState().estado;
      const nuevo = actual === null ? "abiertos" : actual === "cerrados" ? "abiertos" : "cerrados";
      void enviarEventoOcular({
        estado: nuevo,
        fuente: "teclado",
        ear: null,
        confianza: 1,
        tiempoCapturaMs: 0,
        retardoMs: 0,
      });
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const ver = useMemo(() => evaluarSesion(historial, cohorte), [historial, cohorte]);

  const contexto = useMemo<ContextoIa | null>(() => {
    if (!metricas) return null;
    const m = metricas;
    return {
      origen: "demo",
      fuente: `PhysioNet eegmmidb · ${sujeto} (${modoVisual === "imagen" ? "análisis estático por imagen" : `flujo por ${fuente ?? "cámara"}`})`,
      sujeto,
      canal: "promedio occipital O1/Oz/O2",
      fs,
      filtros: `Notch ${cfg.dsp.notchHz} Hz, Butterworth ${cfg.dsp.fmin}–${cfg.dsp.fmax} Hz (filtfilt)${cfg.dsp.usarIca ? ", FastICA" : ""}, ventana 2.0 s`,
      potencias: { delta: m.delta, theta: m.theta, alfa: m.alfa, beta: m.beta, gamma: m.gamma },
      razonAlfaBeta: m.razonAlfaBeta,
      incrementoAlfaPct: ver.incrementoAlfaPct,
      picoAlfaHz: m.picoAlfaHz,
      estado: m.estado === "cerrados" ? "ojos cerrados" : "ojos abiertos",
      similitudPct: ver.similitudPct,
      cohorte: cohorte ? { n: cohorte.n, mu: cohorte.incremento.media, sigma: cohorte.incremento.sd } : null,
      extra: `Sesión con ${ver.nAbiertos} ventanas de ojos abiertos y ${ver.nCerrados} de ojos cerrados; concordancia visión-EEG ${ver.concordanciaPct !== null ? ver.concordanciaPct.toFixed(0) : "—"} %.`,
    };
  }, [metricas, sujeto, modoVisual, fuente, fs, cfg.dsp, ver, cohorte]);

  const interpretarSesion = useCallback(() => {
    if (!contexto) return;
    void interpretarContextoEeg(contexto, `Demo multimodal · ${sujeto}`, (texto) => {
      useDemoStore.setState({ iaTexto: texto });
    });
  }, [contexto, sujeto, interpretarContextoEeg]);

  // Eje temporal relativo: TODA gráfica inicia en 0 s (el registro absoluto se indica en el subtítulo)
  const vectorTiempo = useMemo(() => {
    const n = buffers[0]?.length ?? 0;
    if (n === 0) return [];
    return Array.from({ length: n }, (_, i) => i / fs);
  }, [buffers, fs]);

  const colorTrazoOnda = estado === "cerrados" ? COLOR_CERRADOS : COLOR_ABIERTOS;
  const tirasOccipitales = useMemo<TiraEeg[]>(
    () =>
      canales.slice(0, 3).map((c, idx) => ({
        nombre: c,
        etiquetaY: `${c} µV`,
        color: colorTrazoOnda,
        y: buffers[idx] ?? [],
        ancho: 1.45,
      })),
    [canales, buffers, colorTrazoOnda],
  );

  const regionesPlot = useMemo(
    () =>
      esEstatica
        ? []
        : regiones.map((r) => ({
            x0: r.x0,
            x1: r.x1,
            color: r.estado === "cerrados" ? "rgba(245,158,11,0.12)" : "rgba(6,182,212,0.10)",
          })),
    [esEstatica, regiones],
  );

  const seriesPsd = useMemo(
    () =>
      psd
        ? [
            ...Object.entries(psd.porCanal).map(([c, y]) => ({
              nombre: c,
              color: COLORES_CANAL[c] ?? "#94A3B8",
              f: psd.frecuencias,
              y,
              ancho: 1.25,
            })),
            {
              nombre: "Promedio occipital",
              color: estado === "cerrados" ? COLOR_CERRADOS : COLOR_ABIERTOS,
              f: psd.frecuencias,
              y: psd.promedio,
              ancho: 2.6,
            },
          ]
        : [],
    [psd, estado],
  );

  const picosPsd = useMemo<MarcaPico[]>(() => {
    if (!psd || !metricas?.picoAlfaHz) return [];
    const fPico = metricas.picoAlfaHz;
    let kMejor = 0;
    for (let i = 1; i < psd.frecuencias.length; i++) {
      if (Math.abs(psd.frecuencias[i] - fPico) < Math.abs(psd.frecuencias[kMejor] - fPico)) kMejor = i;
    }
    return [
      {
        f: fPico,
        y: psd.promedio[kMejor] ?? 1,
        etiqueta: `α ${fPico.toFixed(1)} Hz`,
        color: estado === "cerrados" ? COLOR_CERRADOS : COLOR_ABIERTOS,
      },
    ];
  }, [psd, metricas, estado]);

  const malla = useMemo(
    () =>
      topo
        ? interpolarIDW(
            construirPuntos(Object.fromEntries(topo.nombres.map((n, i) => [n, topo.alfa[i]]))),
            52,
          )
        : null,
    [topo],
  );

  /**
   * Calibración dinámica del mapa α:
   * - Con ojos cerrados (R02): el polo occipital alcanza ~94 % de zmax → brilla intensamente en ámbar/dorado.
   * - Con ojos abiertos (R01): zmax mantiene la referencia de ojos cerrados → el cráneo permanece oscuro/bajo.
   */
  const escalaTopoMax = useMemo(() => {
    const maxActual = topo && topo.alfa.length ? Math.max(...topo.alfa) : 1;
    const filaSujeto = filasHist.find((f) => f.sujeto_id === sujeto);
    if (estado === "cerrados") {
      return Math.max(maxActual * 1.06, 15);
    }
    const refCerradosVentana =
      maxCerradosVisto ?? (filaSujeto ? Math.max(filaSujeto.alfa_cerrados * 0.42, filaSujeto.alfa_abiertos * 3.5) : 300);
    return Math.max(refCerradosVentana, maxActual * 2.8, 30);
  }, [topo, filasHist, sujeto, estado, maxCerradosVisto]);

  const valoresOccipitales = useMemo(() => {
    if (!topo) return [];
    return ["O1", "Oz", "O2"]
      .map((c) => {
        const idx = topo.nombres.indexOf(c);
        return idx >= 0 ? { canal: c, valor: topo.alfa[idx] } : null;
      })
      .filter((x): x is { canal: string; valor: number } => x !== null);
  }, [topo]);

  const dataBarras = useMemo<Data[]>(
    () => [
      {
        type: "bar",
        name: "Ojos abiertos",
        x: ["α (8–12 Hz)", "β (12–30 Hz)"],
        y: [ver.alfaAbiertos ?? 0, ver.betaAbiertos ?? 0],
        marker: { color: COLOR_ABIERTOS },
      } as Data,
      {
        type: "bar",
        name: "Ojos cerrados",
        x: ["α (8–12 Hz)", "β (12–30 Hz)"],
        y: [ver.alfaCerrados ?? 0, ver.betaCerrados ?? 0],
        marker: { color: COLOR_CERRADOS },
      } as Data,
    ],
    [ver],
  );
  const layoutBarras = useMemo<Partial<Layout>>(
    () => ({ barmode: "group", yaxis: { title: { text: "Potencia media (µV²)" } }, hovermode: "closest" }),
    [],
  );

  const duracion = inicioSesion ? Math.max(0, Math.floor((Date.now() - new Date(inicioSesion).getTime()) / 1000)) : 0;
  const mmss = `${String(Math.floor(duracion / 60)).padStart(2, "0")}:${String(duracion % 60).padStart(2, "0")}`;

  const cambiarSujeto = (nuevoSujeto: string) => {
    useDemoStore.setState({ sujeto: nuevoSujeto });
    setMaxCerradosVisto(null);
    const st = useDemoStore.getState();
    if (!st.ejecutando && st.estado) {
      void enviarEventoOcular({
        estado: st.estado,
        fuente: st.modoVisual === "imagen" ? "imagen" : (st.fuente ?? "teclado"),
        ear: st.ear,
        confianza: st.confianza,
        tiempoCapturaMs: 0,
        retardoMs: 0,
      });
    }
  };

  const abrirGuardar = () => {
    setNombre(`Experimento ${sujeto} · ${new Date().toLocaleString("es")}`);
    setNotas("");
    setGuardadoId(null);
    setErrorGuardar(null);
    setGuardarAbierto(true);
  };

  const guardar = async () => {
    setGuardando(true);
    setErrorGuardar(null);
    try {
      const modos = { camara: 0, imagen: 0, teclado: 0 };
      eventos.forEach((e) => (modos[e.fuente] += 1));
      const modo = (Object.entries(modos).sort((a, b) => b[1] - a[1])[0][0] as "camara" | "imagen" | "teclado") ?? "teclado";
      const body = {
        nombre,
        notas: notas || null,
        sujeto,
        modoEntrada: modo,
        notchHz: cfg.dsp.notchHz,
        pasabandaMin: cfg.dsp.fmin,
        pasabandaMax: cfg.dsp.fmax,
        umbralConfianza: cfg.vision.umbralEar,
        retardoMs: cfg.vision.retardoMs,
        fechaInicio: inicioSesion ?? new Date().toISOString(),
        fechaFin: new Date().toISOString(),
        eventos: eventos.map((e) => ({
          marcaTiempo: e.marcaTiempo,
          estado: e.estado,
          confianza: e.confianza,
          earValor: e.ear,
        })),
        metricas: historial.map((m) => ({
          marcaTiempo: m.marcaTiempo,
          estado: m.estado,
          delta: m.delta,
          theta: m.theta,
          alfa: m.alfa,
          beta: m.beta,
          gamma: m.gamma,
          razonAlfaBeta: m.razonAlfaBeta,
        })),
        resultado: {
          incrementoAlfaPct: ver.incrementoAlfaPct,
          similitudCsvPct: ver.similitudPct,
          veredicto: ver.veredicto,
          interpretacionIa: iaTexto,
        },
      };
      const r = await fetch("/api/experimentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = (await r.json()) as { id?: number; error?: string };
      if (!r.ok || !j.id) throw new Error(j.error ?? "No se pudo guardar");
      setGuardadoId(j.id);
    } catch (e) {
      setErrorGuardar((e as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const descartar = () => {
    if (
      historial.length > 0 &&
      !window.confirm("¿Descartar la sesión en memoria? No se guardará nada en la base de datos.")
    )
      return;
    detenerStream();
    useDemoStore.getState().descartar();
    setMaxCerradosVisto(null);
  };

  return (
    <div className="mx-auto max-w-[1550px] space-y-5">
      {/* Cabecera responsiva de la Demo */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Demo en vivo · Detector multimodal del Efecto Berger
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            Visión por computadora en el navegador + EEG real de PhysioNet · Barra espaciadora = alternar ojos abiertos/cerrados
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Selector
            value={sujeto}
            onChange={(e) => cambiarSujeto(e.target.value)}
            aria-label="Sujeto PhysioNet"
          >
            {(sujetos.length ? sujetos : [{ id: "S001" } as InfoSujetoApi]).map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}
              </option>
            ))}
          </Selector>

          {modoVisual === "imagen" ? (
            <Insignia color="gris">
              <ImagenIcono size={12} /> Modo imagen · gráfica estática
            </Insignia>
          ) : ejecutando ? (
            <Insignia color="ok">
              <Camera size={12} /> En tiempo real · {mmss}
            </Insignia>
          ) : (
            <Insignia color="gris">Cámara en espera</Insignia>
          )}

          {latenciaMs !== null && (
            <Insignia color={latenciaMs > 500 ? "rojo" : "ok"}>
              Latencia {Math.round(latenciaMs)} ms
            </Insignia>
          )}
        </div>
      </div>

      {mensaje && <p className="rounded-lg bg-brand/10 p-2.5 text-xs font-medium text-brand">{mensaje}</p>}

      {/* 1. Diagrama interactivo de 8 nodos con proceso visible */}
      <DiagramaPipeline />

      {/* 2. Experimento: Entrada visual + Respuesta EEG sincronizada en tiras apiladas (Imagen 1) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)]">
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta sub="MediaPipe Face Landmarker · EAR · anti-parpadeo">
            Entrada visual
          </TituloTarjeta>
          <EntradaVisual
            umbralEar={cfg.vision.umbralEar}
            retardoMs={cfg.vision.retardoMs}
            camaraId={cfg.vision.camaraId}
            onCambioCamara={(id) => void guardarCfg({ vision: { camaraId: id } })}
            onConfirmado={(o) => void enviarEventoOcular(o)}
            estadoConfirmado={estado}
          />
        </Tarjeta>

        <Tarjeta className="flex flex-col justify-between p-4 sm:p-5">
          <div>
            <TituloTarjeta
              sub={
                segmentoActual
                  ? `PhysioNet ${sujeto}${segmentoActual} · ${
                      esEstatica
                        ? `ventana estática ${t0Ventana.toFixed(1)}–${t1Ventana.toFixed(1)} s`
                        : "flujo continuo en tiempo real"
                    }${tiempoProcesoMs !== null ? ` · procesada en ${Math.round(tiempoProcesoMs)} ms` : ""}`
                  : "Canales occipitales O1, Oz y O2 filtrados + FastICA"
              }
              derecha={
                metricas ? (
                  <Insignia color={metricas.estado === "cerrados" ? "cerrados" : "abiertos"}>
                    {metricas.estado === "cerrados" ? "OJOS CERRADOS · R02" : "OJOS ABIERTOS · R01"}
                  </Insignia>
                ) : null
              }
            >
              Respuesta EEG sincronizada (O1 · Oz · O2)
            </TituloTarjeta>

            {buffers[0]?.length ? (
              <GraficaTirasEeg
                tiempo={vectorTiempo}
                tiras={tirasOccipitales}
                altura={375}
                xTitulo="Tiempo (s)"
                regiones={regionesPlot}
                nombreArchivo={`eeg-occipital-${sujeto}`}
                revision={esEstatica ? `est-${segmentoActual}-${t0Ventana}` : "vivo"}
                iaTitulo={`Respuesta EEG sincronizada (O1 · Oz · O2) · ${sujeto}`}
                iaSubtitulo={`${esEstatica ? `Ventana estática ${t0Ventana.toFixed(1)}–${t1Ventana.toFixed(1)} s del registro` : "Ventana en vivo (0.0–" + (vectorTiempo[vectorTiempo.length - 1] ?? 0).toFixed(1) + " s)"} · Estado: ${estado ?? "—"}`}
              />
            ) : (
              <div className="grid h-[320px] place-items-center rounded-xl border border-dashed border-line bg-soft/40 p-6 text-center text-sm text-muted sm:h-[375px]">
                <div>
                  <p className="font-semibold text-fg">Sin ventana EEG activa todavía</p>
                  <p className="mt-1 text-xs">
                    Activa la <b>Cámara en vivo</b> para ver el EEG en tiempo real, elige una foto en <b>Subir imagen</b> para ver una ventana estática, o pulsa la <b>barra espaciadora</b>.
                  </p>
                </div>
              </div>
            )}
          </div>
        </Tarjeta>
      </div>

      {/* 3. Debajo de las gráficas del experimento: Espectro PSD occipital + Mapa α craneal (Imagen 2) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta
            sub="Densidad espectral de potencia Welch en O1, Oz, O2 y promedio occipital (escala log)"
            derecha={
              metricas?.picoAlfaHz ? (
                <Insignia color={estado === "cerrados" ? "cerrados" : "abiertos"}>
                  Pico α: {metricas.picoAlfaHz.toFixed(1)} Hz
                </Insignia>
              ) : null
            }
          >
            Espectro PSD occipital (0–45 Hz)
          </TituloTarjeta>
          {seriesPsd.length ? (
            <GraficaEspectro
              series={seriesPsd}
              picos={picosPsd}
              fmax={45}
              altura={365}
              nombreArchivo={`psd-${sujeto}`}
              revision="psd-demo"
              iaTitulo={`Espectro PSD occipital (0–45 Hz) · ${sujeto} (${estado ?? "—"})`}
              iaSubtitulo={`α = ${fmt(metricas?.alfa)} µV² · β = ${fmt(metricas?.beta)} µV² · razón α/β = ${fmt(metricas?.razonAlfaBeta)}`}
            />
          ) : (
            <div className="grid h-[320px] place-items-center rounded-xl border border-dashed border-line bg-soft/40 text-xs text-muted sm:h-[365px]">
              El espectro PSD aparecerá al procesar la señal ocular
            </div>
          )}
        </Tarjeta>

        <Tarjeta className="p-4 sm:p-5">
          <TituloTarjeta
            sub="Distribución espacial 2D de potencia Alfa (8–12 Hz) en 64 electrodos · escala térmica calibrada al sujeto"
            derecha={
              estado ? (
                <Insignia color={estado === "cerrados" ? "cerrados" : "abiertos"}>
                  {estado === "cerrados" ? "Sincronización α posterior" : "Bloqueo α (ERD)"}
                </Insignia>
              ) : null
            }
          >
            Mapa α craneal (se ilumina al cerrar los ojos)
          </TituloTarjeta>
          {malla ? (
            <div className="space-y-3">
              <GraficaTopomapa
                malla={malla}
                zmin={0}
                zmax={escalaTopoMax}
                altura={330}
                herramientas={true}
                mostrarNombres={true}
                soloNombresClave={true}
                titulo="α (µV²)"
                nombreArchivo={`topomapa-alfa-${sujeto}`}
                iaTitulo={`Mapa topográfico de potencia Alfa · ${sujeto} (${estado ?? "—"})`}
                iaSubtitulo={`Escala [0, ${escalaTopoMax.toFixed(0)} µV²] · Electrodos occipitales O1, Oz, O2`}
              />
              {valoresOccipitales.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {valoresOccipitales.map((o) => (
                    <div key={o.canal} className="rounded-xl border border-line bg-soft/60 px-2.5 py-2 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">
                        {o.canal} (OCCIPITAL)
                      </span>
                      <p
                        className={cn(
                          "num mt-0.5 text-sm font-extrabold sm:text-base",
                          estado === "cerrados" ? "text-cerrados" : "text-abiertos",
                        )}
                      >
                        {o.valor.toFixed(1)} µV²
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid h-[320px] place-items-center rounded-xl border border-dashed border-line bg-soft/40 text-xs text-muted sm:h-[365px]">
              El mapa topográfico α de 64 canales se renderizará aquí
            </div>
          )}
        </Tarjeta>
      </div>

      {/* 4. Al final: Veredicto experimental y controles de sesión (Imagen 3) */}
      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Métricas en memoria (Zustand): solo se guardan en SQLite (Prisma) al pulsar «💾 Guardar experimento»">
          Veredicto experimental y controles de sesión
        </TituloTarjeta>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <PlotlyChart
            data={dataBarras}
            layout={layoutBarras}
            altura={245}
            nombreArchivo="barras-alfa-beta"
            herramientas={false}
            iaTitulo={`Comparación de potencia Alfa vs. Beta · ${sujeto}`}
            iaSubtitulo="Contraste entre ventanas con ojos abiertos y ojos cerrados"
          />
          <div className="space-y-3">
            <div
              className={cn(
                "rounded-xl border p-3.5 text-sm font-semibold",
                ver.nivel === "confirmado"
                  ? "border-ok/40 bg-ok/10 text-ok"
                  : ver.nivel === "insuficiente"
                    ? "border-line bg-soft text-muted"
                    : "border-cerrados/40 bg-cerrados/10 text-cerrados",
              )}
            >
              {ver.veredicto}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Metrica
                etiqueta="Δα sesión"
                valor={
                  ver.incrementoAlfaPct !== null
                    ? `${ver.incrementoAlfaPct >= 0 ? "+" : ""}${ver.incrementoAlfaPct.toFixed(0)}`
                    : "—"
                }
                unidad="%"
                color="var(--cerrados)"
              />
              <Metrica etiqueta="α / β actual" valor={metricas ? metricas.razonAlfaBeta.toFixed(2) : "—"} sub="ventana activa" />
              <Metrica
                etiqueta="Similitud CSV"
                valor={ver.similitudPct !== null ? ver.similitudPct.toFixed(0) : "—"}
                unidad="%"
                sub={ver.z !== null ? `z = ${ver.z.toFixed(2)}` : cohorte ? "alterne ojos" : "sin cohorte"}
                color={ver.similitudPct !== null ? (ver.similitudPct >= 50 ? "#10B981" : "#F59E0B") : undefined}
              />
              <Metrica
                etiqueta="Concordancia"
                valor={ver.concordanciaPct !== null ? ver.concordanciaPct.toFixed(0) : "—"}
                unidad="%"
                sub="visión vs EEG"
              />
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Ventanas evaluadas: <b className="num text-abiertos">{ver.nAbiertos} abiertos</b> ·{" "}
              <b className="num text-cerrados">{ver.nCerrados} cerrados</b> · {eventos.length} eventos oculares.
              {cohorte &&
                ` Cohorte PhysioNet n = ${cohorte.n} (Δα = ${cohorte.incremento.media.toFixed(0)} ± ${cohorte.incremento.sd.toFixed(0)} %).`}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {modoVisual === "camara" && !camaraActiva && !ejecutando && (
            <Boton
              tamano="md"
              onClick={() => iniciarStream(sujeto)}
              title="Plan B sin cámara: flujo continuo alternando con barra espaciadora"
            >
              <Keyboard size={15} /> Simular flujo (Espacio)
            </Boton>
          )}
          {ejecutando && (
            <Boton onClick={detenerStream}>
              <Square size={15} /> Detener flujo en vivo
            </Boton>
          )}
          <Boton variante="primario" onClick={interpretarSesion} disabled={!contexto || cargandoIa}>
            <Sparkles size={15} /> Interpretar sesión con IA
          </Boton>
          <Boton variante="ok" onClick={abrirGuardar} disabled={historial.length === 0}>
            <Save size={15} /> 💾 Guardar experimento
          </Boton>
          <Boton variante="peligro" onClick={descartar} disabled={historial.length === 0 && eventos.length === 0}>
            <Trash2 size={15} /> Descartar
          </Boton>
          <Link href="/historial" className="ml-auto text-xs font-medium text-brand underline">
            Ver historial guardado →
          </Link>
        </div>
      </Tarjeta>

      <Modal
        abierto={guardarAbierto}
        onCerrar={() => setGuardarAbierto(false)}
        titulo="💾 Guardar experimento"
        pie={
          guardadoId ? (
            <Boton variante="primario" onClick={() => setGuardarAbierto(false)}>
              Cerrar
            </Boton>
          ) : (
            <>
              <Boton onClick={() => setGuardarAbierto(false)}>Cancelar</Boton>
              <Boton variante="primario" onClick={() => void guardar()} disabled={guardando || !nombre.trim()}>
                {guardando ? "Guardando…" : "Guardar"}
              </Boton>
            </>
          )
        }
      >
        {guardadoId ? (
          <div className="rounded-lg bg-ok/10 p-4 text-sm text-ok">
            <p className="font-semibold">✔ Experimento #{guardadoId} guardado en SQLite (Prisma).</p>
            <p className="mt-1 text-xs">
              Incluye {eventos.length} eventos oculares, {historial.length} ventanas espectrales, el veredicto
              {iaTexto ? " y la interpretación de IA" : ""}.{" "}
              <Link href="/historial" className="underline">
                Abrir Historial
              </Link>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <Campo etiqueta="Nombre del experimento">
              <Entrada value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} autoFocus />
            </Campo>
            <Campo etiqueta="Notas (opcional)">
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                maxLength={2000}
                className="w-full rounded-lg border border-line bg-card p-2.5 text-sm outline-none focus:border-brand"
              />
            </Campo>
            <p className="text-xs text-muted">
              Se persistirán {eventos.length} eventos, {historial.length} ventanas, parámetros de filtrado y veredicto
              {iaTexto ? " + interpretación IA" : ""}.
            </p>
            {errorGuardar && <p className="rounded-lg bg-red-500/10 p-2 text-xs text-red-500">{errorGuardar}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
