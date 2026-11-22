"use client";

import { Download, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Data, Layout } from "plotly.js";
import { InterpretadorIA } from "@/components/ai/interpretador-ia";
import { PlotlyChart } from "@/components/charts/plotly-chart";
import { GraficaTiempo } from "@/components/charts/time-chart";
import { Boton } from "@/components/ui/button";
import { Insignia, Metrica, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Entrada } from "@/components/ui/controls";
import { COLOR_ABIERTOS, COLOR_CERRADOS } from "@/lib/eeg/bands";
import { puntuacionZ, type ResumenCohorte } from "@/lib/eeg/cohorte";
import { cn, fmt } from "@/lib/utils";
import type { ContextoIa, ExperimentoDetalle, ExperimentoResumen, RespuestaHistorico } from "@/types/api";

const media = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

function Detalle({ id, cohorte, onEliminado }: { id: number; cohorte: ResumenCohorte | null; onEliminado: () => void }) {
  const [d, setD] = useState<ExperimentoDetalle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setD(null);
    setError(null);
    fetch(`/api/experimentos/${id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "Error");
        return j as ExperimentoDetalle;
      })
      .then(setD)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const guardarIa = useCallback(
    async (texto: string) => {
      await fetch(`/api/experimentos/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interpretacionIa: texto }) });
    },
    [id],
  );

  const serie = useMemo(() => {
    if (!d || d.metricas.length === 0) return null;
    const t0 = d.metricas[0].marcaTiempo;
    const x = d.metricas.map((m) => (m.marcaTiempo - t0) / 1000);
    const regiones: { x0: number; x1: number; color: string }[] = [];
    d.metricas.forEach((m, i) => {
      const color = m.estado === "cerrados" ? "rgba(245,158,11,0.14)" : "rgba(6,182,212,0.12)";
      const fin = i + 1 < x.length ? x[i + 1] : x[i] + 0.5;
      const ult = regiones[regiones.length - 1];
      if (ult && ult.color === color) ult.x1 = fin;
      else regiones.push({ x0: x[i], x1: fin, color });
    });
    return { x, regiones };
  }, [d]);

  const stats = useMemo(() => {
    if (!d) return null;
    const ab = d.metricas.filter((m) => m.estado === "abiertos");
    const ce = d.metricas.filter((m) => m.estado === "cerrados");
    return { ab, ce, alfaA: media(ab.map((m) => m.alfa)), alfaC: media(ce.map((m) => m.alfa)), betaA: media(ab.map((m) => m.beta)), betaC: media(ce.map((m) => m.beta)) };
  }, [d]);

  const dataBarras = useMemo<Data[]>(() => {
    if (!d) return [];
    const x = ["Cohorte μ (±σ)", `Exp #${d.id}`];
    const y = [cohorte?.incremento.media ?? 0, d.incrementoAlfaPct ?? 0];
    return [{ type: "bar", x, y, marker: { color: ["#64748B", COLOR_CERRADOS] }, error_y: { type: "data", array: [cohorte?.incremento.sd ?? 0, 0], visible: true }, hovertemplate: "%{y:.1f} %<extra>Δα</extra>" } as Data];
  }, [d, cohorte]);
  const layoutBarras = useMemo<Partial<Layout>>(() => ({ yaxis: { title: { text: "Δα (%)" } }, hovermode: "closest", showlegend: false }), []);

  const contexto = useMemo<ContextoIa | null>(() => {
    if (!d || !stats || d.metricas.length === 0) return null;
    const pot = (arr: typeof d.metricas) => ({ delta: media(arr.map((m) => m.delta)), theta: media(arr.map((m) => m.theta)), alfa: media(arr.map((m) => m.alfa)), beta: media(arr.map((m) => m.beta)), gamma: media(arr.map((m) => m.gamma)) });
    const a = stats.ab.length ? stats.ab : d.metricas;
    return {
      origen: "historial",
      fuente: `Experimento guardado «${d.nombre}» (${d.modoEntrada})`,
      sujeto: d.sujeto,
      canal: "promedio O1/Oz/O2",
      filtros: `Notch ${d.notchHz} Hz, Butterworth ${d.pasabandaMin}–${d.pasabandaMax} Hz, umbral EAR ${d.umbralConfianza}, retardo ${d.retardoMs} ms`,
      potencias: pot(a),
      potenciasB: stats.ce.length && stats.ab.length ? pot(stats.ce) : undefined,
      etiquetaA: stats.ab.length ? "Ojos abiertos" : "Sesión",
      etiquetaB: "Ojos cerrados",
      razonAlfaBeta: media(a.map((m) => m.razonAlfaBeta)),
      incrementoAlfaPct: d.incrementoAlfaPct,
      similitudPct: d.similitudCsvPct,
      cohorte: cohorte ? { n: cohorte.n, mu: cohorte.incremento.media, sigma: cohorte.incremento.sd } : null,
      extra: d.veredicto ?? undefined,
    };
  }, [d, stats, cohorte]);

  const eliminar = async () => {
    if (!d || !window.confirm(`¿Eliminar el experimento «${d.nombre}»?`)) return;
    await fetch(`/api/experimentos/${d.id}`, { method: "DELETE" });
    onEliminado();
  };

  if (error) return <Tarjeta><p className="text-sm text-red-500">{error}</p></Tarjeta>;
  if (!d || !stats) return <Tarjeta><p className="text-sm text-muted">Cargando detalle…</p></Tarjeta>;
  const z = cohorte && d.incrementoAlfaPct !== null ? puntuacionZ(d.incrementoAlfaPct, cohorte.incremento) : null;

  return (
    <div className="space-y-4">
      <Tarjeta>
        <TituloTarjeta
          sub={`${new Date(d.fechaInicio).toLocaleString("es")} · sujeto ${d.sujeto} · entrada: ${d.modoEntrada}`}
          derecha={
            <div className="flex flex-wrap gap-2">
              <a href={`/api/export/metricas?id=${d.id}`}><Boton tamano="sm"><Download size={14} /> CSV de métricas</Boton></a>
              <Boton tamano="sm" variante="peligro" onClick={() => void eliminar()}><Trash2 size={14} /> Eliminar</Boton>
            </div>
          }
        >
          #{d.id} · {d.nombre}
        </TituloTarjeta>
        {d.notas && <p className="mb-3 rounded-lg bg-soft p-2 text-sm">{d.notas}</p>}
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <Metrica etiqueta="Δα del experimento" valor={d.incrementoAlfaPct !== null ? `${d.incrementoAlfaPct >= 0 ? "+" : ""}${fmt(d.incrementoAlfaPct, 0)}` : "—"} unidad="%" color={COLOR_CERRADOS} />
          <Metrica etiqueta="Similitud con CSV" valor={d.similitudCsvPct !== null ? fmt(d.similitudCsvPct, 0) : "—"} unidad="%" sub={z !== null ? `z = ${fmt(z, 2)}` : undefined} />
          <Metrica etiqueta="α abiertos / cerrados" valor={`${fmt(stats.alfaA, 1)} / ${fmt(stats.alfaC, 1)}`} unidad="µV²" />
          <Metrica etiqueta="Ventanas" valor={d.metricas.length} sub={`${stats.ab.length} abiertos · ${stats.ce.length} cerrados`} />
          <Metrica etiqueta="Filtros" valor={`${d.notchHz} Hz`} sub={`BP ${d.pasabandaMin}–${d.pasabandaMax} Hz · EAR ${d.umbralConfianza} · ${d.retardoMs} ms`} />
        </div>
        {d.veredicto && <p className="mt-3 rounded-lg border border-line p-2 text-sm font-medium">{d.veredicto}</p>}
      </Tarjeta>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Tarjeta>
          <TituloTarjeta sub="Potencia alfa y beta (µV²) por ventana de 2 s; fondo = estado ocular">Evolución temporal</TituloTarjeta>
          {serie ? (
            <GraficaTiempo
              altura={260}
              regiones={serie.regiones}
              yTitulo="Potencia (µV²)"
              series={[
                { nombre: "α (8–12 Hz)", color: COLOR_CERRADOS, x: serie.x, y: d.metricas.map((m) => m.alfa), ancho: 1.8 },
                { nombre: "β (12–30 Hz)", color: COLOR_ABIERTOS, x: serie.x, y: d.metricas.map((m) => m.beta), ancho: 1.4 },
              ]}
              nombreArchivo={`experimento-${d.id}`}
              layoutExtra={{ xaxis: { title: { text: "Tiempo de sesión (s)" }, hoverformat: ".1f" } }}
            />
          ) : <p className="text-sm text-muted">Sin métricas.</p>}
        </Tarjeta>
        <Tarjeta>
          <TituloTarjeta sub="Barras agrupadas: línea base histórica vs este experimento">Comparación con el CSV histórico</TituloTarjeta>
          <PlotlyChart data={dataBarras} layout={layoutBarras} altura={230} nombreArchivo={`comparacion-exp-${d.id}`} herramientas={false} />
          {cohorte && <p className="num mt-1 text-xs text-muted">Cohorte n = {cohorte.n}: μ = {fmt(cohorte.incremento.media, 0)} %, σ = {fmt(cohorte.incremento.sd, 0)} %</p>}
        </Tarjeta>
      </div>

      <Tarjeta>
        <TituloTarjeta sub="La interpretación se guarda junto al experimento">Interpretación con IA</TituloTarjeta>
        <InterpretadorIA contexto={contexto} textoGuardado={d.interpretacionIa} onInterpretado={(t) => void guardarIa(t)} />
      </Tarjeta>

      <Tarjeta>
        <TituloTarjeta sub={`${d.eventos.length} cambios de estado ocular`}>Eventos oculares</TituloTarjeta>
        <div className="max-h-52 overflow-auto">
          <table className="num w-full text-xs">
            <thead className="sticky top-0 bg-card"><tr className="border-b border-line text-muted"><th className="py-1 text-left">Hora</th><th className="text-left">Estado</th><th className="text-right">Confianza</th><th className="text-right">EAR</th></tr></thead>
            <tbody>
              {d.eventos.map((e, i) => (
                <tr key={i} className="border-b border-line/50"><td className="py-0.5">{new Date(e.marcaTiempo).toLocaleTimeString("es")}</td><td className={e.estado === "cerrados" ? "text-cerrados" : "text-abiertos"}>{e.estado}</td><td className="text-right">{e.confianza !== null ? `${Math.round(e.confianza * 100)} %` : "—"}</td><td className="text-right">{e.earValor !== null ? e.earValor.toFixed(3) : "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </div>
  );
}

export function HistorialView() {
  const [q, setQ] = useState("");
  const [lista, setLista] = useState<ExperimentoResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sel, setSel] = useState<number | null>(null);
  const [cohorte, setCohorte] = useState<ResumenCohorte | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (texto: string) => {
    setCargando(true);
    try {
      const r = await fetch(`/api/experimentos${texto ? `?q=${encodeURIComponent(texto)}` : ""}`, { cache: "no-store" });
      const j = (await r.json()) as { experimentos?: ExperimentoResumen[]; error?: string };
      if (!r.ok) throw new Error(j.error ?? "Error");
      setLista(j.experimentos ?? []);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void cargar(q), 250);
    return () => clearTimeout(t);
  }, [q, cargar]);

  useEffect(() => {
    fetch("/api/historico").then((r) => (r.ok ? r.json() : null)).then((j: RespuestaHistorico | null) => setCohorte(j?.resumen ?? null)).catch(() => undefined);
  }, []);

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Historial de experimentos</h1>
          <p className="text-sm text-muted">Sesiones guardadas desde la Demo en vivo (base de datos SQLite (Prisma)).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/api/export/historial" download><Boton tamano="sm"><Download size={14} /> Exportar historial CSV</Boton></Link>
          <Link href="/api/export/comparativa" download><Boton tamano="sm"><Download size={14} /> Comparativa vs cohorte</Boton></Link>
          <Link href="/api/export/metricas" download><Boton tamano="sm"><Download size={14} /> Todas las métricas</Boton></Link>
        </div>
      </div>

      <Tarjeta>
        <div className="relative mb-3 max-w-md">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <Entrada value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, sujeto, notas o veredicto…" className="pl-8" />
        </div>
        {error && <p className="mb-2 text-sm text-red-500">{error}</p>}
        <div className="max-h-[360px] overflow-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="sticky top-0 bg-card"><tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted"><th className="py-2 text-left">#</th><th className="text-left">Nombre</th><th className="text-left">Fecha</th><th className="text-left">Sujeto</th><th className="text-left">Entrada</th><th className="text-right">Δα %</th><th className="text-right">Similitud</th><th className="pl-3 text-left">Veredicto</th><th>IA</th></tr></thead>
            <tbody>
              {lista.map((e) => (
                <tr key={e.id} onClick={() => setSel(e.id)} className={cn("cursor-pointer border-b border-line/60 hover:bg-soft", sel === e.id && "bg-brand/10")}>
                  <td className="num py-2">{e.id}</td>
                  <td className="font-medium">{e.nombre}</td>
                  <td className="num text-xs text-muted">{new Date(e.fechaInicio).toLocaleString("es")}</td>
                  <td className="num">{e.sujeto}</td>
                  <td><Insignia color="gris">{e.modoEntrada}</Insignia></td>
                  <td className="num text-right font-semibold text-cerrados">{e.incrementoAlfaPct !== null ? `${e.incrementoAlfaPct >= 0 ? "+" : ""}${fmt(e.incrementoAlfaPct, 0)}` : "—"}</td>
                  <td className="num text-right">{e.similitudCsvPct !== null ? `${fmt(e.similitudCsvPct, 0)} %` : "—"}</td>
                  <td className="max-w-[280px] truncate pl-3 text-xs text-muted">{e.veredicto ?? "—"}</td>
                  <td className="text-center">{e.tieneIa ? "✨" : ""}</td>
                </tr>
              ))}
              {!cargando && lista.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-sm text-muted">{q ? "Sin resultados para la búsqueda." : "Aún no hay experimentos. Ve a «Demo en vivo» y pulsa 💾 Guardar experimento."}</td></tr>}
            </tbody>
          </table>
        </div>
      </Tarjeta>

      {sel !== null && <Detalle key={sel} id={sel} cohorte={cohorte} onEliminado={() => { setSel(null); void cargar(q); }} />}
    </div>
  );
}
