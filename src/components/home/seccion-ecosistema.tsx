"use client";

import Link from "next/link";
import { Boton } from "@/components/ui/button";
import {
  EncabezadoSeccion,
  Tarjeta,
  TituloTarjeta,
} from "@/components/ui/card";

/**
 * Stack REAL del proyecto (package.json + uso verificado en src/):
 * solo librerías, herramientas y tecnologías con las que está hecho Berger Lab.
 * (drizzle-orm / pg / dotenv figuran en package.json por la plantilla, pero
 * no se importan en src/ y no se listan.)
 */
const LIBRERIAS = [
  {
    n: "Next.js",
    v: "16.4.6",
    c: "#0EA5E9",
    para: "Framework de la aplicación: App Router, renderizado en servidor (SSR) y rutas API (/api/*).",
  },
  {
    n: "React",
    v: "19.2.6",
    c: "#38BDF8",
    para: "Biblioteca de componentes de todas las vistas: Inicio, Datos, Demo, Historial y Ajustes.",
  },
  {
    n: "Zustand",
    v: "5.1",
    c: "#F59E0B",
    para: "Estado global en memoria de la demo, la configuración y la interfaz (stores en src/lib/store).",
  },
  {
    n: "Framer Motion",
    v: "14",
    c: "#EC4899",
    para: "Animaciones e interacciones: conducción de volumen, cadena de adquisición, línea de tiempo y transiciones del Modo Presentación.",
  },
  {
    n: "React Flow (@xyflow/react)",
    v: "13",
    c: "#8B5CF6",
    para: "Diagrama de 8 nodos del pipeline de la Demo con tooltips y simulación guiada.",
  },
  {
    n: "MediaPipe Tasks Vision",
    v: "1.2.3",
    c: "#10B981",
    para: "Face Landmarker para detectar ojos y calcular el EAR en vivo, con modelo y WASM locales (offline).",
  },
  {
    n: "Prisma Client",
    v: "6.16",
    c: "#64748B",
    para: "Persistencia de experimentos en SQLite: sesiones, eventos oculares, métricas espectrales y configuración.",
  },
  {
    n: "Plotly.js (cartesian)",
    v: "4.3",
    c: "#EF4444",
    para: "Gráficas interactivas: series temporales, PSD de Welch, espectrogramas STFT y mapas topográficos.",
  },
  {
    n: "ml-matrix",
    v: "6.15",
    c: "#F97316",
    para: "Álgebra matricial del FastICA propio (descomposición en valores propios y proyecciones).",
  },
  {
    n: "PapaParse + SheetJS (xlsx)",
    v: "5.7 · 0.18",
    c: "#22C55E",
    para: "Lectura de archivos subidos por el usuario en CSV, XLSX/XLS (y EDF con el cargador propio).",
  },
  {
    n: "Zod",
    v: "4.6",
    c: "#6366F1",
    para: "Validación de esquemas en las rutas API y de la configuración de la aplicación.",
  },
  {
    n: "Utilidades de interfaz",
    v: "varias",
    c: "#94A3B8",
    para: "Lucide (iconos), next-themes (tema claro/oscuro), clsx + tailwind-merge (clases cn) y fuentes locales Inter / JetBrains Mono (@fontsource).",
  },
];

const HERRAMIENTAS = [
  {
    n: "TypeScript",
    v: "5.9",
    c: "#3178C6",
    para: "Tipado estricto de todo el código (motor DSP, API e interfaz); se verifica con npm run typecheck.",
  },
  {
    n: "Tailwind CSS",
    v: "4.1",
    c: "#06B6D4",
    para: "Estilos de toda la interfaz, compilados con PostCSS (@tailwindcss/postcss).",
  },
  {
    n: "ESLint",
    v: "9.39",
    c: "#8B5CF6",
    para: "Análisis estático con eslint-config-next (npm run lint).",
  },
  {
    n: "Vitest",
    v: "5.1",
    c: "#22C55E",
    para: "Pruebas unitarias del motor DSP y del cargador tabular (npm run test).",
  },
  {
    n: "tsx",
    v: "4.23",
    c: "#EAB308",
    para: "Ejecuta los scripts offline de datos: descarga PhysioNet, precalculo ICA e histórico de cohorte.",
  },
  {
    n: "Prisma CLI",
    v: "6.16",
    c: "#64748B",
    para: "Genera el cliente y mantiene el esquema SQLite (prisma db push / generate).",
  },
  {
    n: "Netlify",
    v: "plugin 5.16",
    c: "#00C7B7",
    para: "Despliegue SSR con @netlify/plugin-nextjs (Node 22); la demo funciona sin base de datos.",
  },
  {
    n: "Node.js",
    v: "≥ 20.9",
    c: "#5FA04E",
    para: "Runtime del servidor, las rutas API y los scripts de datos.",
  },
];

const TECNOLOGIAS = [
  {
    n: "SQLite (vía Prisma)",
    v: "local",
    c: "#64748B",
    para: "Base de datos de experimentos guardados; en Netlify el FS es de solo lectura y la persistencia requiere BD externa.",
  },
  {
    n: "PhysioNet · eegmmidb (EDF)",
    v: "datos",
    c: "#EC4899",
    para: "Única fuente de EEG real: 109 sujetos en el dataset; cohorte local S001–S020 (R01 ojos abiertos, R02 ojos cerrados).",
  },
  {
    n: "MediaPipe Face Landmarker",
    v: "float16",
    c: "#10B981",
    para: "Modelo de detección facial local (public/mediapipe), sin conexión; el EAR alimenta la demo en vivo.",
  },
  {
    n: "Estándar BIDS + EDF+",
    v: "convención",
    c: "#8B5CF6",
    para: "Organización y metadatos de los datos (sujeto, canal, frecuencia de muestreo y condición).",
  },
  {
    n: "APIs del navegador",
    v: "web",
    c: "#38BDF8",
    para: "Cámara en vivo (getUserMedia), SSE para la demo en streaming y pantalla completa en Modo Presentación.",
  },
  {
    n: "SVG interactivos propios",
    v: "en línea",
    c: "#F59E0B",
    para: "Diagramas animados incrustados (cadena de adquisición, conducción de volumen) generados en el repo.",
  },
];

const BIBLIOGRAFIA = [
  "Berger, H. (1929). Über das Elektrenkephalogramm des Menschen. Archiv für Psychiatrie und Nervenkrankheiten, 87(1), 527–570.",
  "Caton, R. (1875). The electric currents of the brain. British Medical Journal, 2, 278.",
  "Jasper, H. H. (1958). Report of the committee on methods of clinical examination in electroencephalography. Electroencephalography and Clinical Neurophysiology, 10(2), 370–375.",
  "Gibbs, F. A., Davis, H. & Lennox, W. G. (1935). The electro-encephalogram in epilepsy and in conditions of impaired consciousness. Archives of Neurology and Psychiatry, 34(6), 1133–1148.",
  "Rechtschaffen, A. & Kales, A. (Eds.). (1968). A Manual of Standardized Terminology, Techniques and Scoring System for Sleep Stages of Human Subjects. UCLA Brain Information Service.",
  "Vidal, J. J. (1973). Toward direct brain-computer communication. Annual Review of Biophysics and Bioengineering, 2, 157–180.",
  "Goldberger, A. L. et al. (2000). PhysioBank, PhysioToolkit, and PhysioNet. Circulation, 101(23), e215–e220.",
  "Schalk, G., McFarland, D. J., Hinterberger, T., Birbaumer, N. & Wolpaw, J. R. (2004). BCI2000: a general-purpose brain-computer interface (BCI) system. IEEE Transactions on Biomedical Engineering, 51(6), 1034–1043.",
  "Welch, P. D. (1967). The use of fast Fourier transform for the estimation of power spectra. IEEE Transactions on Audio and Electroacoustics, 15(2), 70–73.",
  "Hyvärinen, A. & Oja, E. (2000). Independent component analysis: algorithms and applications. Neural Networks, 13(4–5), 411–430.",
  "Butterworth, S. (1930). On the theory of filter amplifiers. Wireless Engineer, 7, 536–541.",
  "Shannon, C. E. (1949). Communication in the presence of noise. Proceedings of the IRE, 37(1), 10–21.",
  "Iber, C. et al. (2007). The AASM Manual for the Scoring of Sleep and Associated Events. American Academy of Sleep Medicine.",
  "Gorgolewski, K. J. et al. (2016). The Brain Imaging Data Structure, a format for organization and annotation of neuroimaging data. Scientific Data, 3, 160025.",
  "Lugaresi, C. et al. (2019). MediaPipe: A Framework for Building Perception Pipelines. arXiv:1906.08172.",
  "IEC 60601-1 (2020). Medical electrical equipment — Part 1: General requirements for basic safety and essential performance. International Electrotechnical Commission.",
];

function GrupoStack({
  titulo,
  sub,
  items,
}: {
  titulo: string;
  sub: string;
  items: typeof LIBRERIAS;
}) {
  return (
    <Tarjeta className="p-4 sm:p-5">
      <TituloTarjeta sub={sub}>{titulo}</TituloTarjeta>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((h) => (
          <div
            key={h.n}
            className="rounded-xl border border-line bg-soft/50 p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold leading-tight" style={{ color: h.c }}>
                {h.n}
              </p>
              <span
                className="num shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{ background: `${h.c}1f`, color: h.c }}
              >
                {h.v}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{h.para}</p>
          </div>
        ))}
      </div>
    </Tarjeta>
  );
}

export function SeccionEcosistema() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="06"
        titulo="Librerías, herramientas, tecnologías y bibliografía"
        descripcion="Stack real con el que está hecho Berger Lab (versiones de package.json, solo lo que usa el código) y las referencias científicas del proyecto."
      />

      <GrupoStack
        titulo="Librerías de la aplicación"
        sub="Dependencias de ejecución importadas en src/ (package.json)"
        items={LIBRERIAS}
      />

      <GrupoStack
        titulo="Herramientas de desarrollo y despliegue"
        sub="Compilación, calidad, pruebas y publicación"
        items={HERRAMIENTAS}
      />

      <GrupoStack
        titulo="Tecnologías, datos y plataforma"
        sub="Persistencia, fuente de datos, visión y APIs del navegador"
        items={TECNOLOGIAS}
      />

      <Tarjeta className="p-4 sm:p-5">
        <TituloTarjeta sub="Referencias citadas a lo largo de la exposición (Secciones 01–06)">
          Bibliografía
        </TituloTarjeta>
        <ol className="space-y-1.5 text-xs leading-relaxed text-fg/90">
          {BIBLIOGRAFIA.map((r, idx) => (
            <li key={r} className="flex gap-2">
              <span className="num shrink-0 font-bold text-brand">
                {idx + 1}.
              </span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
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
