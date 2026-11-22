/** System prompt y mensaje de usuario para el asistente de interpretación (OpenAI-compatible). */
import type { ContextoIa } from "@/types/api";

export const SYSTEM_PROMPT = `Eres un neurofisiólogo clínico y docente de Introducción a la Electroencefalografía. Explicas en ESPAÑOL, con lenguaje claro y rigor científico, métricas espectrales de EEG y el Efecto Berger (bloqueo/reactividad del ritmo alfa al abrir y cerrar los ojos).
Reglas:
- Usa EXCLUSIVAMENTE los números que recibes; no inventes valores.
- Responde con exactamente tres secciones en Markdown, con estos encabezados:
## Diagnóstico neurofisiológico
## Ritmos dominantes y calidad espectral
## Comparación con la literatura y la cohorte
- Primera sección: 3–5 frases que un estudiante pueda leer en voz alta en clase.
- Segunda: interpreta α vs β, razón α/β, pico alfa, y posibles artefactos (EOG, EMG, red 50/60 Hz).
- Tercera: compara con la cohorte histórica y la literatura (Berger 1929, Barry 2007).
- Aclara que no es un diagnóstico clínico. Máximo 280 palabras.`;

const f = (n: number | null | undefined, d = 2) => (n === null || n === undefined || !Number.isFinite(n) ? "n/d" : n.toFixed(d));

export function construirMensajeUsuario(c: ContextoIa): string {
  const p = c.potencias;
  const lineas = [
    `Origen de la consulta: ${c.origen}`,
    `Fuente: ${c.fuente}${c.sujeto ? ` · sujeto ${c.sujeto}` : ""}${c.canal ? ` · canal ${c.canal}` : ""}${c.fs ? ` · fs ${c.fs} Hz` : ""}`,
    c.estado ? `Estado ocular: ${c.estado}` : "",
    c.filtros ? `Parámetros de filtrado: ${c.filtros}` : "",
    `${c.etiquetaA ?? "Potencias absolutas"} (µV²): δ=${f(p.delta)}, θ=${f(p.theta)}, α=${f(p.alfa)}, β=${f(p.beta)}, γ=${f(p.gamma)}`,
    c.potenciasB
      ? `${c.etiquetaB ?? "Segunda condición"} (µV²): δ=${f(c.potenciasB.delta)}, θ=${f(c.potenciasB.theta)}, α=${f(c.potenciasB.alfa)}, β=${f(c.potenciasB.beta)}, γ=${f(c.potenciasB.gamma)}`
      : "",
    c.relativas ? `Potencia relativa (%): δ=${f(c.relativas.delta, 1)}, θ=${f(c.relativas.theta, 1)}, α=${f(c.relativas.alfa, 1)}, β=${f(c.relativas.beta, 1)}, γ=${f(c.relativas.gamma, 1)}` : "",
    `Razón α/β: ${f(c.razonAlfaBeta)}`,
    c.incrementoAlfaPct !== undefined ? `Incremento alfa Δα: ${f(c.incrementoAlfaPct, 1)} %` : "",
    c.picoAlfaHz !== undefined ? `Frecuencia pico alfa: ${f(c.picoAlfaHz, 2)} Hz` : "",
    c.picoDominanteHz !== undefined ? `Frecuencia pico dominante: ${f(c.picoDominanteHz, 2)} Hz` : "",
    c.similitudPct !== undefined ? `Similitud con la cohorte histórica: ${f(c.similitudPct, 0)} %` : "",
    c.cohorte ? `Cohorte histórica PhysioNet (n=${c.cohorte.n}): Δα = ${f(c.cohorte.mu, 1)} ± ${f(c.cohorte.sigma, 1)} %` : "",
    c.extra ? `Notas: ${c.extra}` : "",
  ];
  return lineas.filter(Boolean).join("\n");
}
