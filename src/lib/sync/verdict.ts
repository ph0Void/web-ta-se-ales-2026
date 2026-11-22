/**
 * Veredicto de una sesión: incremento alfa, z-score y % de similitud con la cohorte histórica.
 */
import { similitudGauss, puntuacionZ, type ResumenCohorte } from "@/lib/eeg/cohorte";
import type { MetricasVentana } from "@/lib/eeg/pipeline";

export interface VeredictoSesion {
  alfaAbiertos: number | null;
  alfaCerrados: number | null;
  betaAbiertos: number | null;
  betaCerrados: number | null;
  razonAbiertos: number | null;
  razonCerrados: number | null;
  incrementoAlfaPct: number | null;
  z: number | null;
  similitudPct: number | null;
  concordanciaPct: number | null;
  nAbiertos: number;
  nCerrados: number;
  veredicto: string;
  nivel: "confirmado" | "debil" | "ausente" | "insuficiente";
}

const media = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);

export function evaluarSesion(hist: MetricasVentana[], cohorte: ResumenCohorte | null): VeredictoSesion {
  const ab = hist.filter((m) => m.estado === "abiertos");
  const ce = hist.filter((m) => m.estado === "cerrados");
  const alfaA = media(ab.map((m) => m.alfa));
  const alfaC = media(ce.map((m) => m.alfa));
  let incremento: number | null = null;
  if (alfaA !== null && alfaC !== null && alfaA > 0) incremento = ((alfaC - alfaA) / alfaA) * 100;
  else if (ce.length) incremento = media(ce.map((m) => m.deltaAlfaPct));

  let z: number | null = null;
  let similitud: number | null = null;
  if (incremento !== null && cohorte && cohorte.n >= 3) {
    const logCoc = Math.log10(Math.max(1 + incremento / 100, 1e-3));
    z = puntuacionZ(logCoc, cohorte.logCociente);
    similitud = similitudGauss(logCoc, cohorte.logCociente);
  }
  const conc = hist.length ? (100 * hist.filter((m) => m.concordancia).length) / hist.length : null;

  let nivel: VeredictoSesion["nivel"] = "insuficiente";
  let texto = "Datos insuficientes: alterne entre ojos abiertos y cerrados para calcular el Δα.";
  if (incremento !== null) {
    if (incremento > 50) {
      nivel = "confirmado";
      texto = `Efecto Berger CONFIRMADO: la potencia alfa aumentó ${incremento.toFixed(0)} % al cerrar los ojos.`;
    } else if (incremento > 10) {
      nivel = "debil";
      texto = `Efecto Berger débil (Δα = ${incremento.toFixed(0)} %): hay reactividad alfa pero menor que la típica.`;
    } else {
      nivel = "ausente";
      texto = `Sin reactividad alfa clara (Δα = ${incremento.toFixed(0)} %). Revise el sujeto, el canal y los artefactos.`;
    }
  }
  return {
    alfaAbiertos: alfaA,
    alfaCerrados: alfaC,
    betaAbiertos: media(ab.map((m) => m.beta)),
    betaCerrados: media(ce.map((m) => m.beta)),
    razonAbiertos: media(ab.map((m) => m.razonAlfaBeta)),
    razonCerrados: media(ce.map((m) => m.razonAlfaBeta)),
    incrementoAlfaPct: incremento,
    z,
    similitudPct: similitud,
    concordanciaPct: conc,
    nAbiertos: ab.length,
    nCerrados: ce.length,
    veredicto: texto,
    nivel,
  };
}
