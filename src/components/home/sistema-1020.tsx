"use client";

import { useState } from "react";
import { Interruptor } from "@/components/ui/controls";
import { Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { ALIAS_1020_A_1010, INFO_1020, POSICIONES_2D } from "@/lib/eeg/montage";
import { cn } from "@/lib/utils";

const COLOR_LOBULO: Record<string, string> = {
  Frontal: "#8B5CF6",
  Central: "#10B981",
  Temporal: "#3B82F6",
  "Temporal-Parietal": "#06B6D4",
  Parietal: "#EC4899",
  Occipital: "#F59E0B",
  Referencia: "#94A3B8",
};

const R = 150; // radio de la cabeza en píxeles SVG

function pos(nombre: string): { x: number; y: number } {
  if (nombre === "A1") return { x: -1.16, y: -0.05 };
  if (nombre === "A2") return { x: 1.16, y: -0.05 };
  const p = POSICIONES_2D[ALIAS_1020_A_1010[nombre] ?? nombre] ?? { x: 0, y: 0 };
  return p;
}

/** Mapa interactivo SVG del Sistema Internacional 10-20. */
export function Sistema1020() {
  const [sel, setSel] = useState("O1");
  const [lineas, setLineas] = useState(true);
  const info = INFO_1020.find((e) => e.nombre === sel) ?? INFO_1020[0];
  const cx = 200;
  const cy = 190;
  return (
    <Tarjeta>
      <TituloTarjeta
        sub="Haz clic en cualquier electrodo: región cortical, función y ritmos característicos"
        derecha={<Interruptor activo={lineas} onCambio={setLineas} etiqueta="Líneas de referencia" />}
      >
        Sistema Internacional 10-20
      </TituloTarjeta>
      <div className="grid gap-4 md:grid-cols-[minmax(0,420px)_1fr]">
        <svg viewBox="0 0 400 390" className="w-full" role="img" aria-label="Mapa del sistema 10-20">
          {/* orejas y nariz */}
          <path d={`M ${cx - R} ${cy - 20} q -22 4 -20 28 q 2 22 20 24`} className="fill-none stroke-muted" strokeWidth="2.5" />
          <path d={`M ${cx + R} ${cy - 20} q 22 4 20 28 q -2 22 -20 24`} className="fill-none stroke-muted" strokeWidth="2.5" />
          <path d={`M ${cx - 16} ${cy - R + 4} L ${cx} ${cy - R - 24} L ${cx + 16} ${cy - R + 4}`} className="fill-none stroke-muted" strokeWidth="2.5" />
          <circle cx={cx} cy={cy} r={R} className="fill-soft stroke-muted" strokeWidth="2.5" />
          {lineas && (
            <g className="stroke-muted" strokeDasharray="4 4" strokeWidth="1" opacity="0.7">
              <line x1={cx} y1={cy - R} x2={cx} y2={cy + R} />
              <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} />
              <circle cx={cx} cy={cy} r={R * 0.72} fill="none" />
            </g>
          )}
          <text x={cx} y={cy - R - 30} textAnchor="middle" className="fill-muted text-[10px] font-semibold">NASION (nariz)</text>
          <text x={cx} y={cy + R + 22} textAnchor="middle" className="fill-muted text-[10px] font-semibold">INION</text>
          <text x={cx - R - 36} y={cy - 28} textAnchor="middle" className="fill-muted text-[9px]">Preauricular</text>
          <text x={cx + R + 36} y={cy - 28} textAnchor="middle" className="fill-muted text-[9px]">Preauricular</text>
          {INFO_1020.map((e) => {
            const p = pos(e.nombre);
            const px = cx + p.x * R;
            const py = cy - p.y * R;
            const activo = e.nombre === sel;
            const color = COLOR_LOBULO[e.lobulo] ?? "#94A3B8";
            const berger = e.nombre === "O1" || e.nombre === "O2";
            return (
              <g key={e.nombre} onClick={() => setSel(e.nombre)} className="cursor-pointer" role="button" aria-label={`Electrodo ${e.nombre}`}>
                {berger && <circle cx={px} cy={py} r="21" fill="#F59E0B" opacity="0.2" className="animate-pulse" />}
                <circle cx={px} cy={py} r={activo ? 15 : 13} fill={color} opacity={activo ? 1 : 0.85} stroke={activo ? "#0F172A" : "#fff"} strokeWidth={activo ? 3 : 1.5} />
                <text x={px} y={py + 3.5} textAnchor="middle" className="pointer-events-none fill-white text-[9px] font-bold">{e.nombre}</text>
              </g>
            );
          })}
          <text x={cx + 8} y={cy + 4} className="fill-muted text-[8px]">z</text>
        </svg>
        <div className="space-y-3">
          <div className="rounded-lg border border-line p-3" style={{ borderColor: COLOR_LOBULO[info.lobulo] }}>
            <div className="flex items-center gap-2">
              <span className="num grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white" style={{ background: COLOR_LOBULO[info.lobulo] }}>{info.nombre}</span>
              <div>
                <p className="text-sm font-semibold">{info.region}</p>
                <p className="text-xs text-muted">Lóbulo {info.lobulo} · {/\d/.test(info.nombre) ? (parseInt(info.nombre.replace(/\D/g, ""), 10) % 2 ? "hemisferio izquierdo (impar)" : "hemisferio derecho (par)") : info.nombre.endsWith("z") ? "línea media (z)" : "referencia"}</p>
              </div>
            </div>
            <p className="mt-3 text-sm"><b>Función:</b> {info.funcion}</p>
            <p className="mt-1 text-sm"><b>Ritmos característicos:</b> {info.ritmos}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(COLOR_LOBULO).map(([n, c]) => (
              <span key={n} className="flex items-center gap-1 text-[11px] text-muted"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{n}</span>
            ))}
          </div>
          <ul className="space-y-1 text-xs text-muted">
            <li>• <b className="text-fg">Letras:</b> Fp prefrontal, F frontal, C central, T temporal, P parietal, O occipital, A auricular.</li>
            <li>• <b className="text-fg">Números:</b> impares = izquierda, pares = derecha, <b>z</b> = línea media (zero).</li>
            <li>• <b className="text-fg">10 % y 20 %:</b> distancias relativas entre Nasion–Inion y A1–A2 (de ahí el nombre).</li>
            <li className={cn("text-cerrados")}>• O1, O2 (pulsando en ámbar) son los canales clave del Efecto Berger.</li>
          </ul>
        </div>
      </div>
    </Tarjeta>
  );
}
