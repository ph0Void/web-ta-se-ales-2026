"use client";

import { Camera, Cpu, Database, HardDrive, Play, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  GraficaEspectro,
  type MarcaPico,
  type SerieEspectro,
} from "@/components/charts/spectrum-chart";
import { Boton } from "@/components/ui/button";
import {
  Insignia,
  Metrica,
  Tarjeta,
  TituloTarjeta,
} from "@/components/ui/card";
import { Selector } from "@/components/ui/controls";
import { aDb } from "@/lib/eeg/spectral";
import { cn, fmt } from "@/lib/utils";
import type { RespuestaEstado, ResultadoAnalisis } from "@/types/api";
import Link from "next/link";

type EstadoCamara = "detectando" | "disponible" | "no";

function TarjetaEstado({
  icono,
  titulo,
  valor,
  detalle,
  ok,
}: {
  icono: React.ReactNode;
  titulo: string;
  valor: string;
  detalle: string;
  ok: boolean | null;
}) {
  return (
    <Tarjeta className="flex items-start gap-3 p-3.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand">
        {icono}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
          {titulo}
        </p>
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              ok === null ? "bg-muted" : ok ? "bg-ok" : "bg-red-500",
            )}
          />
          {valor}
        </p>
        <p className="num truncate text-[11px] text-muted">{detalle}</p>
      </div>
    </Tarjeta>
  );
}

/** Hero + tarjetas de estado + bloque «Efecto Berger en vivo» con PSD real de PhysioNet. */
export function HeroBerger() {
  const [estado, setEstado] = useState<RespuestaEstado | null>(null);
  const [camara, setCamara] = useState<EstadoCamara>("detectando");
  const [sujeto, setSujeto] = useState("S001");
  const [res, setRes] = useState<ResultadoAnalisis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/estado", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: RespuestaEstado) => setEstado(j))
      .catch(() => setEstado(null));
    if (!navigator.mediaDevices?.enumerateDevices) {
      setCamara("no");
      return;
    }
    navigator.mediaDevices
      .enumerateDevices()
      .then((d) =>
        setCamara(d.some((x) => x.kind === "videoinput") ? "disponible" : "no"),
      )
      .catch(() => setCamara("no"));
  }, []);

  useEffect(() => {
    let vivo = true;
    setError(null);
    fetch(`/api/eeg/${sujeto}?canal=Oz&partes=base&ica=1`, {
      cache: "no-store",
    })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "Error");
        return j as ResultadoAnalisis;
      })
      .then((j) => vivo && setRes(j))
      .catch((e: Error) => vivo && setError(e.message));
    return () => {
      vivo = false;
    };
  }, [sujeto]);

  const series = useMemo<SerieEspectro[]>(
    () =>
      res
        ? res.series.map((s) => ({
            nombre: s.etiqueta,
            color: s.color,
            f: s.welch.f,
            y: s.welch.psd,
          }))
        : [],
    [res],
  );
  const picos = useMemo<MarcaPico[]>(
    () =>
      res
        ? res.series
            .filter((s) => s.picoAlfaHz && s.picoAlfaPsd)
            .map((s) => ({
              f: s.picoAlfaHz as number,
              y: s.picoAlfaPsd as number,
              etiqueta: `α ${(s.picoAlfaHz as number).toFixed(1)} Hz`,
              color: s.color,
            }))
        : [],
    [res],
  );
  const abiertos = res?.series.find((s) => s.id === "R01");
  const cerrados = res?.series.find((s) => s.id === "R02");
  const aA = abiertos?.bandas.absoluta.alfa ?? 0;
  const aC = cerrados?.bandas.absoluta.alfa ?? 0;
  const incremento = aA > 0 ? ((aC - aA) / aA) * 100 : null;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-card p-6 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-abiertos/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-cerrados/15 blur-3xl" />
        {/* Fondo lateral derecho: ilustración animada del Efecto Berger. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[92%] opacity-35 select-none [mask-image:linear-gradient(to_right,transparent,black_28%)] motion-reduce:hidden [-webkit-mask-image:linear-gradient(to_right,transparent,black_28%)] sm:w-[75%] lg:w-[54%] lg:opacity-90"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG animado: debe servirse tal cual, sin optimizar. */}
          <img
            src="/svg/efecto-berger-fondo.svg"
            alt=""
            draggable={false}
            className="h-full w-full object-cover object-[72%_center] lg:object-contain lg:object-right"
          />
        </div>
        <div className="relative z-10 lg:max-w-[60%]">
          <Insignia color="brand">
            Introducción a la Electroencefalografía (EEG)
          </Insignia>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">
            Berger Lab{" "}
            <span className="bg-gradient-to-r from-abiertos to-cerrados bg-clip-text text-transparent">
              · Estación EEG Multimodal
            </span>
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-muted md:text-base">
            El <b className="text-fg">electroencefalograma (EEG) </b> nos
            permite medir de forma segura la actividad eléctrica que genera
            nuestro cerebro. Dentro de estas señales destaca el{" "}
            <b className="text-fg">Efecto Berger</b>, un fenómeno clásico en el
            que, al estar relajados y cerrar los ojos, aparece una onda cerebral
            muy marcada llamada ritmo alfa, la cual disminuye bruscamente en el
            instante en que abrimos los ojos para procesar lo que vemos. En este
            proyecto analizaremos señales reales para observar y demostrar de
            manera práctica cómo responde nuestro cerebro ante este simple gesto
            cotidiano.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/demo">
              <Boton variante="primario">
                <Play size={14} />
                Ver demo
              </Boton>
            </Link>
            <Link href="/datos">
              <Boton>
                <Database size={14} /> Ver datos
              </Boton>
            </Link>
          </div>
        </div>
      </div>

      <Tarjeta>
        <TituloTarjeta
          sub="EEG de PhysioNet (eegmmidb): R01 = ojos abiertos, R02 = ojos cerrados · canal Oz · Notch 60 Hz + Butterworth 1–40 Hz + FastICA · PSD de Welch"
          derecha={
            <Selector
              value={sujeto}
              onChange={(e) => setSujeto(e.target.value)}
              aria-label="Sujeto"
            >
              {(estado?.physionet.embebidos.length
                ? estado.physionet.embebidos
                : ["S001", "S002", "S003"]
              ).map((s) => (
                <option key={s} value={s}>
                  Sujeto {s}
                </option>
              ))}
            </Selector>
          }
        >
          Efecto Berger en vivo · Hans Berger (1929)
        </TituloTarjeta>
        <p className="mb-4 max-w-4xl text-sm text-muted">
          En 1929, Hans Berger descubrió que al cerrar los ojos en reposo la
          corteza visual genera una fuerte onda de ~10 Hz llamada ritmo alfa, la
          cual se atenúa bruscamente al abrirlos para procesar estímulos
          visuales (fenómeno conocido como bloqueo alfa).
          <br />
          Hoy sabemos que refleja la sincronización tálamo-cortical de la
          corteza visual cuando no recibe entrada retiniana (<i>bloqueo alfa</i>
          ).
        </p>
        {error ? (
          <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
            {error}
          </p>
        ) : null}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            {series.length ? (
              <GraficaEspectro
                series={series}
                picos={picos}
                fmax={45}
                altura={340}
                nombreArchivo={`psd-oz-${sujeto}`}
                iaTitulo={`Efecto Berger en canal Oz · Sujeto ${sujeto} (PhysioNet)`}
                iaSubtitulo={`α abiertos=${fmt(aA)} µV² → α cerrados=${fmt(aC)} µV² (Δα=${incremento !== null ? `${fmt(incremento, 0)}%` : "—"})`}
              />
            ) : (
              <div className="grid h-[340px] place-items-center text-sm text-muted">
                Procesando EEG real…
              </div>
            )}
          </div>
          <div className="grid content-start gap-3">
            <Metrica
              etiqueta="Ojos abiertos (R01) · α"
              valor={fmt(aA)}
              unidad="µV²"
              color="var(--abiertos)"
              sub={`${fmt(aDb(aA), 1)} dB · pico ${fmt(abiertos?.picoAlfaHz, 1)} Hz`}
            />
            <Metrica
              etiqueta="Ojos cerrados (R02) · α"
              valor={fmt(aC)}
              unidad="µV²"
              color="var(--cerrados)"
              sub={`${fmt(aDb(aC), 1)} dB · pico ${fmt(cerrados?.picoAlfaHz, 1)} Hz`}
            />
            <Metrica
              etiqueta="Incremento Δα"
              valor={
                incremento === null
                  ? "—"
                  : `${incremento >= 0 ? "+" : ""}${fmt(incremento, 0)} %`
              }
              sub="(α cerrados − α abiertos) / α abiertos"
            />
          </div>
        </div>
      </Tarjeta>
    </div>
  );
}
