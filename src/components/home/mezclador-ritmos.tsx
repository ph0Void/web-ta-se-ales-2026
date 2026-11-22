"use client";

import { FlaskConical } from "lucide-react";
import { useMemo, useState } from "react";
import { GraficaEspectro } from "@/components/charts/spectrum-chart";
import { GraficaTiempo } from "@/components/charts/time-chart";
import { Boton } from "@/components/ui/button";
import { Insignia, Tarjeta } from "@/components/ui/card";
import { Deslizador } from "@/components/ui/controls";
import { BANDAS } from "@/lib/eeg/bands";
import { welch } from "@/lib/eeg/spectral";
import { ESTADOS_RITMOS, sintetizarRitmos, type AmplitudesRitmos } from "@/lib/eeg/synth";
import type { IdBanda } from "@/lib/eeg/types";

const FS = 256;

/**
 * Mezclador interactivo de ritmos cerebrales (δ, θ, α, β, γ + ruido 1/f):
 * Controles apilados a la izquierda y 2 gráficas anchas apiladas a la derecha (tal como imagen 5).
 */
export function MezcladorRitmos() {
  const [estado, setEstado] = useState("cerrados");
  const [amp, setAmp] = useState<AmplitudesRitmos>(ESTADOS_RITMOS[0].amp);
  const [descomp, setDescomp] = useState(false);

  const sint = useMemo(() => sintetizarRitmos({ ...amp, ruido: Math.max(amp.ruido, 0.01) }, FS, 8, 21), [amp]);
  const n4 = FS * 4;
  const t = useMemo(() => Array.from({ length: n4 }, (_, i) => i / FS), [n4]);
  const psd = useMemo(() => welch(sint.total, FS, { nperseg: 512 }), [sint]);
  const kMax = useMemo(() => {
    const idx = psd.frecuencias.findIndex((f) => f > 60);
    return idx < 0 ? psd.frecuencias.length : idx;
  }, [psd]);

  const elegir = (id: string) => {
    const e = ESTADOS_RITMOS.find((x) => x.id === id);
    if (e) {
      setEstado(id);
      setAmp(e.amp);
    }
  };
  const cambiar = (clave: keyof AmplitudesRitmos, v: number) => {
    setEstado("personalizado");
    setAmp((a) => ({ ...a, [clave]: v }));
  };

  const nombreEstado = ESTADOS_RITMOS.find((x) => x.id === estado)?.nombre ?? "Configuración personalizada";

  return (
    <Tarjeta className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500/15 text-amber-500">
            <FlaskConical size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold tracking-tight">Mezclador interactivo de ritmos cerebrales</h3>
            <p className="text-[11px] text-muted">Simulación didáctica (suma de sinusoides + ruido 1/f; NO es EEG real)</p>
          </div>
        </div>
        <Insignia color="gris">Simulador</Insignia>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {ESTADOS_RITMOS.map((e) => (
          <Boton
            key={e.id}
            tamano="sm"
            variante={estado === e.id ? "primario" : "contorno"}
            onClick={() => elegir(e.id)}
          >
            {e.nombre}
          </Boton>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
        <div className="space-y-3.5">
          {BANDAS.map((b) => (
            <Deslizador
              key={b.id}
              etiqueta={`${b.simbolo} ${b.nombre} (${b.min}–${b.max} Hz)`}
              valor={amp[b.id as IdBanda]}
              min={0}
              max={50}
              paso={0.5}
              decimales={1}
              unidad=" µV"
              color={b.color}
              onCambio={(v) => cambiar(b.id as IdBanda, v)}
            />
          ))}
          <Deslizador
            etiqueta="Ruido 1/f"
            valor={amp.ruido}
            min={0}
            max={20}
            paso={0.5}
            decimales={1}
            unidad=" µV"
            color="#64748B"
            onCambio={(v) => cambiar("ruido", v)}
          />
          <Boton tamano="sm" onClick={() => setDescomp((d) => !d)} className="w-full">
            {descomp ? "Ocultar descomposición por bandas" : "Mostrar descomposición por bandas"}
          </Boton>
        </div>

        <div className="grid gap-3">
          <GraficaTiempo
            altura={215}
            series={[{ nombre: "EEG simulado (suma)", color: "#0EA5E9", x: t, y: sint.total.subarray(0, n4), ancho: 1.3 }]}
            nombreArchivo="mezclador-ritmos"
            sincGrupo="mezcla"
            iaTitulo={`Señal temporal compuesta · ${nombreEstado}`}
            iaSubtitulo={`δ=${amp.delta} µV, θ=${amp.theta} µV, α=${amp.alfa} µV, β=${amp.beta} µV, γ=${amp.gamma} µV, ruido 1/f=${amp.ruido} µV`}
          />
          <GraficaEspectro
            altura={245}
            fmax={60}
            series={[
              {
                nombre: "PSD Welch (nperseg 512)",
                color: "#F59E0B",
                f: psd.frecuencias.subarray(0, kMax),
                y: psd.psd.subarray(0, kMax),
              },
            ]}
            nombreArchivo="mezclador-psd"
            iaTitulo={`Espectro PSD Welch · ${nombreEstado}`}
            iaSubtitulo="Densidad espectral de potencia con bandas δ–γ sombreadas (0–60 Hz)"
          />
        </div>
      </div>

      {descomp && (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {BANDAS.map((b) => (
            <div key={b.id} className="rounded-lg border border-line p-2.5">
              <p className="mb-1 text-xs font-semibold" style={{ color: b.color }}>
                {b.simbolo} {b.nombre} ({amp[b.id as IdBanda].toFixed(1)} µV)
              </p>
              <GraficaTiempo
                altura={130}
                series={[{ nombre: b.nombre, color: b.color, x: t, y: sint.porBanda[b.id as IdBanda].subarray(0, n4), ancho: 1.2 }]}
                sincGrupo="mezcla"
                nombreArchivo={`banda-${b.id}`}
                iaTitulo={`Sub-banda ${b.nombre} (${b.min}–${b.max} Hz)`}
              />
            </div>
          ))}
          <div className="rounded-lg border border-line p-2.5">
            <p className="mb-1 text-xs font-semibold text-muted">Fondo aperiódico 1/f ({amp.ruido.toFixed(1)} µV)</p>
            <GraficaTiempo
              altura={130}
              series={[{ nombre: "Ruido 1/f", color: "#64748B", x: t, y: sint.ruido.subarray(0, n4), ancho: 1 }]}
              sincGrupo="mezcla"
              nombreArchivo="banda-ruido"
              iaTitulo="Componente aperiódica 1/f (ruido rosa)"
            />
          </div>
        </div>
      )}
    </Tarjeta>
  );
}
