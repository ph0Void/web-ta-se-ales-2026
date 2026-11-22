"use client";

import { EncabezadoSeccion } from "@/components/ui/card";
import { LaboratorioStft } from "./laboratorio-stft";

export function SeccionEspectral() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion numero="05" titulo="Análisis espectral y tiempo-frecuencia" descripcion="FFT unilateral, PSD de Welch con fondo aperiódico 1/f, espectrogramas STFT y el principio de incertidumbre Δf·Δt ≈ 1." />
      <LaboratorioStft />
    </section>
  );
}
