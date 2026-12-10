"use client";

import {
  Activity,
  Cable,
  CheckCircle2,
  Cpu,
  Filter,
  Gauge,
  GitBranch,
  Layers,
  Monitor,
  Pause,
  Play,
  Radio,
  ShieldAlert,
  Sliders,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EncabezadoSeccion, Tarjeta } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CADENA_SVG } from "./cadena-svg";
import { AliasingDemo } from "./aliasing-demo";
import { CmrrDemo } from "./cmrr-demo";

const ETAPAS = [
  {
    id: 1,
    nombre: "Electrodo",
    icono: Cable,
    color: "#0EA5E9",
    fondo: "rgba(14,165,233,0.12)",
    resumen: "Ag/AgCl + gel",
    specs: [
      "Material Ag/AgCl: potencial de media celda estable y bajo ruido de baja frecuencia.",
      "Impedancia piel-electrodo < 5–10 kΩ (limpieza cutánea y gel electrolítico).",
      "Offset DC de hasta ±300 mV que debe desacoplarse antes de saturar la ganancia.",
      "Variantes: copa pasiva con gel, activos (buffer en el cabezal) y secos.",
    ],
  },
  {
    id: 2,
    nombre: "Amplificador diferencial",
    icono: Zap,
    color: "#10B981",
    fondo: "rgba(16,185,129,0.12)",
    resumen: "CMRR > 100 dB",
    specs: [
      "Amplificador de instrumentación: amplifica V⁺ − V⁻ y rechaza el voltaje en modo común.",
      "CMRR > 100 dB a 50/60 Hz; impedancia de entrada > 100 MΩ (1 GΩ típico).",
      "Ganancia total 1 000–10 000× para llevar decenas de µV al rango del ADC.",
      "Circuito DRL (Driven Right Leg) realimenta el modo común invertido para mejorar el CMRR.",
    ],
  },
  {
    id: 3,
    nombre: "Filtrado analógico",
    icono: Filter,
    color: "#F59E0B",
    fondo: "rgba(245,158,11,0.13)",
    resumen: "HP 0.1 Hz · AA",
    specs: [
      "Pasa-altos 0.1–0.5 Hz: bloquea deriva DC y polarización lenta piel-gel.",
      "Pasa-bajos antialiasing (fc ≈ 0.4·fs), orden 2–4 Butterworth / Sallen-Key.",
      "Imprescindible ANTES del ADC: una vez digitalizado, el aliasing es irreversible.",
      "En sistemas Σ-Δ de 24 bits se combina con sobremuestreo y diezmado digital.",
    ],
  },
  {
    id: 4,
    nombre: "Conversión ADC",
    icono: Cpu,
    color: "#8B5CF6",
    fondo: "rgba(139,92,246,0.13)",
    resumen: "16–24 bits",
    specs: [
      "Conversión analógico-digital de 16–24 bits (arquitectura Σ-Δ simultánea por canal).",
      " Con 24 bits ya no hace falta ganancia analógica alta (LSB ≈ 0.02 µV sin saturar por DC).",
      "fs típica 250–2 000 Hz; PhysioNet eegmmidb emplea fs = 160 Hz (fN = 80 Hz).",
      "Teorema de Nyquist: fs ≥ 2·f_max.",
    ],
  },
  {
    id: 5,
    nombre: "Aislamiento y enlace",
    icono: Radio,
    color: "#EC4899",
    fondo: "rgba(236,72,153,0.12)",
    resumen: "IEC 60601-1",
    specs: [
      "Aislamiento galvánico óptico/capacitivo (pieza aplicable tipo BF/CF, fuga < 10 µA).",
      "Protege al sujeto ante fallos eléctricos y rompe lazos de masa con la red.",
      "Transmisión por USB aislado, óptica, Wi-Fi o BLE con marcas de tiempo (LSL).",
      "Sincronización de triggers para potenciales evocados o visión multimodal.",
    ],
  },
  {
    id: 6,
    nombre: "Software DSP",
    icono: Monitor,
    color: "#06B6D4",
    fondo: "rgba(6,182,212,0.12)",
    resumen: "TS · MNE · EEGLAB",
    specs: [
      "Inspección, re-referencia (CAR, bipolar, mastoides) y filtrado digital de fase cero.",
      "Separación ciega de fuentes (FastICA) para eliminar parpadeos EOG sin perder alfa.",
      "Estimación espectral Welch PSD, espectrogramas STFT y mapas topográficos 2D.",
      "Berger Lab ejecuta todo este pipeline en TypeScript sobre registros EDF reales.",
    ],
  },
];

/**
 * Zonas clicables sobre los 6 paneles del SVG en línea (viewBox recortado
 * 0 68 1200 430; paneles originales x=24/426/828, y=78/306, 348×182).
 */
const PANEL_POSICIONES = [
  { left: "2%", top: "2.3%", width: "29%", height: "42.3%" },
  { left: "35.5%", top: "2.3%", width: "29%", height: "42.3%" },
  { left: "69%", top: "2.3%", width: "29%", height: "42.3%" },
  { left: "2%", top: "55.3%", width: "29%", height: "42.3%" },
  { left: "35.5%", top: "55.3%", width: "29%", height: "42.3%" },
  { left: "69%", top: "55.3%", width: "29%", height: "42.3%" },
];

export function CadenaAdquisicion() {
  const [sel, setSel] = useState(1);
  const [pausado, setPausado] = useState(false);
  const [restan, setRestan] = useState(0);
  const reducir = useReducedMotion();
  const pausaRef = useRef<number | undefined>(undefined);
  const cuentaRef = useRef<number | undefined>(undefined);
  const tourRef = useRef<number | undefined>(undefined);
  const pausaManualRef = useRef(false);
  const e = ETAPAS.find((x) => x.id === sel) ?? ETAPAS[0];
  const IconoActivo = e.icono;

  const limpiarPausa = () => {
    if (pausaRef.current !== undefined)
      window.clearTimeout(pausaRef.current);
    if (cuentaRef.current !== undefined)
      window.clearInterval(cuentaRef.current);
    pausaRef.current = undefined;
    cuentaRef.current = undefined;
  };

  // Recorrido guiado: avanza una etapa cada 3,5 s (salvo pausa o movimiento reducido)
  useEffect(() => {
    if (pausado || reducir) return;
    tourRef.current = window.setInterval(
      () => setSel((s) => (s % ETAPAS.length) + 1),
      3500,
    );
    return () => {
      if (tourRef.current !== undefined)
        window.clearInterval(tourRef.current);
      tourRef.current = undefined;
    };
  }, [pausado, reducir]);

  // Limpieza de temporizadores al desmontar
  useEffect(
    () => () => {
      if (pausaRef.current !== undefined)
        window.clearTimeout(pausaRef.current);
      if (cuentaRef.current !== undefined)
        window.clearInterval(cuentaRef.current);
    },
    [],
  );

  // Clic en una etapa: muestra su concepto, pausa el recorrido 8 s y reanuda desde ahí.
  // Si el usuario pausó manualmente, la pausa se mantiene (sin cuenta atrás).
  const seleccionar = (id: number) => {
    if (tourRef.current !== undefined) {
      window.clearInterval(tourRef.current);
      tourRef.current = undefined;
    }
    setSel(id);
    if (reducir || pausaManualRef.current) return;
    setPausado(true);
    setRestan(8);
    limpiarPausa();
    cuentaRef.current = window.setInterval(
      () => setRestan((r) => Math.max(0, r - 1)),
      1000,
    );
    pausaRef.current = window.setTimeout(() => {
      if (cuentaRef.current !== undefined)
        window.clearInterval(cuentaRef.current);
      cuentaRef.current = undefined;
      pausaRef.current = undefined;
      if (!pausaManualRef.current) setPausado(false);
      setRestan(0);
    }, 8000);
  };

  const alternarPausa = () => {
    limpiarPausa();
    setRestan(0);
    if (pausado) {
      pausaManualRef.current = false;
      setPausado(false);
    } else {
      pausaManualRef.current = true;
      setPausado(true);
    }
  };

  return (
    <Tarjeta className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/15 text-brand">
            <Sliders size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">
              Cadena de adquisición de EEG (6 etapas)
            </h3>
            <p className="text-[11px] text-muted">
              Recorrido guiado automático · Haz clic en cualquier etapa del
              diagrama para pausarlo e inspeccionar sus especificaciones
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 motion-reduce:hidden">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold",
                pausado
                  ? "border-line bg-soft text-fg"
                  : "border-line text-muted",
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  !pausado && "animate-pulse",
                )}
                style={{ background: pausado ? "#94A3B8" : e.color }}
              />
              {pausado
                ? restan > 0
                  ? `Pausado · reanuda en ${restan}s`
                  : "Pausado"
                : "Ciclo guiado · 3,5 s/etapa"}
            </span>
            <button
              type="button"
              onClick={alternarPausa}
              aria-label={pausado ? "Reanudar recorrido" : "Pausar recorrido"}
              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-card text-muted transition-colors hover:text-fg"
            >
              {pausado ? <Play size={13} /> : <Pause size={13} />}
            </button>
        </div>
      </div>

      {/* Diagrama SVG animado de la cadena, en línea: sus animaciones se
          pausan al pulsar una etapa y su anillo sigue a la etapa activa */}
      <div
        className={cn(
          "cadena-svg relative mb-4 rounded-xl border border-line bg-white p-1.5 [&_svg]:h-auto [&_svg]:w-full",
          pausado && "cadena-pausada",
        )}
      >
        <style>{`.cadena-svg .ring-1, .cadena-svg .ring-2, .cadena-svg .ring-3, .cadena-svg .ring-4, .cadena-svg .ring-5, .cadena-svg .ring-6 { animation: none !important; opacity: 0 !important; } .cadena-svg .ring-${sel} { opacity: 1 !important; } @media (prefers-reduced-motion: reduce) { .cadena-svg svg * { animation-play-state: paused !important; } }`}</style>
        {pausado && (
          <style>{`.cadena-pausada svg * { animation-play-state: paused !important; }`}</style>
        )}
        <div dangerouslySetInnerHTML={{ __html: CADENA_SVG }} />
        {ETAPAS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => seleccionar(x.id)}
            aria-pressed={sel === x.id}
            aria-label={`Etapa ${x.id}: ${x.nombre} — ver concepto`}
            title={`${x.id}. ${x.nombre}`}
            className="absolute cursor-pointer rounded-2xl transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            style={PANEL_POSICIONES[x.id - 1]}
          />
        ))}
      </div>

      <motion.div
        key={e.id}
        initial={reducir ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-4 rounded-xl border bg-soft/60 p-4"
        style={{ borderColor: e.color }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-7 w-7 place-items-center rounded-lg"
            style={{ background: e.fondo, color: e.color }}
          >
            <IconoActivo size={15} />
          </span>
          <p className="text-sm font-bold">
            <span className="num mr-2" style={{ color: e.color }}>
              Etapa {e.id}
            </span>
            {e.nombre}
          </p>
        </div>
        <ul className="mt-2.5 grid gap-1.5 text-xs sm:grid-cols-2">
          {e.specs.map((s) => (
            <li key={s} className="flex items-start gap-2 text-fg/90">
              <CheckCircle2
                size={13}
                className="mt-0.5 shrink-0"
                style={{ color: e.color }}
              />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </Tarjeta>
  );
}

function TablasHardware() {
  const montajes = [
    {
      nombre: "Referencial (monopolar)",
      como: "Cada canal respecto a una referencia común (Cz, A1/A2, mastoides).",
      nota: "Conserva amplitud; si la referencia se contamina afecta a todos los canales.",
      color: "#0EA5E9",
    },
    {
      nombre: "Bipolar «doble banana»",
      como: "Diferencia entre pares de electrodos adyacentes en cadenas longitudinales.",
      nota: "Localiza focos epilépticos por inversión de fase entre canales vecinos.",
      color: "#F59E0B",
    },
    {
      nombre: "CAR (promedio común)",
      como: "Cada canal menos el promedio instantáneo de todos los electrodos.",
      nota: "Cancela ruido global; óptimo con ≥ 32–64 electrodos bien repartidos.",
      color: "#10B981",
    },
    {
      nombre: "Laplaciano superficial",
      como: "Electrodo menos el promedio ponderado de sus vecinos inmediatos.",
      nota: "Filtro espacial pasa-altos: realza fuentes focales y atenúa conducción de volumen.",
      color: "#8B5CF6",
    },
    {
      nombre: "DRL / tierra activa",
      como: "Realimenta al cuerpo el voltaje de modo común invertido.",
      nota: "No es canal de registro: reduce interferencia de 50/60 Hz y protege la entrada.",
      color: "#EC4899",
    },
  ];

  const specs = [
    {
      k: "Impedancia piel-electrodo",
      v: "< 5–10 kΩ",
      icono: Cable,
      color: "#0EA5E9",
    },
    { k: "CMRR a 50/60 Hz", v: "> 100 dB", icono: Zap, color: "#10B981" },
    {
      k: "Impedancia de entrada",
      v: "> 100 MΩ",
      icono: ShieldAlert,
      color: "#8B5CF6",
    },
    {
      k: "Ruido referido a entrada",
      v: "< 1–2 µVrms",
      icono: Activity,
      color: "#F59E0B",
    },
    {
      k: "Ancho de banda clínico",
      v: "0.1 – 100 Hz",
      icono: Filter,
      color: "#06B6D4",
    },
    { k: "Resolución del ADC", v: "16–24 bits", icono: Cpu, color: "#EC4899" },
    {
      k: "Frecuencia de muestreo",
      v: "250–2 000 Hz (160 Hz PhysioNet)",
      icono: Gauge,
      color: "#14B8A6",
    },
    {
      k: "Corriente de fuga máxima",
      v: "< 10 µA (IEC 60601-1)",
      icono: ShieldAlert,
      color: "#EF4444",
    },
    {
      k: "Amplitud EEG superficial",
      v: "10–100 µV (ECoG: 0.5–1.5 mV)",
      icono: Layers,
      color: "#F59E0B",
    },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <Tarjeta className="p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500/15 text-amber-500">
            <GitBranch size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">
              Montajes y referencia
            </h3>
            <p className="text-[11px] text-muted">
              Configuraciones diferenciales clásicas en clínica e investigación
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
                <th className="py-2 pr-3">Montaje</th>
                <th className="pr-3">Cómo se calcula</th>
                <th>Ventaja / limitación</th>
              </tr>
            </thead>
            <tbody>
              {montajes.map((m) => (
                <tr
                  key={m.nombre}
                  className="border-b border-line/60 align-top"
                >
                  <td className="py-2.5 pr-3 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: m.color }}
                      />
                      {m.nombre}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-xs">{m.como}</td>
                  <td className="py-2.5 text-xs text-muted">{m.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>

      <Tarjeta className="p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-500">
            <Gauge size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">
              Especificaciones típicas
            </h3>
            <p className="text-[11px] text-muted">
              Parámetros de bioinstrumentación EEG
            </p>
          </div>
        </div>
        <div className="divide-y divide-line/60">
          {specs.map((s) => (
            <div
              key={s.k}
              className="flex items-center justify-between gap-2 py-2 text-xs"
            >
              <span className="flex items-center gap-2 text-muted">
                <s.icono
                  size={14}
                  style={{ color: s.color }}
                  className="shrink-0"
                />
                <span>{s.k}</span>
              </span>
              <span className="num text-right font-semibold text-fg">
                {s.v}
              </span>
            </div>
          ))}
        </div>
      </Tarjeta>
    </div>
  );
}

export function SeccionAdquisicion() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="03"
        titulo="Cadena de adquisición y simuladores de hardware"
        descripcion="Del electrodo al software: amplificación diferencial, rechazo de modo común (CMRR), filtrado antialiasing, conversión ADC y criterio de Nyquist."
      />
      <CadenaAdquisicion />
      {/* <TablasHardware /> */}
      <CmrrDemo />
      <AliasingDemo />
    </section>
  );
}
