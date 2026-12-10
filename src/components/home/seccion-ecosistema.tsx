"use client";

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
 *
 * Las aplicaciones clínicas (Sección 07) y la bibliografía (Sección 08)
 * viven en sus propios componentes: seccion-aplicaciones.tsx y
 * seccion-bibliografia.tsx.
 */
const LIBRERIAS = [
  {
    n: "React",
    v: "19.2.6",
    c: "#38BDF8",
    para: "Biblioteca de componentes de todas las vistas: Inicio, Datos, Demo, Historial y Ajustes.",
  },

  {
    n: "MediaPipe Tasks Vision",
    v: "1.2.3",
    c: "#10B981",
    para: "Face Landmarker para detectar ojos y calcular el EAR en vivo, con modelo y WASM locales (offline).",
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
];

const HERRAMIENTAS = [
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
    n: "TypeScript",
    v: "5.9",
    c: "#3178C6",
    para: "Tipado estricto de todo el código (motor DSP, API e interfaz); se verifica con npm run typecheck.",
  },
  {
    n: "SQLite",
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
              <p
                className="text-sm font-bold leading-tight"
                style={{ color: h.c }}
              >
                {h.n}
              </p>
              <span
                className="num shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{ background: `${h.c}1f`, color: h.c }}
              >
                {h.v}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {h.para}
            </p>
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
        titulo="Librerías, herramientas y tecnologías"
        descripcion="Stack real con el que está hecho Berger Lab (versiones de package.json, solo lo que usa el código)."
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
    </section>
  );
}
