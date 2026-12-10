"use client";

import { Waves } from "lucide-react";
import { useEffect, useState } from "react";
import { Insignia, Tarjeta } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Capa {
  id: "electrodo" | "cuero" | "craneo" | "lcr" | "corteza";
  nombre: string;
  corto: string;
  sigma: string;
  espesor: string;
  acento: string;
  resumen: string;
}

const CAPAS: Capa[] = [
  {
    id: "electrodo",
    nombre: "Electrodo Ag/AgCl",
    corto: "Electrodo Ag/AgCl",
    sigma: "Z < 5–10 kΩ (con gel)",
    espesor: "Copa Ø 6–10 mm",
    acento: "#22D3EE",
    resumen:
      "Transduce las corrientes iónicas del cuero cabelludo en corriente electrónica sin polarizarse.",
  },
  {
    id: "cuero",
    nombre: "Cuero cabelludo",
    corto: "Cuero cabelludo",
    sigma: "σ ≈ 0.33 S/m",
    espesor: "5–7 mm",
    acento: "#D97706",
    resumen:
      "Tejido blando bien vascularizado: conduce la corriente tangencialmente antes de llegar al electrodo. La señal que sobrevive a todo el trayecto cae a 10–100 µV.",
  },
  {
    id: "craneo",
    nombre: "Cráneo (compacto y esponjoso)",
    corto: "Cráneo",
    sigma: "σ ≈ 0.0042 S/m (≈ 1/80)",
    espesor: "5–7 mm",
    acento: "#94A3B8",
    resumen:
      "Conductividad ~80× menor que el tejido blando. Actúa como filtro espacial pasa-bajos: atenúa la amplitud y difumina el campo sobre varios centímetros cuadrados.",
  },
  {
    id: "lcr",
    nombre: "Líquido cefalorraquídeo (LCR)",
    corto: "Líquido cefalorraquídeo",
    sigma: "σ ≈ 1.79 S/m (muy alto)",
    espesor: "1–3 mm",
    acento: "#38BDF8",
    resumen:
      "Medio salino muy conductor: desvía parte de la corriente lateralmente (shunting) antes de que atraviese la barrera resistiva del cráneo.",
  },
  {
    id: "corteza",
    nombre: "Corteza (neuronas piramidales)",
    corto: "Corteza",
    sigma: "σ ≈ 0.33 S/m · 0.5–1.5 mV ECoG",
    espesor: "≈ 2.5–3 mm",
    acento: "#C084FC",
    resumen:
      "Las dendritas apicales alineadas en paralelo generan dipolos de corriente (sumidero − arriba en PPSE, fuente + en el soma) cuya suma sincrónica produce el campo abierto que se propaga hasta el electrodo.",
  },
];

type Polaridad = "ppse" | "ppsi";

/** Orden del recorrido de la señal: corteza → LCR → cráneo → cuero → electrodo. */
const ORDEN_PASOS: Capa["id"][] = [
  "corteza",
  "lcr",
  "craneo",
  "cuero",
  "electrodo",
];

/**
 * Diagrama anatómico curvo AMPLIADO y animado de la conducción de volumen.
 * Cada capa es clicable; la animación muestra el dipolo, la dispersión del campo
 * por el LCR, la atenuación en el cráneo y la llegada de la señal al electrodo.
 */
export function TarjetaConduccionVolumen({
  polaridad = "ppse",
}: {
  polaridad?: Polaridad;
}) {
  const [activa, setActiva] = useState<Capa["id"]>("craneo");
  const [paso, setPaso] = useState(0);
  const info = CAPAS.find((c) => c.id === activa) ?? CAPAS[2];
  const esPpse = polaridad === "ppse";

  // Recorrido automático didáctico: corteza → LCR → cráneo → cuero → electrodo
  useEffect(() => {
    const t = setInterval(
      () => setPaso((p) => (p + 1) % ORDEN_PASOS.length),
      2600,
    );
    return () => clearInterval(t);
  }, []);

  const xDipolos = [176, 200, 224, 248, 272, 296];
  const capaPaso = ORDEN_PASOS[paso];
  const resaltar = (id: Capa["id"]) => activa === id || capaPaso === id;
  // Clic en una capa/chip: fija su ficha Y salta el recorrido a esa etapa,
  // para que la animación de la señal continúe desde ahí.
  const seleccionar = (id: Capa["id"]) => {
    setActiva(id);
    setPaso(ORDEN_PASOS.indexOf(id));
  };
  // Pulso de la señal SEGÚN LA ETAPA: nace fuerte en la corteza, cruza el LCR
  // casi intacto, se atenúa en el cráneo y llega débil al electrodo.
  const pulsoEtapa: Record<
    Capa["id"],
    { translate: string; trazo: string; opacidad: string; color: string }
  > = {
    corteza: {
      translate: "0 14; 0 0; 0 -12",
      trazo: "5.5;5.5;4.6",
      opacidad: "0.95;0.95;0.85",
      color: "#22D3EE",
    },
    lcr: {
      translate: "0 -28; 0 -40; 0 -52",
      trazo: "4.6;4.6;3.2",
      opacidad: "0.9;0.88;0.7",
      color: "#38BDF8",
    },
    craneo: {
      translate: "0 -62; 0 -80; 0 -98",
      trazo: "2.6;2.3;1.8",
      opacidad: "0.55;0.45;0.4",
      color: "#7DD3FC",
    },
    cuero: {
      translate: "0 -108; 0 -120; 0 -130",
      trazo: "1.6;1.5;1.3",
      opacidad: "0.4;0.35;0.3",
      color: "#94A3B8",
    },
    electrodo: {
      translate: "0 -134; 0 -142; 0 -146",
      trazo: "1.4;1.2;1.2",
      opacidad: "0.35;0.5;0",
      color: "#A5F3FC",
    },
  };
  const pulso = pulsoEtapa[capaPaso];
  const esEtapaElectrodo = capaPaso === "electrodo";
  const opacidadSenal = esEtapaElectrodo
    ? 1
    : capaPaso === "cuero"
      ? 0.55
      : 0.3;

  return (
    <Tarjeta className="p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sky-500/15 text-sky-500">
            <Waves size={17} />
          </span>
          <div>
            <h3 className="text-base font-bold tracking-tight">
              Conducción de volumen
            </h3>
          </div>
        </div>
        {/* <Insignia color="brand">Interactivo · animado por capas</Insignia> */}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Diagrama grande */}
        <div className="space-y-2.5">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1020] p-1.5 shadow-inner">
            <svg
              viewBox="0 0 500 430"
              className="w-full select-none"
              role="img"
              aria-label="Animación interactiva de la conducción de volumen cortical"
            >
              <defs>
                <marker
                  id="punta"
                  markerWidth="8"
                  markerHeight="8"
                  refX="4"
                  refY="5.5"
                  orient="auto"
                >
                  <path d="M0,0 L8,4.5 L0,9 z" fill="#E9D5FF" />
                </marker>
                <radialGradient id="haloElectrodo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
                </radialGradient>
                <clipPath id="monitorClip">
                  <rect x="336" y="34" width="144" height="18" />
                </clipPath>
                <filter
                  id="brillo"
                  x="-25%"
                  y="-25%"
                  width="150%"
                  height="150%"
                >
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation="5"
                    floodColor="#38BDF8"
                    floodOpacity="0.9"
                  />
                </filter>
                <filter
                  id="brilloAmbar"
                  x="-25%"
                  y="-25%"
                  width="150%"
                  height="150%"
                >
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation="5"
                    floodColor="#FBBF24"
                    floodOpacity="0.9"
                  />
                </filter>
              </defs>

              {/* Cascos anatómicos: corteza, LCR, cráneo, cuero */}
              <g
                onClick={() => seleccionar("corteza")}
                className="cursor-pointer"
              >
                <path
                  d="M 26 214 Q 250 128 474 214 L 474 412 L 26 412 Z"
                  fill={resaltar("corteza") ? "#3B1D6E" : "#281547"}
                  stroke={resaltar("corteza") ? "#C084FC" : "#4C2882"}
                  strokeWidth={resaltar("corteza") ? 3 : 1.3}
                />
                <text
                  x="40"
                  y="240"
                  fill="#E9D5FF"
                  fontSize="12.5"
                  fontWeight="700"
                >
                  Corteza (sustancia gris)
                </text>
                <text x="40" y="256" fill="#C4B5FD" fontSize="10.5">
                  generadora de dipolos
                </text>
              </g>

              <g onClick={() => seleccionar("lcr")} className="cursor-pointer">
                <path
                  d="M 26 180 Q 250 96 474 180 L 474 196 Q 250 112 26 196 Z"
                  fill={resaltar("lcr") ? "#0284C7" : "#0E4F70"}
                  stroke={resaltar("lcr") ? "#38BDF8" : "transparent"}
                  strokeWidth="2"
                  filter={resaltar("lcr") ? "url(#brillo)" : undefined}
                />
                <text
                  x="40"
                  y="192"
                  fill="#7DD3FC"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  LCR (σ alta)
                </text>
              </g>

              <g onClick={() => seleccionar("craneo")} className="cursor-pointer">
                <path
                  d="M 26 146 Q 250 62 474 146 L 474 174 Q 250 90 26 174 Z"
                  fill={resaltar("craneo") ? "#64748B" : "#475569"}
                  stroke={resaltar("craneo") ? "#E2E8F0" : "transparent"}
                  strokeWidth="2"
                  filter={resaltar("craneo") ? "url(#brillo)" : undefined}
                />
                <text
                  x="40"
                  y="164"
                  fill="#F1F5F9"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  Cráneo (σ ≈ 1/80 del tejido blando)
                </text>
              </g>

              <g onClick={() => seleccionar("cuero")} className="cursor-pointer">
                <path
                  d="M 26 110 Q 250 26 474 110 L 474 140 Q 250 56 26 140 Z"
                  fill={resaltar("cuero") ? "#B45309" : "#854D0E"}
                  stroke={resaltar("cuero") ? "#FBBF24" : "transparent"}
                  strokeWidth="2"
                  filter={resaltar("cuero") ? "url(#brilloAmbar)" : undefined}
                />
                <text
                  x="40"
                  y="128"
                  fill="#FDE68A"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  Cuero cabelludo
                </text>
              </g>

              {/* Dipolos piramidales con carga viajando */}
              <g
                onClick={() => seleccionar("corteza")}
                className="cursor-pointer"
              >
                {xDipolos.map((x, idx) => (
                  <g key={x}>
                    <text
                      x={x}
                      y="206"
                      textAnchor="middle"
                      fill={esPpse ? "#F9A8D4" : "#7DD3FC"}
                      fontSize="15"
                      fontWeight="800"
                    >
                      {esPpse ? "−" : "+"}
                    </text>
                    <line
                      x1={x}
                      y1={esPpse ? 214 : 342}
                      x2={x}
                      y2={esPpse ? 342 : 216}
                      stroke="#E9D5FF"
                      strokeWidth="2.4"
                      markerEnd="url(#punta)"
                      opacity="0.95"
                    />
                    <circle
                      cx={x}
                      cy="220"
                      r="3.6"
                      fill={esPpse ? "#F472B6" : "#38BDF8"}
                    >
                      <animate
                        attributeName="cy"
                        values={esPpse ? "216;338" : "338;216"}
                        dur="1.7s"
                        begin={`${idx * 0.16}s`}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="1;0.2"
                        dur="1.7s"
                        begin={`${idx * 0.16}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                    <text
                      x={x}
                      y="372"
                      textAnchor="middle"
                      fill={esPpse ? "#86EFAC" : "#F9A8D4"}
                      fontSize="15"
                      fontWeight="800"
                    >
                      {esPpse ? "+" : "−"}
                    </text>
                  </g>
                ))}
                <text
                  x="40"
                  y="318"
                  fill="#FDE047"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  Dipolo de corriente
                </text>
                <text x="40" y="333" fill="#FEF08A" fontSize="10.5">
                  {esPpse ? "(sumidero − arriba," : "(fuente + arriba,"}
                </text>
                <text x="40" y="346" fill="#FEF08A" fontSize="10.5">
                  {esPpse ? "fuente + abajo)" : "sumidero − abajo)"}
                </text>
                <text
                  x="352"
                  y="300"
                  fill="#F5D0FE"
                  fontSize="11"
                  fontWeight="600"
                >
                  Dendritas apicales
                </text>
                <text x="352" y="314" fill="#F5D0FE" fontSize="11">
                  alineadas en paralelo
                </text>
                <text
                  x="352"
                  y="360"
                  fill="#E2E8F0"
                  fontSize="11"
                  fontWeight="600"
                >
                  Somas (capa V)
                </text>
              </g>

              {/* Pulso ascendente SEGÚN LA ETAPA en curso (key reinicia el SMIL
                  al cambiar de paso): fuerte en corteza/LCR, atenuado en el cráneo */}
              <g key={capaPaso} pointerEvents="none">
                {[
                  "M 150 252 Q 250 176 350 252",
                  "M 186 240 Q 250 178 314 240",
                  "M 214 230 Q 250 186 286 230",
                ].map((d) => (
                  <path
                    key={d}
                    d={d}
                    fill="none"
                    stroke={pulso.color}
                    strokeWidth={pulso.trazo.split(";")[0]}
                    strokeLinecap="round"
                    opacity={pulso.opacidad.split(";")[0]}
                  >
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      calcMode="linear"
                      values={pulso.translate}
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      calcMode="linear"
                      values={pulso.opacidad}
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="stroke-width"
                      calcMode="linear"
                      values={pulso.trazo}
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                  </path>
                ))}
              </g>

              {/* Dispersión del campo por LCR hacia el electrodo */}
              <path
                d="M 150 236 Q 250 60 350 236"
                fill="none"
                stroke="#FDE047"
                strokeWidth="1.6"
                strokeDasharray="5 5"
                opacity="0.85"
                pointerEvents="none"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="20"
                  to="0"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              </path>
              <path
                d="M 186 232 Q 250 96 314 232"
                fill="none"
                stroke="#FACC15"
                strokeWidth="1.4"
                strokeDasharray="4 4"
                opacity="0.9"
                pointerEvents="none"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="14"
                  to="0"
                  dur="1.15s"
                  repeatCount="indefinite"
                />
              </path>

              {/* Electrodo con halo pulsante */}
              <g
                onClick={() => seleccionar("electrodo")}
                className="cursor-pointer"
              >
                <circle cx="250" cy="52" r="30" fill="url(#haloElectrodo)">
                  {/* Destella fuerte solo cuando la señal llega (etapa electrodo) */}
                  <animate
                    attributeName="r"
                    values={esEtapaElectrodo ? "20;44;20" : "26;32;26"}
                    dur={esEtapaElectrodo ? "0.9s" : "2.6s"}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values={
                      esEtapaElectrodo ? "0.35;0.95;0.35" : "0.35;0.55;0.35"
                    }
                    dur={esEtapaElectrodo ? "0.9s" : "2.6s"}
                    repeatCount="indefinite"
                  />
                </circle>
                {/* Cable y mini-monitor de la señal registrada (como en el SVG) */}
                <path
                  d="M 272 44 Q 300 22 326 30"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  pointerEvents="none"
                />
                <rect
                  x="326"
                  y="10"
                  width="164"
                  height="60"
                  rx="10"
                  fill="#0F1B33"
                  fillOpacity="0.95"
                  stroke="#22D3EE"
                  strokeOpacity={esEtapaElectrodo ? 0.9 : 0.4}
                  strokeWidth="1.2"
                  pointerEvents="none"
                />
                <circle
                  cx="338"
                  cy="24"
                  r="3"
                  fill="#22D3EE"
                  pointerEvents="none"
                />
                <text
                  x="346"
                  y="28"
                  fill="#E2E8F0"
                  fontSize="10.5"
                  fontWeight="700"
                  pointerEvents="none"
                >
                  Señal registrada
                </text>
                <g clipPath="url(#monitorClip)" pointerEvents="none">
                  <path
                    d="M 336 43 q 7 -7 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    opacity={opacidadSenal}
                  >
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      calcMode="linear"
                      values="0 0; -30 0"
                      dur="1.2s"
                      repeatCount="indefinite"
                    />
                  </path>
                </g>
                <text
                  x="338"
                  y="63"
                  fill="#67E8F9"
                  fontSize="9.5"
                  pointerEvents="none"
                >
                  {esEtapaElectrodo
                    ? "10–100 µV · ¡señal muy debilitada!"
                    : "en camino… aún no llega"}
                </text>
                <rect
                  x="228"
                  y="40"
                  width="44"
                  height="17"
                  rx="5"
                  fill="#22D3EE"
                  stroke={resaltar("electrodo") ? "#FFFFFF" : "#0891B2"}
                  strokeWidth={resaltar("electrodo") ? 2.8 : 1.2}
                  filter={resaltar("electrodo") ? "url(#brillo)" : undefined}
                />
              </g>

              {/* Leyenda de atenuación */}
              <g pointerEvents="none">
                <rect
                  x="330"
                  y="186"
                  width="138"
                  height="58"
                  rx="8"
                  fill="#0F1B33"
                  opacity="0.9"
                />
                <text x="342" y="204" fill="#CBD5E1" fontSize="10.5">
                  Atenuación del campo
                </text>
                <text x="342" y="219" fill="#F472B6" fontSize="10">
                  corteza ≈ 1.5 mV
                </text>
                <text x="342" y="232" fill="#FBBF24" fontSize="10">
                  cuero cabelludo ≈ 30 µV
                </text>
              </g>
            </svg>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CAPAS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={activa === c.id}
                onClick={() => seleccionar(c.id)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all",
                  capaPaso === c.id
                    ? "bg-soft shadow-sm"
                    : "border-line text-muted hover:text-fg",
                )}
                style={
                  capaPaso === c.id
                    ? { borderColor: c.acento, color: c.acento }
                    : undefined
                }
              >
                {c.corto}
              </button>
            ))}
          </div>
        </div>

        {/* Explicación de la capa seleccionada */}
        <div className="space-y-3 text-sm leading-relaxed text-muted">
          <div>
            <p className="font-semibold text-fg">
              ¿Cómo nace la electricidad en nuestras neuronas y viaja a través
              de las capas de la cabeza hasta llegar al electrodo?
            </p>
            <p>
              El EEG no nace de una sola neurona, sino de la{" "}
              <strong className="font-semibold text-fg">
                suma de millones de neuronas piramidales
              </strong>{" "}
              activas a la vez en la corteza. Sus ondas lentas (10–100 ms)
              —<strong className="font-semibold text-fg">PPSE</strong> (
              <em>potenciales postsinápticos excitatorios</em>) y{" "}
              <strong className="font-semibold text-fg">PPSI</strong> (
              <em>inhibitorios</em>)— se propagan por conducción de volumen y
              deben cruzar el{" "}
              <strong className="font-semibold text-fg">LCR</strong>, el{" "}
              <strong className="font-semibold text-fg">cráneo</strong> y el
              cuero cabelludo. El cráneo, ~80× menos conductor, actúa como{" "}
              <strong className="font-semibold text-fg">
                filtro espacial pasa-bajos
              </strong>{" "}
              que difumina la señal y limita la precisión al ubicar su origen
              a unos pocos centímetros.
            </p>
          </div>

          <div>
            <p className="font-semibold text-fg">Consecuencias prácticas</p>
            <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed marker:text-muted">
              <li>
                <strong className="font-semibold text-fg">Amplitud:</strong>{" "}
                <span className="num font-semibold text-fg">10–100 µV</span>{" "}
                en el cuero cabelludo, frente a 0.5–1.5 mV en ECoG.
              </li>
              <li>
                <strong className="font-semibold text-fg">
                  Problema inverso:
                </strong>{" "}
                infinitas fuentes explican el mismo mapa; se resuelve con
                dipolos, LORETA o beamforming.
              </li>
              <li>
                <strong className="font-semibold text-fg">Referencia:</strong>{" "}
                el EEG mide <em>diferencias</em> de potencial, siempre
                relativas a una referencia.
              </li>
            </ul>
          </div>

          <div
            className="rounded-xl border-2 bg-soft/60 p-3.5 transition-colors"
            style={{ borderColor: info.acento }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-1.5">
              <p className="font-bold text-fg" style={{ color: info.acento }}>
                {info.nombre}
              </p>
              <span className="num text-[11px] font-semibold text-fg">
                {info.sigma} · {info.espesor}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-fg/90">
              {info.resumen}
            </p>
          </div>
        </div>
      </div>
    </Tarjeta>
  );
}
