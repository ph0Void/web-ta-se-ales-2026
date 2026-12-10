"use client";

import { Brain } from "lucide-react";
import { useMemo, useState } from "react";
import { GraficaTiempo } from "@/components/charts/time-chart";
import {
  EncabezadoSeccion,
  Insignia,
  Tarjeta,
  TituloTarjeta,
} from "@/components/ui/card";
import { Deslizador } from "@/components/ui/controls";
import { TarjetaConduccionVolumen } from "./conduccion-volumen";
import { crearRng } from "@/lib/eeg/synth";
import { cn } from "@/lib/utils";

function TarjetaOrigenCelular({
  polaridad,
  onPolaridad,
}: {
  polaridad: "ppse" | "ppsi";
  onPolaridad: (p: "ppse" | "ppsi") => void;
}) {
  const esPpse = polaridad === "ppse";

  return (
    <Tarjeta className="flex flex-col justify-between p-4 sm:p-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-pink-500/15 text-pink-500">
              <Brain size={18} />
            </span>
            <h3 className="text-base font-bold tracking-tight">
              Origen celular
            </h3>
          </div>
          <div className="flex rounded-lg border border-line bg-soft p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => onPolaridad("ppse")}
              className={cn(
                "rounded-md px-2.5 py-0.5 font-semibold transition-colors",
                esPpse ? "bg-cerrados text-white" : "text-muted hover:text-fg",
              )}
            >
              PPSE
            </button>
            <button
              type="button"
              onClick={() => onPolaridad("ppsi")}
              className={cn(
                "rounded-md px-2.5 py-0.5 font-semibold transition-colors",
                !esPpse ? "bg-abiertos text-white" : "text-muted hover:text-fg",
              )}
            >
              PPSI
            </button>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted">
          La señal del EEG no proviene de los impulsos rápidos de una sola
          neurona, sino de la suma de millones de neuronas piramidales
          trabajando al mismo tiempo en la corteza cerebral (las señales lentas
          PPSE/PPSI, que duran entre 10 y 100 ms).
        </p>

        <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-muted">
          <li>
            •{" "}
            {esPpse ? (
              <>
                Un <b className="text-cerrados">PPSE</b> en la dendrita apical
                crea un <i>sumidero</i> de corriente extracelular (negativo
                arriba) y una <i>fuente</i> en el soma (positivo abajo): un{" "}
                <b className="text-fg">dipolo de corriente</b>.
              </>
            ) : (
              <>
                Un <b className="text-abiertos">PPSI</b> inhibitorio
                hiperpolariza la membrana (entra Cl⁻ / sale K⁺), invirtiendo el
                dipolo: <i>fuente</i> positiva arriba y <i>sumidero</i> negativo
                abajo.
              </>
            )}
          </li>
          <li>
            • Las piramidales están alineadas en paralelo y perpendiculares a la
            corteza → sus dipolos se suman (<i>campo abierto</i>).
          </li>
          <li>
            • Se requiere la sincronía de{" "}
            <span className="num text-fg">~10⁴–10⁷</span> neuronas en{" "}
            <span className="num text-fg">≈ 6 cm²</span> de corteza para una
            señal detectable en el cuero cabelludo.
          </li>
          <li>
            • Giros (radiales) vs. surcos (tangenciales): el EEG es más sensible
            a fuentes radiales; la MEG a tangenciales.
          </li>
        </ul>
      </div>
    </Tarjeta>
  );
}

function psp(t: number, t0: number, tau: number): number {
  const x = (t - t0) / tau;
  return x > 0 ? x * Math.exp(1 - x) : 0;
}

function SumacionSinaptica() {
  const [sincronia, setSincronia] = useState(70);
  const [nReal, setNReal] = useState(5);

  const datos = useMemo(() => {
    const fs = 1000;
    const n = 600;
    const K = 60;
    const rng = crearRng(4);
    const t = Array.from({ length: n }, (_, i) => i / fs);
    const sumaPps = new Array<number>(n).fill(0);
    const sumaAp = new Array<number>(n).fill(0);
    const una = new Array<number>(n).fill(0);
    const s = sincronia / 100;
    for (let k = 0; k < K; k++) {
      const eventos = [0.1, 0.3, 0.5];
      for (const ev of eventos) {
        const sinc = rng() < s;
        const t0 = sinc ? ev + (rng() - 0.5) * 0.008 : rng() * 0.55;
        for (let i = 0; i < n; i++) {
          const v = psp(t[i], t0, 0.012);
          sumaPps[i] += v;
          if (k === 0) una[i] += v;
          const ta = t0 + (rng() - 0.5) * 0.15;
          if (Math.abs(t[i] - ta) < 0.0005) sumaAp[i] += 1;
        }
      }
    }
    return { t, sumaPps, sumaAp, una };
  }, [sincronia]);

  const nNeuronas = 10 ** nReal;
  const teorico =
    nNeuronas * (sincronia / 100) +
    Math.sqrt(nNeuronas) * (1 - sincronia / 100);
  return (
    <Tarjeta className="p-4 sm:p-5">
      <TituloTarjeta
        sub="Simulación paramétrica didáctica: compara la sumación temporal de PPSE (10–100 ms) frente a potenciales de acción (~1 ms)"
        derecha={<Insignia color="gris">Simulador didáctico</Insignia>}
      >
        Sumación espacial y temporal en poblaciones piramidales
      </TituloTarjeta>
      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Deslizador
            etiqueta="Sincronía de las neuronas piramidales"
            valor={sincronia}
            min={0}
            max={100}
            onCambio={setSincronia}
            unidad=" %"
            color="#F59E0B"
          />
          <Deslizador
            etiqueta="Neuronas activas (10^x) en ≈ 6 cm²"
            valor={nReal}
            min={4}
            max={7}
            paso={0.5}
            decimales={1}
            onCambio={setNReal}
          />
          <div className="rounded-lg border border-line bg-soft p-3 text-xs">
            <p className="num">N ≈ {nNeuronas.toExponential(1)} neuronas</p>
            <p className="num mt-1">
              Amplitud relativa ∝ N·s + √N·(1−s) ={" "}
              <b className="text-cerrados">{teorico.toExponential(2)}</b>
            </p>
            <p className="mt-1 text-muted">
              Con baja sincronía la suma crece apenas como √N; con sincronía
              tálamo-cortical (ej. ritmo alfa) crece proporcionalmente a N.
            </p>
          </div>
        </div>
        <GraficaTiempo
          altura={235}
          xTitulo="Tiempo (s)"
          yTitulo="u. arbitrarias"
          nombreArchivo="sumacion-sinaptica"
          iaTitulo="Simulador de sumación sináptica (PPSE vs. Potenciales de acción)"
          iaSubtitulo={`Sincronía=${sincronia}% · N≈10^${nReal} neuronas piramidales`}
          series={[
            {
              nombre: "Suma de PPSE (10–100 ms)",
              color: "#F59E0B",
              x: datos.t,
              y: datos.sumaPps,
              ancho: 1.8,
            },
            {
              nombre: "1 neurona (PPSE ×3)",
              color: "#38BDF8",
              x: datos.t,
              y: datos.una.map((v) => v * 3),
              ancho: 1.2,
              dash: "dot",
            },
            {
              nombre: "Potenciales de acción (~1 ms, asincrónicos)",
              color: "#EC4899",
              x: datos.t,
              y: datos.sumaAp,
              ancho: 1.1,
            },
          ]}
        />
      </div>
    </Tarjeta>
  );
}

export function SeccionTeoria() {
  const [polaridad, setPolaridad] = useState<"ppse" | "ppsi">("ppse");

  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="01"
        titulo="¿De dónde viene la señal de EEG?"
        descripcion="Origen biofísico en potenciales postsinápticos de neuronas piramidales corticales y propagación por conducción de volumen hasta el electrodo."
      />
      {/* <TarjetaOrigenCelular polaridad={polaridad} onPolaridad={setPolaridad} /> */}
      <TarjetaConduccionVolumen polaridad={polaridad} />
      {/* <SumacionSinaptica /> */}
    </section>
  );
}
