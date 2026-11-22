/**
 * Interpretación analítica LOCAL basada en reglas neurofisiológicas.
 * Se usa cuando no hay API Key (o la API falla) para que la exposición nunca se caiga.
 * Produce las mismas tres secciones que el asistente de IA.
 */
import type { ContextoIa } from "@/types/api";

const f = (n: number | null | undefined, d = 2) => (n === null || n === undefined || !Number.isFinite(n) ? "—" : n.toFixed(d));

export function interpretarLocal(c: ContextoIa): string {
  const { alfa, beta, delta, theta, gamma } = c.potencias;
  const total = alfa + beta + delta + theta + gamma || 1;
  const rel = c.relativas ?? {
    delta: (100 * delta) / total,
    theta: (100 * theta) / total,
    alfa: (100 * alfa) / total,
    beta: (100 * beta) / total,
    gamma: (100 * gamma) / total,
  };
  const razon = c.razonAlfaBeta ?? (beta > 0 ? alfa / beta : 0);
  const dominante = (Object.entries(rel) as [string, number][]).sort((a, b) => b[1] - a[1])[0];
  const nombres: Record<string, string> = { delta: "delta (δ)", theta: "theta (θ)", alfa: "alfa (α)", beta: "beta (β)", gamma: "gamma (γ)" };

  let diag: string;
  if (c.incrementoAlfaPct !== undefined && c.incrementoAlfaPct !== null) {
    const d = c.incrementoAlfaPct;
    if (d > 50) diag = `Se observa un **efecto Berger claro**: la potencia alfa occipital aumentó ${f(d, 1)} % al cerrar los ojos. La corteza visual deja de recibir entrada retiniana y sus neuronas se sincronizan en 8–12 Hz.`;
    else if (d > 10) diag = `Se observa un **efecto Berger moderado** (Δα = ${f(d, 1)} %). El bloqueo alfa existe pero es más débil que el promedio de la cohorte; puede deberse a somnolencia leve, artefactos o poca amplitud alfa basal.`;
    else if (d > -10) diag = `**No hay reactividad alfa apreciable** (Δα = ${f(d, 1)} %). Conviene revisar la calidad del registro, la ubicación occipital del canal o si el sujeto es un "no-respondedor" alfa (≈10 % de la población).`;
    else diag = `La potencia alfa **disminuyó** al cerrar los ojos (Δα = ${f(d, 1)} %), lo contrario a lo esperado. Revise el orden de las condiciones, el canal analizado y posibles artefactos.`;
  } else if (c.estado) {
    diag =
      c.estado.toLowerCase().includes("cerr")
        ? `La ventana corresponde a **ojos cerrados**: se espera dominancia alfa occipital (α/β alto). Aquí α/β = ${f(razon)}, ${razon > 1.5 ? "consistente con el estado" : "algo bajo para ese estado"}.`
        : `La ventana corresponde a **ojos abiertos**: la entrada visual bloquea el alfa y predomina actividad beta de baja amplitud. Aquí α/β = ${f(razon)}, ${razon < 1.5 ? "consistente con el estado" : "alto para ojos abiertos (posible alfa residual)"}.`;
  } else {
    diag = `El espectro está dominado por la banda **${nombres[dominante[0]]}** (${f(dominante[1], 1)} % de la potencia relativa).`;
  }

  const ritmos = [
    `- Banda dominante: **${nombres[dominante[0]]}** con ${f(dominante[1], 1)} % de la potencia total.`,
    `- Alfa: ${f(alfa)} µV² (${f(rel.alfa, 1)} %) · Beta: ${f(beta)} µV² (${f(rel.beta, 1)} %) · razón α/β = **${f(razon)}**.`,
    c.picoAlfaHz ? `- Pico alfa en **${f(c.picoAlfaHz, 1)} Hz**${c.picoAlfaHz >= 8 && c.picoAlfaHz <= 12 ? " (dentro de la banda alfa típica del adulto, ≈10 Hz)" : " (fuera de 8–12 Hz: revise el filtrado o la fisiología del sujeto)"}.` : "",
    c.picoDominanteHz ? `- Frecuencia dominante global: ${f(c.picoDominanteHz, 1)} Hz.` : "",
    rel.delta > 45 ? "- Delta muy alta: sospeche deriva lenta, artefacto de movimiento/parpadeo o somnolencia profunda; revise el filtro pasa-altos." : "",
    rel.gamma > 12 ? "- Gamma elevada: es frecuente que provenga de EMG (músculos del cuello/mandíbula) más que de actividad cortical." : "",
    c.filtros ? `- Procesamiento aplicado: ${c.filtros}.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  let cmp = "";
  if (c.cohorte && c.incrementoAlfaPct !== undefined && c.incrementoAlfaPct !== null) {
    const z = c.cohorte.sigma > 0 ? (c.incrementoAlfaPct - c.cohorte.mu) / c.cohorte.sigma : 0;
    cmp = `Frente a la cohorte histórica PhysioNet (n = ${c.cohorte.n}, Δα = ${f(c.cohorte.mu, 1)} ± ${f(c.cohorte.sigma, 1)} %), este resultado tiene z = ${f(z, 2)}${Math.abs(z) <= 1 ? " (dentro de ±1σ, típico)" : Math.abs(z) <= 2 ? " (dentro de ±2σ, algo atípico)" : " (fuera de ±2σ, atípico)"}.`;
  } else if (c.cohorte) {
    cmp = `La cohorte histórica (n = ${c.cohorte.n}) muestra Δα medio de ${f(c.cohorte.mu, 1)} ± ${f(c.cohorte.sigma, 1)} %.`;
  }
  if (c.similitudPct !== undefined && c.similitudPct !== null) cmp += ` Similitud con la cohorte: **${f(c.similitudPct, 0)} %**.`;
  cmp += `\n\nLa literatura (Berger 1929; Barry et al. 2007) describe un aumento de alfa de varias decenas a cientos de % al cerrar los ojos, con máximo occipital (O1, Oz, O2). La variabilidad interindividual es grande, lo que explica desviaciones estándar elevadas.`;

  return [
    "## Diagnóstico neurofisiológico",
    diag,
    "",
    "## Ritmos dominantes y calidad espectral",
    ritmos,
    "",
    "## Comparación con la literatura y la cohorte",
    cmp.trim(),
    "",
    "_Interpretación automática basada en reglas (modo local). No es un diagnóstico clínico._",
  ].join("\n");
}
