"use client";

import Image from "next/image";
import type { NodoTelemetria } from "@/lib/eeg/types";
import { cn } from "@/lib/utils";

function Sparkline({ series, ancho = 260, alto = 54 }: { series: { y: number[]; color: string }[]; ancho?: number; alto?: number }) {
  const todos = series.flatMap((s) => s.y);
  if (todos.length === 0) return null;
  const mn = Math.min(...todos);
  const mx = Math.max(...todos);
  const rango = mx - mn || 1;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" height={alto} className="overflow-visible">
      {series.map((s, k) => (
        <polyline
          key={k}
          fill="none"
          stroke={s.color}
          strokeWidth="1.35"
          points={s.y
            .map((v, i) => `${(i / Math.max(1, s.y.length - 1)) * ancho},${alto - ((v - mn) / rango) * (alto - 4) - 2}`)
            .join(" ")}
        />
      ))}
    </svg>
  );
}

function MiniPsd({ f, p, pico }: { f: number[]; p: number[]; pico: number | null }) {
  const ancho = 260;
  const alto = 66;
  const ys = p.map((v) => Math.log10(Math.max(v, 1e-6)));
  const mn = Math.min(...ys);
  const mx = Math.max(...ys);
  const fmax = f[f.length - 1] || 45;
  const x = (hz: number) => (hz / fmax) * ancho;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width="100%" height={alto}>
      <rect x={x(8)} y="0" width={x(12) - x(8)} height={alto} fill="#F59E0B" opacity="0.22" />
      <polyline
        fill="none"
        stroke="#F59E0B"
        strokeWidth="1.6"
        points={ys.map((v, i) => `${x(f[i])},${alto - ((v - mn) / (mx - mn || 1)) * (alto - 6) - 3}`).join(" ")}
      />
      {pico !== null && <line x1={x(pico)} x2={x(pico)} y1="0" y2={alto} stroke="#EF4444" strokeDasharray="3 3" />}
      <text x="2" y="10" className="fill-muted" fontSize="9">
        0 Hz
      </text>
      <text x={ancho - 2} y="10" textAnchor="end" className="fill-muted" fontSize="9">
        {fmax.toFixed(0)} Hz
      </text>
    </svg>
  );
}

export function NodoPreview({ nodo, miniatura }: { nodo: NodoTelemetria; miniatura: string | null }) {
  const p = nodo.previewData;
  switch (p.tipo) {
    case "ojo":
      return (
        <div className="flex items-center gap-3">
          {miniatura ? (
            <Image
              src={miniatura}
              alt="Fotograma analizado"
              width={112}
              height={96}
              unoptimized
              className="h-24 w-28 shrink-0 rounded-lg border border-line bg-slate-950 object-contain"
            />
          ) : (
            <div className="grid h-20 w-24 shrink-0 place-items-center rounded-lg bg-soft text-[10px] text-muted">
              sin imagen
            </div>
          )}
          <div className="num min-w-0 space-y-0.5 text-xs">
            <p>
              EAR <b className="text-base">{p.ear !== null ? p.ear.toFixed(3) : "—"}</b>
            </p>
            <p className={p.estado === "cerrados" ? "font-bold text-cerrados" : "font-bold text-abiertos"}>
              {p.estado ? (p.estado === "abiertos" ? "OJOS ABIERTOS" : "OJOS CERRADOS") : "—"}
            </p>
            <p className="truncate text-muted">
              {p.confianza !== null ? `${Math.round(p.confianza * 100)} % certeza` : p.fuente}
            </p>
          </div>
        </div>
      );
    case "disparador":
      return (
        <div className="text-xs">
          <p>
            Estado confirmado:{" "}
            <b className={p.estadoConfirmado === "cerrados" ? "text-cerrados" : "text-abiertos"}>
              {p.estadoConfirmado ? p.estadoConfirmado.toUpperCase() : "—"}
            </b>
          </p>
          <p className="num mt-1 text-muted">
            Retardo: {p.retardoMs} ms · origen {p.fuente}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full w-full bg-ok" />
          </div>
        </div>
      );
    case "segmento":
      return (
        <div>
          <Sparkline series={[{ y: p.onda, color: "#94A3B8" }]} />
          <p className="num mt-1 text-[10px] text-muted">
            {p.segmento} · {p.canal} · {p.t0.toFixed(1)}–{p.t1.toFixed(1)} s · EEG crudo
          </p>
        </div>
      );
    case "filtro":
      return (
        <div>
          <Sparkline
            series={[
              { y: p.antes, color: "#94A3B8" },
              { y: p.despues, color: "#10B981" },
            ]}
          />
          <p className="num mt-1 text-[10px] text-muted">
            <span className="text-slate-400">━ antes</span> · <span className="text-ok">━ después</span> · Notch{" "}
            {p.notchHz ?? "off"} Hz + BP {p.fmin}–{p.fmax} Hz
          </p>
        </div>
      );
    case "ica":
      return (
        <div>
          <Sparkline
            series={[
              { y: p.antes, color: "#94A3B8" },
              { y: p.despues, color: "#8B5CF6" },
            ]}
          />
          <p className="num mt-1 text-[10px] text-muted">
            IC removidos: {p.removidos.length ? p.removidos.map((i) => `IC${i + 1}`).join(", ") : "ninguno"} · α conservada{" "}
            {p.alfaConservadaPct !== null ? `${p.alfaConservadaPct.toFixed(1)} %` : "—"}
          </p>
        </div>
      );
    case "espectro":
      return (
        <div>
          <MiniPsd f={p.frecuencias} p={p.psd} pico={p.picoHz} />
          <p className="num text-[10px] text-muted">
            PSD Welch (log) · banda α sombreada · pico {p.picoHz !== null ? `${p.picoHz.toFixed(1)} Hz` : "—"}
          </p>
        </div>
      );
    case "clasificacion": {
      const max = Math.max(p.alfa, p.beta, 1e-6);
      return (
        <div className="space-y-1.5 text-xs">
          {[
            ["α", p.alfa, "#F59E0B"],
            ["β", p.beta, "#06B6D4"],
          ].map(([n, v, c]) => (
            <div key={n as string} className="flex items-center gap-2">
              <span className="w-3 font-bold" style={{ color: c as string }}>
                {n}
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded bg-line">
                <div className="h-full" style={{ width: `${((v as number) / max) * 100}%`, background: c as string }} />
              </div>
              <span className="num w-16 text-right">{(v as number).toFixed(1)}</span>
            </div>
          ))}
          <p className="num text-muted">
            α/β = {p.razon.toFixed(2)} · Δα {p.deltaAlfaPct >= 0 ? "+" : ""}
            {p.deltaAlfaPct.toFixed(0)} % · EEG: {p.estadoEeg} · {p.concordancia ? "concuerda ✓" : "no concuerda ✗"}
          </p>
        </div>
      );
    }
    case "resultado":
      return (
        <div className="text-center">
          <p className={cn("text-lg font-extrabold", p.estado === "cerrados" ? "text-cerrados" : "text-abiertos")}>
            {p.titulo}
          </p>
          <p className="num text-xs text-muted">
            α {p.alfa.toFixed(1)} µV² · α/β {p.razon.toFixed(2)} · Δα {p.deltaAlfaPct >= 0 ? "+" : ""}
            {p.deltaAlfaPct.toFixed(0)} %
          </p>
        </div>
      );
    default:
      return <p className="text-xs text-muted">Aún sin datos: activa la cámara o elige una foto de muestra.</p>;
  }
}
