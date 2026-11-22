"use client";

import { Activity, BookOpen, Brain, Gamepad2, Moon, Zap } from "lucide-react";
import Link from "next/link";
import { Boton } from "@/components/ui/button";
import { EncabezadoSeccion, Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";

const HERRAMIENTAS = [
  {
    n: "MNE-Python",
    t: "Librería de análisis",
    c: "#0EA5E9",
    para: "Es el estándar de la comunidad para analizar EEG y MEG en Python. Sirve para leer registros en muchos formatos (EDF, BIDS), aplicar filtros y ICA, cortar la señal por eventos, calcular espectros, localizar fuentes y hacer estadística.",
    aporta: "Sus funciones de filtrado de fase cero, Welch y ICA fueron la referencia conceptual que replicamos en TypeScript.",
  },
  {
    n: "EEGLAB",
    t: "Entorno con interfaz gráfica (MATLAB)",
    c: "#F59E0B",
    para: "Permite trabajar sin programar: cargar archivos, inspeccionar la señal, separar componentes independientes para quitar parpadeos, promediar potenciales evocados y explorar el tiempo-frecuencia, con complementos como ICLabel para clasificar artefactos.",
    aporta: "Inspiró el flujo visual por etapas (carga → filtrado → ICA → análisis) que usamos en la Demo.",
  },
  {
    n: "OpenViBE",
    t: "Plataforma de BCI en tiempo real",
    c: "#10B981",
    para: "Está pensada para construir interfaces cerebro-computadora en vivo conectando bloques visuales: adquisición, filtrado, extracción de características y clasificación. Se usa en rehabilitación y control de dispositivos.",
    aporta: "Su idea de pipeline de bloques es la misma del diagrama de 8 nodos de la Demo.",
  },
  {
    n: "OpenNeuro",
    t: "Repositorio de datos abiertos",
    c: "#8B5CF6",
    para: "Almacena estudios completos de neuroimagen organizados con el estándar BIDS, con metadatos uniformes y versionado, de modo que cualquier laboratorio puede reanalizar los mismos datos.",
    aporta: "Nos dio la pauta para describir siempre sujeto, canal, frecuencia de muestreo y condiciones.",
  },
  {
    n: "PhysioNet",
    t: "Repositorio de señales fisiológicas",
    c: "#EC4899",
    para: "Es el archivo público del MIT que reúne señales biomédicas de libre acceso. De aquí proviene eegmmidb: 109 sujetos, 64 canales y 160 Hz de muestreo, con registros basales de ojos abiertos (R01) y ojos cerrados (R02) en formato EDF+.",
    aporta: "Es la única fuente de las señales fisiológicas reales de esta aplicación (cohorte local de 10 a 20 sujetos).",
  },
];

const APLICACIONES = [
  { icono: Moon, t: "Detector de sueño", d: "Estadifica N1–N3 y REM con δ, θ, husos de 12–15 Hz y complejos K." },
  { icono: Zap, t: "Epilepsia", d: "Detección de puntas, ondas agudas y crisis; monitoreo prolongado en UCI." },
  { icono: Gamepad2, t: "BCI motora", d: "ERD/ERS mu/beta en C3-Cz-C4 durante imaginería motora (cursor o prótesis)." },
  { icono: Activity, t: "Potenciales evocados P300", d: "Deletreadores BCI y evaluación cognitiva: pico positivo a ≈300 ms en Pz." },
  { icono: Brain, t: "Efecto Berger (esta demo)", d: "Reactividad alfa occipital como control de calidad y neurofeedback." },
];

export function SeccionEcosistema() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="06"
        titulo="Herramientas estándar y aplicaciones clínicas"
        descripcion="Para qué sirve cada herramienta del ecosistema EEG y cómo se compara nuestra implementación en Next.js + TypeScript."
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {HERRAMIENTAS.map((h) => (
          <Tarjeta key={h.n} className="flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-bold" style={{ color: h.c }}>
                  {h.n}
                </p>
                <p className="text-[11px] font-medium text-muted">{h.t}</p>
              </div>
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${h.c}1f`, color: h.c }}>
                <BookOpen size={16} />
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-fg/90">{h.para}</p>
            <p className="mt-2 rounded-lg bg-soft/70 p-2 text-[11px] leading-relaxed text-muted">
              <b className="text-fg">En Berger Lab:</b> {h.aporta}
            </p>
          </Tarjeta>
        ))}
        <Tarjeta className="flex flex-col justify-between border-brand/40 bg-brand/8 p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-bold text-brand">Berger Lab</p>
                <p className="text-[11px] font-medium text-muted">Esta aplicación · TypeScript</p>
              </div>
              <Insignia color="brand">Implementación propia</Insignia>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-fg/90">
              Todo el procesamiento (lectura EDF, Notch, Butterworth de fase cero, FastICA, Welch, STFT y mapas
              topográficos) está escrito en TypeScript y corre en el servidor y en el navegador, sin depender de Python.
              La visión ocular usa MediaPipe local y los experimentos se guardan en SQLite con Prisma.
            </p>
          </div>
          <Link href="/datos" className="mt-3 text-xs font-semibold text-brand underline">
            Ver el analizador universal →
          </Link>
        </Tarjeta>
      </div>

      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Campos de aplicación del EEG que se apoyan en las herramientas anteriores">
          Aplicaciones clínicas y tecnológicas
        </TituloTarjeta>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {APLICACIONES.map((a) => (
            <div key={a.t} className="rounded-xl border border-line bg-soft/50 p-3.5">
              <a.icono size={21} className="text-brand" />
              <p className="mt-2 text-sm font-semibold">{a.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{a.d}</p>
            </div>
          ))}
        </div>
      </Tarjeta>

      <div className="flex justify-center py-2">
        <Link href="/demo">
          <Boton variante="primario" tamano="lg">
            ▶ Ir a la Demo en Vivo
          </Boton>
        </Link>
      </div>
    </section>
  );
}
