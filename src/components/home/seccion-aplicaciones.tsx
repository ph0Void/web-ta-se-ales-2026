"use client";

import {
  Activity,
  AudioWaveform,
  BedDouble,
  Brain,
  BrainCircuit,
  Dumbbell,
  Gauge,
  Hand,
  Headphones,
  Heart,
  MessagesSquare,
  Monitor,
  Moon,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";
import { EncabezadoSeccion, Tarjeta } from "@/components/ui/card";

/**
 * Sección 07 · Campos de aplicación de las señales EEG.
 * Extraída de la antigua Sección 06 (ecosistema) para tener diapositiva propia.
 */
const APLICACIONES = [
  {
    n: "Diagnóstico clínico neurológico",
    c: "#0EA5E9",
    img: "/aplication/1-doagnostico-clinico.png",
    iconos: [Activity, Brain, Monitor],
    imgAlt:
      "Paciente con gorro de electrodos junto a un equipo de monitoreo EEG clínico",
    conceptos: [
      {
        t: "Epilepsia y crisis",
        d: "Detección de espigas y ondas paroxísticas; localización de focos.",
      },
      {
        t: "Trastornos cerebrales",
        d: "Evaluación de encefalopatías, tumores, traumatismos craneoencefálicos (TCE) y muerte cerebral.",
      },
      {
        t: "Monitoreo intraoperatorio",
        d: "Vigilancia de la actividad cortical durante cirugías de alto riesgo.",
      },
    ],
  },
  {
    n: "Medicina y estudios del sueño",
    c: "#8B5CF6",
    img: "/aplication/2-medicina-estudio.png",
    iconos: [Moon, BedDouble, AudioWaveform],
    imgAlt: "Persona durmiendo monitorizada con polisomnografía",
    conceptos: [
      {
        t: "Arquitectura del sueño",
        d: "Estadificación de fases (NREM N1, N2, N3 y REM).",
      },
      {
        t: "Trastornos del sueño",
        d: "Diagnóstico de apnea, insomnio y narcolepsia.",
      },
      {
        t: "Marcadores específicos",
        d: "Husos del sueño (sleep spindles, 12–14 Hz) y complejos K de onda lenta.",
      },
    ],
  },
  {
    n: "Interfaces cerebro-computadora (BCI)",
    c: "#10B981",
    img: "/aplication/3-interfaces-cerebro-computadora.png",
    iconos: [MessagesSquare, Hand, Dumbbell],
    imgAlt:
      "Persona con electrodos controlando una computadora mediante una BCI",
    conceptos: [
      {
        t: "Comunicación asistida",
        d: "Deletreadores virtuales basados en potenciales evocados P300.",
      },
      {
        t: "Control motor",
        d: "Neuroprótesis, sillas de ruedas y exoesqueletos mediante imaginería motora (ritmos mu/beta).",
      },
      {
        t: "Rehabilitación",
        d: "Estimulación neuroplástica tras accidentes cerebrovasculares (ACV).",
      },
    ],
  },
  {
    n: "Neurofeedback y neuroterapia",
    c: "#EC4899",
    img: "/aplication/4-neurofeedback-neuroterapia.png",
    iconos: [Gauge, Heart, Target],
    imgAlt:
      "Persona con audífonos practicando neurofeedback frente a una computadora",
    conceptos: [
      {
        t: "Entrenamiento autorregulado",
        d: "Visualización en tiempo real de bandas de frecuencia (alfa, beta, theta).",
      },
      {
        t: "Aplicaciones terapéuticas",
        d: "Tratamiento complementario para TDAH, ansiedad y manejo del estrés.",
      },
      {
        t: "Optimización cognitiva",
        d: "Mejora de la concentración y la relajación mediante inducción del ritmo alfa.",
      },
    ],
  },
  {
    n: "Dispositivos portátiles e IA",
    c: "#F59E0B",
    img: "/aplication/5-dispositivo-portatiles.png",
    iconos: [Headphones, BrainCircuit, Smartphone],
    imgAlt: "Diadema EEG portátil conectada a un teléfono con red neuronal",
    conceptos: [
      {
        t: "EEG portátil (wearables)",
        d: "Diademas ultraligeras y sensores de oído para monitoreo ambulatorio continuo.",
      },
      {
        t: "Algoritmos de IA y Machine Learning",
        d: "Clasificación de estados y filtrado de artefactos con redes neuronales (CNN, RNN).",
      },
      {
        t: "Neurotecnología ubicua",
        d: "Monitoreo de fatiga en conductores, bienestar mental y estudios de campo fuera del laboratorio.",
      },
    ],
  },
];

export function SeccionAplicaciones() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="07"
        titulo="Aplicaciones clínicas y tecnológicas"
        descripcion="Campos de aplicación de las señales EEG: del diagnóstico neurológico y los estudios del sueño a las interfaces cerebro-computadora, el neurofeedback y los dispositivos portátiles con IA."
      />

      <Tarjeta className="p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-6">
          {APLICACIONES.map((a, idx) => (
            <article
              key={a.n}
              className={`flex flex-col overflow-hidden rounded-xl border border-line bg-card ${
                idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
              }`}
            >
              <h4 className="bg-linear-to-r from-[#17556E] to-[#1E6A87] px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-wide text-white">
                {idx + 1}. {a.n}
              </h4>
              <div className="flex flex-1 flex-col sm:flex-row">
                <div className="flex h-44 w-full shrink-0 items-start justify-center bg-white p-2 sm:h-auto sm:w-[38%]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ilustración local pequeña, sin optimizar. */}
                  <img
                    src={a.img}
                    alt={a.imgAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full max-h-64 w-full object-contain"
                  />
                </div>
                <ul className="flex-1 space-y-3 p-3.5">
                  {a.conceptos.map((c, ci) => {
                    const Icono = a.iconos[ci] ?? Sparkles;
                    return (
                      <li key={c.t} className="flex gap-2.5">
                        <span
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-white"
                          style={{
                            background: `color-mix(in srgb, ${a.c} 72%, black)`,
                          }}
                        >
                          <Icono size={14} />
                        </span>
                        <div>
                          <p className="text-xs font-bold leading-tight">
                            {c.t}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted">
                            {c.d}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-linear-to-r from-[#17556E] to-[#1E6A87] px-4 py-3 text-center text-sm italic leading-relaxed text-white">
          «Las señales EEG constituyen la ventana no invasiva más ágil al
          cerebro humano, uniendo fisiología clásica con procesamiento digital
          de señales e inteligencia artificial.»
        </p>
      </Tarjeta>
    </section>
  );
}
