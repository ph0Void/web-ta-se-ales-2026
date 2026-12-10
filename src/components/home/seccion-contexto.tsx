"use client";

import { useState } from "react";
import { Clock, Network } from "lucide-react";
import {
  EncabezadoSeccion,
  Insignia,
  Tarjeta,
  TituloTarjeta,
} from "@/components/ui/card";
import { Interruptor } from "@/components/ui/controls";
import { posicionElectrodo } from "@/lib/eeg/montage";
import { cn } from "@/lib/utils";

type Grupo =
  | "frontal"
  | "central"
  | "temporal"
  | "temporoparietal"
  | "parietal"
  | "occipital"
  | "referencia";

const GRUPOS: Record<
  Grupo,
  { color: string; fondo: string; etiqueta: string }
> = {
  frontal: {
    color: "#8B5CF6",
    fondo: "rgba(139,92,246,0.14)",
    etiqueta: "Frontal",
  },
  central: {
    color: "#10B981",
    fondo: "rgba(16,185,129,0.14)",
    etiqueta: "Central",
  },
  temporal: {
    color: "#14B8A6",
    fondo: "rgba(20,184,166,0.14)",
    etiqueta: "Temporal",
  },
  temporoparietal: {
    color: "#06B6D4",
    fondo: "rgba(6,182,212,0.14)",
    etiqueta: "Temporal-Parietal",
  },
  parietal: {
    color: "#EC4899",
    fondo: "rgba(236,72,153,0.14)",
    etiqueta: "Parietal",
  },
  occipital: {
    color: "#F59E0B",
    fondo: "rgba(245,158,11,0.16)",
    etiqueta: "Occipital",
  },
  referencia: {
    color: "#94A3B8",
    fondo: "rgba(148,163,184,0.18)",
    etiqueta: "Referencia",
  },
};

interface Electrodo {
  id: string;
  grupo: Grupo;
  region: string;
  hemisferio: string;
  funcion: string;
  ritmos: string;
}

const ELECTRODOS: Electrodo[] = [
  {
    id: "Fp1",
    grupo: "frontal",
    region: "Prefrontal izquierda",
    hemisferio: "izquierdo (impar)",
    funcion:
      "Control ejecutivo y atención; registra con máxima amplitud los parpadeos (EOG).",
    ritmos: "Beta frontal y artefacto ocular",
  },
  {
    id: "Fp2",
    grupo: "frontal",
    region: "Prefrontal derecha",
    hemisferio: "derecho (par)",
    funcion:
      "Atención sostenida y control inhibitorio; referencia habitual del EOG vertical.",
    ritmos: "Beta frontal y artefacto ocular",
  },
  {
    id: "F7",
    grupo: "frontal",
    region: "Frontal inferior (área de Broca)",
    hemisferio: "izquierdo (impar)",
    funcion:
      "Producción del lenguaje; detecta movimientos oculares horizontales.",
    ritmos: "Beta y theta frontal",
  },
  {
    id: "F3",
    grupo: "frontal",
    region: "Frontal dorsolateral",
    hemisferio: "izquierdo (impar)",
    funcion: "Memoria de trabajo y planificación.",
    ritmos: "Beta y theta frontal medio",
  },
  {
    id: "Fz",
    grupo: "frontal",
    region: "Frontal línea media",
    hemisferio: "medial (z)",
    funcion: "Atención sostenida (corteza cingulada anterior).",
    ritmos: "Theta frontal medial (Fmθ)",
  },
  {
    id: "F4",
    grupo: "frontal",
    region: "Frontal dorsolateral",
    hemisferio: "derecho (par)",
    funcion: "Regulación emocional y atención.",
    ritmos: "Beta",
  },
  {
    id: "F8",
    grupo: "frontal",
    region: "Frontal inferior",
    hemisferio: "derecho (par)",
    funcion: "Prosodia emocional; movimientos oculares horizontales.",
    ritmos: "Beta y artefacto EOG lateral",
  },
  {
    id: "T3",
    grupo: "temporal",
    region: "Temporal medio (T7)",
    hemisferio: "izquierdo (impar)",
    funcion: "Audición y comprensión del lenguaje.",
    ritmos: "Theta temporal y artefacto EMG",
  },
  {
    id: "C3",
    grupo: "central",
    region: "Central sensoriomotora",
    hemisferio: "izquierdo (impar)",
    funcion: "Control motor de la mano derecha; base de las BCI motoras.",
    ritmos: "Ritmo Mu (8–12 Hz) y beta rolándico",
  },
  {
    id: "Cz",
    grupo: "central",
    region: "Vértex",
    hemisferio: "medial (z)",
    funcion: "Corteza motora de miembros inferiores.",
    ritmos: "Mu, husos sigma y ondas V del sueño",
  },
  {
    id: "C4",
    grupo: "central",
    region: "Central sensoriomotora",
    hemisferio: "derecho (par)",
    funcion: "Control motor de la mano izquierda.",
    ritmos: "Ritmo Mu y beta rolándico",
  },
  {
    id: "T4",
    grupo: "temporal",
    region: "Temporal medio (T8)",
    hemisferio: "derecho (par)",
    funcion: "Procesamiento auditivo y musical.",
    ritmos: "Theta temporal y EMG",
  },
  {
    id: "T5",
    grupo: "temporoparietal",
    region: "Temporal posterior (P7)",
    hemisferio: "izquierdo (impar)",
    funcion: "Reconocimiento visual de palabras.",
    ritmos: "Alfa posterior",
  },
  {
    id: "P3",
    grupo: "parietal",
    region: "Parietal",
    hemisferio: "izquierdo (impar)",
    funcion: "Integración sensorial, cálculo y atención espacial.",
    ritmos: "Alfa parietal y P300",
  },
  {
    id: "Pz",
    grupo: "parietal",
    region: "Parietal línea media",
    hemisferio: "medial (z)",
    funcion: "Máximo del potencial P300 (deletreadores BCI).",
    ritmos: "Alfa y P300",
  },
  {
    id: "P4",
    grupo: "parietal",
    region: "Parietal",
    hemisferio: "derecho (par)",
    funcion: "Atención visoespacial y esquema corporal.",
    ritmos: "Alfa parietal",
  },
  {
    id: "T6",
    grupo: "temporoparietal",
    region: "Temporal posterior (P8)",
    hemisferio: "derecho (par)",
    funcion: "Reconocimiento de rostros (giro fusiforme).",
    ritmos: "Alfa posterior",
  },
  {
    id: "O1",
    grupo: "occipital",
    region: "Occipital izquierda",
    hemisferio: "izquierdo (impar)",
    funcion:
      "Corteza visual primaria (V1/V2). Sede principal del Efecto Berger.",
    ritmos:
      "α dominante con ojos cerrados (8–12 Hz); se bloquea al abrir los ojos",
  },
  {
    id: "O2",
    grupo: "occipital",
    region: "Occipital derecha",
    hemisferio: "derecho (par)",
    funcion:
      "Corteza visual primaria (V1/V2). Sede principal del Efecto Berger.",
    ritmos:
      "α dominante con ojos cerrados (8–12 Hz); se bloquea al abrir los ojos",
  },
  {
    id: "A1",
    grupo: "referencia",
    region: "Lóbulo auricular",
    hemisferio: "izquierdo (impar)",
    funcion:
      "Referencia eléctrica (mastoides/oreja), sin actividad cortical relevante.",
    ritmos: "Referencia",
  },
  {
    id: "A2",
    grupo: "referencia",
    region: "Lóbulo auricular",
    hemisferio: "derecho (par)",
    funcion: "Referencia contralateral; montaje A1+A2 enlazado.",
    ritmos: "Referencia",
  },
];

const TAM = 480;
const CENTRO = TAM / 2;
const RADIO = 178;

function Mapa1020() {
  const [sel, setSel] = useState("O1");
  const [referencias, setReferencias] = useState(true);
  const info = ELECTRODOS.find((e) => e.id === sel) ?? ELECTRODOS[0];
  const g = GRUPOS[info.grupo];

  const pos = (id: string) => {
    const c = posicionElectrodo(id) ?? { x: 0, y: 0 };
    return { x: CENTRO + c.x * RADIO, y: CENTRO - c.y * RADIO };
  };

  return (
    <Tarjeta className="p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand">
            <Network size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">
              Sistema Internacional 10-20
            </h3>
            {/* <p className="text-[11px] text-muted">
              Haz clic en cualquier electrodo: región cortical, función y ritmos
              característicos
            </p> */}
          </div>
        </div>
        <Interruptor
          activo={referencias}
          onCambio={setReferencias}
          etiqueta="Líneas de referencia"
        />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Cabeza vista desde arriba */}
        <div className="rounded-2xl border border-line bg-soft/40 p-2">
          <svg
            viewBox={`0 0 ${TAM} ${TAM}`}
            className="mx-auto w-full max-w-[470px]"
            role="img"
            aria-label="Mapa interactivo del sistema 10-20"
          >
            {/* Líneas de referencia internas */}
            {referencias && (
              <g
                stroke="currentColor"
                strokeOpacity={0.28}
                strokeDasharray="5 5"
                fill="none"
              >
                <circle cx={CENTRO} cy={CENTRO} r={RADIO * 0.45} />
                <circle cx={CENTRO} cy={CENTRO} r={RADIO * 0.78} />
                <line
                  x1={CENTRO}
                  y1={CENTRO - RADIO}
                  x2={CENTRO}
                  y2={CENTRO + RADIO}
                />
                <line
                  x1={CENTRO - RADIO}
                  y1={CENTRO}
                  x2={CENTRO + RADIO}
                  y2={CENTRO}
                />
                <line
                  x1={CENTRO - RADIO * 0.42}
                  y1={CENTRO - RADIO * 0.42}
                  x2={CENTRO + RADIO * 0.42}
                  y2={CENTRO + RADIO * 0.42}
                />
                <line
                  x1={CENTRO + RADIO * 0.42}
                  y1={CENTRO - RADIO * 0.42}
                  x2={CENTRO - RADIO * 0.42}
                  y2={CENTRO + RADIO * 0.42}
                />
              </g>
            )}

            {/* Contorno craneal, nariz y orejas */}
            <circle
              cx={CENTRO}
              cy={CENTRO}
              r={RADIO}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.65}
              strokeWidth={2.4}
            />
            <path
              d={`M ${CENTRO - 22} ${CENTRO - RADIO + 2} L ${CENTRO} ${CENTRO - RADIO - 34} L ${CENTRO + 22} ${CENTRO - RADIO + 2}`}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.7}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <path
              d={`M ${CENTRO - RADIO} ${CENTRO + 30} q -26 -30 0 -60`}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.55}
              strokeWidth={2.2}
            />
            <path
              d={`M ${CENTRO + RADIO} ${CENTRO + 30} q 26 -30 0 -60`}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.55}
              strokeWidth={2.2}
            />

            <text
              x={CENTRO}
              y={CENTRO - RADIO - 44}
              textAnchor="middle"
              fontSize="13"
              fill="currentColor"
              opacity={0.8}
            >
              NASION (nariz)
            </text>
            <text
              x={CENTRO}
              y={CENTRO + RADIO + 30}
              textAnchor="middle"
              fontSize="13"
              fill="currentColor"
              opacity={0.8}
            >
              INION
            </text>
            <text
              x={22}
              y={CENTRO - 6}
              fontSize="11"
              fill="currentColor"
              opacity={0.65}
            >
              Preauricular
            </text>
            <text
              x={TAM - 22}
              y={CENTRO - 6}
              textAnchor="end"
              fontSize="11"
              fill="currentColor"
              opacity={0.65}
            >
              Preauricular
            </text>

            {/* Electrodos */}
            {ELECTRODOS.map((e) => {
              const p = pos(e.id);
              const cfg = GRUPOS[e.grupo];
              const activo = sel === e.id;
              const esOccipital = e.grupo === "occipital";
              const esRef = e.grupo === "referencia";
              const r = esRef ? 19 : esOccipital ? 15 : 13.5;
              return (
                <g
                  key={e.id}
                  onClick={() => setSel(e.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={r + (activo ? 4.5 : 0)}
                    fill={activo ? cfg.color : cfg.fondo}
                    stroke={cfg.color}
                    strokeWidth={activo ? 2.8 : 1.7}
                  />
                  <text
                    x={p.x}
                    y={p.y + 4}
                    textAnchor="middle"
                    fontSize={esRef ? 12 : 12.5}
                    fontWeight={700}
                    fill={activo ? "#FFFFFF" : cfg.color}
                  >
                    {e.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Ficha del electrodo seleccionado */}
        <div className="space-y-3">
          <div
            className="rounded-xl border-2 p-4"
            style={{ borderColor: g.color, background: g.fondo }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold text-white"
                style={{ background: g.color }}
              >
                {info.id}
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">
                  {info.region}{" "}
                  {/izquierda|izquierdo/.test(info.hemisferio)
                    ? "izquierda"
                    : /derecha|derecho/.test(info.hemisferio)
                      ? "derecha"
                      : ""}
                </p>
                <p className="text-[11px] text-muted">
                  Lóbulo {GRUPOS[info.grupo].etiqueta} · hemisferio{" "}
                  {info.hemisferio}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed">
              <b className="text-fg">Función:</b> {info.funcion}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed">
              <b className="text-fg">Ritmos característicos:</b> {info.ritmos}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(GRUPOS) as Grupo[]).map((k) => (
              <span
                key={k}
                className="inline-flex items-center gap-1.5 text-[11px] text-muted"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: GRUPOS[k].color }}
                />
                {GRUPOS[k].etiqueta}
              </span>
            ))}
          </div>

          <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-muted">
            <li>
              • <b className="text-fg">Letras:</b> Fp prefrontal, F frontal, C
              central, T temporal, P parietal, O occipital, A auricular.
            </li>
            <li>
              • <b className="text-fg">Números:</b> impares = izquierda, pares =
              derecha, z = línea media (cero).
            </li>
            <li>
              • <b className="text-fg">10 % y 20 %:</b> distancias relativas
              entre Nasion–Inion y A1–A2 (de ahí el nombre).
            </li>
            <li>
              • <b className="text-cerrados">O1, O2</b> (pulsando en ámbar) son
              los canales clave del <b className="text-fg">Efecto Berger</b>.
            </li>
          </ul>
        </div>
      </div>
    </Tarjeta>
  );
}

const HITOS = [
  {
    anio: "1875",
    corto: "Richard Caton",
    titulo: "Richard Caton",
    desc: "Registra corrientes eléctricas en la corteza expuesta de conejos y monos con un galvanómetro.",
    relevancia: "Primera evidencia de actividad eléctrica cerebral espontánea.",
    img: "/history/1875.png",
    imgAlt:
      "Ilustración: galvanómetro registrando la actividad eléctrica de la corteza de un animal",
    conceptos: ["Actividad en animales", "Galvanómetro", "Corteza expuesta"],
  },
  {
    anio: "1924",
    corto: "Hans Berger",
    titulo: "Hans Berger — Primer EEG humano",
    desc: "El psiquiatra alemán registró por primera vez la actividad eléctrica del cerebro humano con electrodos en el cuero cabelludo (paciente con defecto craneal).",
    relevancia:
      "Nace la electroencefalografía; en 1929 publica el ritmo alfa («onda de Berger») y su bloqueo al abrir los ojos: nuestro experimento.",
    img: "/history/1924.png",
    imgAlt:
      "Ilustración: primer registro de EEG humano y ritmo alfa de Hans Berger",
    conceptos: [
      "Primer EEG humano",
      "Ritmo alfa 8–12 Hz",
      "Bloqueo al abrir los ojos",
    ],
  },
  {
    anio: "1935",
    corto: "Gibbs, Davis & Lennox",
    titulo: "Gibbs, Davis & Lennox",
    desc: "Describen el patrón punta-onda de 3 Hz en las crisis de ausencia (petit mal).",
    relevancia:
      "El EEG se convierte en herramienta diagnóstica de la epilepsia.",
    img: "/history/1935.png",
    imgAlt:
      "Ilustración: registro EEG clínico y patrones de epilepsia tipo punta-onda",
    conceptos: ["EEG clínico", "Punta-onda ~3 Hz", "Patrones de epilepsia"],
  },
  {
    anio: "1958",
    corto: "Herbert Jasper",
    titulo: "Herbert Jasper — Sistema 10-20",
    desc: "La IFSCN adopta el sistema internacional de colocación de electrodos basado en distancias proporcionales.",
    relevancia:
      "Estandariza la posición de los electrodos y hace comparable el EEG entre laboratorios.",
    img: "/history/1958.png",
    imgAlt:
      "Ilustración: colocación de electrodos del sistema internacional 10-20",
    conceptos: ["Sistema 10-20", "Fp · F · C · P · O", "Nasion–Inion"],
  },
  {
    anio: "1968",
    corto: "Rechtschaffen & Kales",
    titulo: "Rechtschaffen & Kales",
    desc: "Manual de estadificación del sueño basado en EEG, EOG y EMG.",
    relevancia:
      "Base de la polisomnografía moderna (actualizada por la AASM en 2007).",
    // El archivo de esta ilustración se llama 1969.png en public/history.
    img: "/history/1969.png",
    imgAlt:
      "Ilustración: persona durmiendo y ondas del sueño (delta, theta y husos)",
    conceptos: ["Manual del sueño", "Fases N1–N3 y REM", "Delta · theta · husos"],
  },
  {
    anio: "1973",
    corto: "Jacques Vidal",
    titulo: "Jacques Vidal — BCI",
    desc: "Acuña el término Brain-Computer Interface en UCLA.",
    relevancia:
      "Origen de las interfaces cerebro-computadora (P300, SSVEP, imaginería motora).",
    img: "/history/1973.png",
    imgAlt: "Ilustración: interfaz cerebro-computadora (BCI) controlada con EEG",
    conceptos: ["Término BCI", "Control con EEG", "Cursor y dispositivos"],
  },
  {
    anio: "2000+",
    corto: "EEG moderno",
    titulo: "EEG inalámbrico, Deep Learning y BIDS",
    desc: "Electrodos secos, sistemas portátiles, redes neuronales y datos abiertos (PhysioNet, OpenNeuro).",
    relevancia:
      "Ciencia abierta y reproducible: usamos PhysioNet eegmmidb con el estándar BIDS-EEG.",
    img: "/history/2000.png",
    imgAlt:
      "Ilustración: gorro de EEG de alta densidad inalámbrico con inteligencia artificial",
    conceptos: [
      "Alta densidad >128 canales",
      "Inalámbrico y portable",
      "IA en tiempo real",
    ],
  },
];

function LineaTiempo() {
  const [i, setI] = useState(1);
  const h = HITOS[i];
  return (
    <Tarjeta className="p-4 sm:p-5">
      <TituloTarjeta sub="Selecciona un año para ver su ficha y relevancia técnica">
        Línea de tiempo histórica del EEG
      </TituloTarjeta>

      <div className="relative flex items-start gap-1 overflow-x-auto pb-2">
        <div className="absolute left-6 right-6 top-[15px] h-0.5 bg-line" />
        {HITOS.map((x, k) => (
          <button
            key={x.anio}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className="relative z-10 flex min-w-[104px] flex-1 flex-col items-center gap-1 px-1"
          >
            <span
              className={cn(
                "num grid h-[30px] w-[30px] place-items-center rounded-full border-2 text-[11px] font-bold transition-all",
                k === i
                  ? "scale-110 border-cerrados bg-cerrados text-white"
                  : "border-line bg-card text-muted",
              )}
            >
              {k + 1}
            </span>
            <span
              className={cn(
                "num text-xs font-bold",
                k === i ? "text-cerrados" : "text-fg",
              )}
            >
              {x.anio}
            </span>
            <span className="text-center text-[10px] leading-tight text-muted">
              {x.corto}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-line bg-soft/60 p-4">
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="num text-3xl font-extrabold text-cerrados">
                  {h.anio}
                </span>
                <div>
                  <p className="text-base font-bold leading-tight">
                    {h.titulo}
                  </p>
                  <p className="text-[11px] text-muted">
                    Hito {i + 1} de {HITOS.length}
                  </p>
                </div>
              </div>
              <Insignia color="cerrados">
                Hito {i + 1} / {HITOS.length}
              </Insignia>
            </div>
            <p className="mt-2 text-sm leading-relaxed">{h.desc}</p>
            <ul
              className="mt-3 flex flex-wrap gap-1.5"
              aria-label="Conceptos clave"
            >
              {h.conceptos.map((c) => (
                <li
                  key={c}
                  className="rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium"
                >
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-3 rounded-lg border-l-4 border-brand bg-brand/8 px-3 py-2 text-xs leading-relaxed">
              <b className="text-brand">Relevancia técnica:</b> {h.relevancia}
            </div>
          </div>
          <figure className="shrink-0 self-center sm:self-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- ilustración local pequeña, sin optimizar. */}
            <img
              src={h.img}
              alt={h.imgAlt}
              width={150}
              height={160}
              loading="lazy"
              decoding="async"
              className="aspect-[15/16] h-auto w-36 rounded-lg border border-line bg-white object-contain p-1 shadow-sm sm:w-44 lg:w-52"
            />
          </figure>
        </div>
      </div>
    </Tarjeta>
  );
}

const MODALIDADES = [
  {
    m: "EEG",
    color: "#F59E0B",
    mide: "Potenciales postsinápticos (eléctrico)",
    temporal: "~1 ms (excelente)",
    espacial: "~1–2 cm (baja)",
    costo: "$ (muy bajo)",
    obs: "Portátil, no invasivo y directo. Baja resolución espacial.",
  },
  {
    m: "MEG",
    color: "#8B5CF6",
    mide: "Campos magnéticos de las mismas corrientes",
    temporal: "~1 ms (excelente)",
    espacial: "~3–5 mm (media-alta)",
    costo: "$$$ (sala blindada, SQUID)",
    obs: "Menos distorsión por el cráneo; solo detecta fuentes tangenciales.",
  },
  {
    m: "fMRI",
    color: "#06B6D4",
    mide: "Señal BOLD (hemodinámica)",
    temporal: "~1–2 s (baja)",
    espacial: "~1–3 mm (excelente)",
    costo: "$$$$ (resonador)",
    obs: "Mide flujo sanguíneo, no actividad eléctrica directa.",
  },
  {
    m: "fNIRS",
    color: "#10B981",
    mide: "Oxi/desoxi-hemoglobina (óptico)",
    temporal: "~100 ms–1 s (media)",
    espacial: "~1–3 cm (baja)",
    costo: "$$ (medio)",
    obs: "Portátil y tolera movimiento; alcanza solo la corteza superficial.",
  },
  {
    m: "ECoG",
    color: "#EC4899",
    mide: "Potenciales sobre la corteza (invasivo)",
    temporal: "~1 ms (excelente)",
    espacial: "~1 mm (muy alta)",
    costo: "$$$ (cirugía)",
    obs: "0.5–1.5 mV sin filtro craneal; solo en neurocirugía.",
  },
];

function TablaModalidades() {
  return (
    <Tarjeta className="p-4 sm:p-5">
      <TituloTarjeta sub="Resolución temporal, espacial, costo y aporte de cada técnica">
        EEG frente a MEG, fMRI, fNIRS y ECoG
      </TituloTarjeta>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[10.5px] uppercase tracking-wider text-muted">
              <th className="py-2 pr-3">Modalidad</th>
              <th className="pr-3">Qué mide</th>
              <th className="pr-3">Res. temporal</th>
              <th className="pr-3">Res. espacial</th>
              <th className="pr-3">Costo</th>
              <th>Observación</th>
            </tr>
          </thead>
          <tbody>
            {MODALIDADES.map((x) => (
              <tr key={x.m} className="border-b border-line/60 align-top">
                <td
                  className="py-2.5 pr-3 font-bold"
                  style={{ color: x.color }}
                >
                  {x.m}
                </td>
                <td className="pr-3 text-xs">{x.mide}</td>
                <td className="num whitespace-nowrap pr-3 text-xs">
                  {x.temporal}
                </td>
                <td className="num whitespace-nowrap pr-3 text-xs">
                  {x.espacial}
                </td>
                <td className="whitespace-nowrap pr-3 text-xs">{x.costo}</td>
                <td className="text-xs text-muted">{x.obs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Tarjeta>
  );
}

export function SeccionContexto() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="02"
        titulo="Contexto neuroanatómico e histórico"
        descripcion="Dónde se colocan los electrodos (10-20), cómo llegamos hasta aquí y cómo se compara el EEG con otras técnicas de neuroimagen."
      />
      {/* <div className="flex items-center gap-2 text-[11px] text-muted">
        <Clock size={13} /> Recorre los 7 hitos históricos y consulta cualquier electrodo del mapa.
      </div> */}
      <LineaTiempo />
      <Mapa1020 />
      {/* <TablaModalidades /> */}
    </section>
  );
}
