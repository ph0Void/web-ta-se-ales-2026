"use client";

import { EncabezadoSeccion } from "@/components/ui/card";
import { BANDAS } from "@/lib/eeg/bands";
import { LaboratorioArtefactos } from "./laboratorio-artefactos";
import { MezcladorRitmos } from "./mezclador-ritmos";

export function SeccionRitmos() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="04"
        titulo="Las 5 bandas del EEG y procesamiento digital"
        descripcion="Caracterización fisiológica de los ritmos cerebrales (δ, θ, α, β, γ), síntesis espectral interactiva y pipeline de limpieza frente a artefactos."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {BANDAS.map((b) => (
          <div
            key={b.id}
            className="rounded-xl border p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            style={{
              borderColor: `${b.color}55`,
              background: b.relleno,
            }}
          >
            <p
              className="text-2xl font-extrabold leading-none"
              style={{ color: b.color }}
            >
              {b.simbolo}
            </p>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-fg">{b.nombre}</span>
              <span className="num text-xs font-medium text-muted">
                {b.id === "gamma" ? "> 30 Hz" : `${b.min}–${b.max} Hz`}
              </span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {b.descripcion}
            </p>
          </div>
        ))}
      </div>
      <MezcladorRitmos />
      {/* <LaboratorioArtefactos /> */}
    </section>
  );
}
