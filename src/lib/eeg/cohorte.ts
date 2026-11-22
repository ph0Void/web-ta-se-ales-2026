/**
 * Cohorte histórica (historico_berger.csv): estadísticos de referencia para validar
 * un experimento (Δα %, razón α/β por estado) con puntuación z y % de similitud.
 */
export interface FilaHistorico {
  sujeto_id: string;
  alfa_abiertos: number;
  beta_abiertos: number;
  alfa_cerrados: number;
  beta_cerrados: number;
  incremento_alfa_pct: number;
}

export interface MediaDesv {
  media: number;
  sd: number;
}

export interface ResumenCohorte {
  n: number;
  incremento: MediaDesv;
  alfaAbiertos: MediaDesv;
  alfaCerrados: MediaDesv;
  betaAbiertos: MediaDesv;
  betaCerrados: MediaDesv;
  /** log10(α/β) con ojos abiertos / cerrados (distribución más cercana a la normal). */
  logRazonAbiertos: MediaDesv;
  logRazonCerrados: MediaDesv;
  /** log10(α_cerrados / α_abiertos): escala logarítmica del efecto Berger (más estable que el % crudo). */
  logCociente: MediaDesv;
  /** Umbral de razón α/β que separa abiertos de cerrados (media geométrica de ambos grupos). */
  umbralRazon: number;
}

export function mediaDesv(valores: number[]): MediaDesv {
  const v = valores.filter((x) => Number.isFinite(x));
  if (v.length === 0) return { media: 0, sd: 0 };
  const media = v.reduce((a, b) => a + b, 0) / v.length;
  const varianza = v.length > 1 ? v.reduce((a, b) => a + (b - media) ** 2, 0) / (v.length - 1) : 0;
  return { media, sd: Math.sqrt(varianza) };
}

export function incrementoAlfaPct(alfaAbiertos: number, alfaCerrados: number): number {
  return alfaAbiertos > 0 ? ((alfaCerrados - alfaAbiertos) / alfaAbiertos) * 100 : 0;
}

export function resumirCohorte(filas: FilaHistorico[]): ResumenCohorte {
  const lra = filas.map((f) => Math.log10(Math.max(f.alfa_abiertos, 1e-12) / Math.max(f.beta_abiertos, 1e-12)));
  const lrc = filas.map((f) => Math.log10(Math.max(f.alfa_cerrados, 1e-12) / Math.max(f.beta_cerrados, 1e-12)));
  const logRazonAbiertos = mediaDesv(lra);
  const logRazonCerrados = mediaDesv(lrc);
  return {
    n: filas.length,
    incremento: mediaDesv(filas.map((f) => f.incremento_alfa_pct)),
    alfaAbiertos: mediaDesv(filas.map((f) => f.alfa_abiertos)),
    alfaCerrados: mediaDesv(filas.map((f) => f.alfa_cerrados)),
    betaAbiertos: mediaDesv(filas.map((f) => f.beta_abiertos)),
    betaCerrados: mediaDesv(filas.map((f) => f.beta_cerrados)),
    logRazonAbiertos,
    logRazonCerrados,
    logCociente: mediaDesv(filas.map((f) => Math.log10(Math.max(f.alfa_cerrados, 1e-12) / Math.max(f.alfa_abiertos, 1e-12)))),
    umbralRazon: 10 ** ((logRazonAbiertos.media + logRazonCerrados.media) / 2),
  };
}

/** Puntuación z. */
export function puntuacionZ(valor: number, ref: MediaDesv): number {
  return ref.sd > 0 ? (valor - ref.media) / ref.sd : 0;
}

/** Similitud (%) con una distribución normal de referencia: 100·exp(−z²/2). */
export function similitudGauss(valor: number, ref: MediaDesv): number {
  const z = puntuacionZ(valor, ref);
  return 100 * Math.exp(-0.5 * z * z);
}

/** CSV del histórico + fila final de resumen (μ y σ). */
export function historicoACsv(filas: FilaHistorico[]): string {
  const cab = "sujeto_id,alfa_abiertos,beta_abiertos,alfa_cerrados,beta_cerrados,incremento_alfa_pct";
  const f = (n: number) => (Number.isFinite(n) ? n.toFixed(4) : "");
  const lineas = filas.map(
    (r) => `${r.sujeto_id},${f(r.alfa_abiertos)},${f(r.beta_abiertos)},${f(r.alfa_cerrados)},${f(r.beta_cerrados)},${f(r.incremento_alfa_pct)}`,
  );
  const res = resumirCohorte(filas);
  lineas.push(
    `PROMEDIO (μ),${f(res.alfaAbiertos.media)},${f(res.betaAbiertos.media)},${f(res.alfaCerrados.media)},${f(res.betaCerrados.media)},${f(res.incremento.media)}`,
  );
  lineas.push(
    `DESV_STD (σ),${f(res.alfaAbiertos.sd)},${f(res.betaAbiertos.sd)},${f(res.alfaCerrados.sd)},${f(res.betaCerrados.sd)},${f(res.incremento.sd)}`,
  );
  return [cab, ...lineas].join("\n") + "\n";
}
