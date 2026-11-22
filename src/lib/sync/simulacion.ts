/**
 * Nodos de ejemplo para la simulación guiada cuando todavía no hay una ventana EEG real.
 * Son datos didácticos pequeños y explícitamente simulados; nunca se confunden con EEG de PhysioNet.
 */
import { CLAVES_NODOS, TITULOS_NODOS } from "@/lib/eeg/pipeline";
import type { NodoTelemetria } from "@/lib/eeg/types";

function onda(n: number, amplitud: number, ciclos: number, fase = 0): number[] {
  return Array.from({ length: n }, (_, i) =>
    Number((amplitud * Math.sin((2 * Math.PI * ciclos * i) / n + fase)).toFixed(2)),
  );
}

export function nodosSimulados(): NodoTelemetria[] {
  const cruda = onda(18, 9, 3, 0.4);
  const filtrada = onda(18, 6.5, 3, 0.4);
  const limpia = onda(18, 6, 3, 0.4);
  const frecuencias = [2, 4, 6, 8, 10, 12, 14, 16, 20, 25, 30, 35, 40];
  const psd = [5.1, 4.3, 3.8, 7.2, 12.6, 8.4, 4.1, 3.2, 2.4, 1.9, 1.6, 1.3, 1.1];

  const bases = [
    { tiempoMs: 12.4, resumenEntrada: "Fotograma simulado", resumenSalida: "EAR = 0.312 · OJOS CERRADOS (94 %)", previewData: { tipo: "ojo" as const, ear: 0.312, confianza: 0.94, estado: "cerrados" as const, fuente: "simulación" } },
    { tiempoMs: 450, resumenEntrada: "Estado crudo del ojo + 450 ms de estabilidad", resumenSalida: "Estado confirmado: OJOS CERRADOS → R02", previewData: { tipo: "disparador" as const, estadoConfirmado: "cerrados" as const, retardoMs: 450, fuente: "simulación" } },
    { tiempoMs: 3.8, resumenEntrada: "EEG simulado · occipicio · 160 Hz · S001", resumenSalida: "Ventana 2 s [1.0–3.0 s] · O1, Oz, O2", previewData: { tipo: "segmento" as const, segmento: "R02", canal: "Oz", fs: 160, onda: cruda, t0: 1, t1: 3 } },
    { tiempoMs: 5.6, resumenEntrada: "EEG crudo + Notch 50 Hz + pasabanda 1–45 Hz", resumenSalida: "Ruido de red atenuado, fase conservada", previewData: { tipo: "filtro" as const, fs: 160, antes: cruda, despues: filtrada, notchHz: 50, fmin: 1, fmax: 45 } },
    { tiempoMs: 21.7, resumenEntrada: "Señal filtrada · 3 canales occipitales", resumenSalida: "1 componente ocular eliminada · α conservada 98.2 %", previewData: { tipo: "ica" as const, fs: 160, antes: filtrada, despues: limpia, removidos: [0], correlaciones: [0.87], alfaConservadaPct: 98.2 } },
    { tiempoMs: 18.3, resumenEntrada: "O1, Oz, O2 · Welch Hann 50 % solape", resumenSalida: "Pico α en 10.0 Hz · topomapa occipital", previewData: { tipo: "espectro" as const, frecuencias, psd, picoHz: 10 } },
    { tiempoMs: 2.1, resumenEntrada: "α/β y Δα % frente a la cohorte", resumenSalida: "Reactividad alfa compatible con ojos cerrados", previewData: { tipo: "clasificacion" as const, alfa: 12.6, beta: 4.1, razon: 3.07, deltaAlfaPct: 61, estadoEeg: "cerrados" as const, concordancia: true, similitudPct: 88 } },
    { tiempoMs: 0.9, resumenEntrada: "Fusión visión + EEG", resumenSalida: "OJOS CERRADOS · veredicto confirmado", previewData: { tipo: "resultado" as const, estado: "cerrados" as const, alfa: 12.6, razon: 3.07, deltaAlfaPct: 61, titulo: "OJOS CERRADOS" } },
  ];

  return bases.map((base, i) => ({
    id: i + 1,
    clave: CLAVES_NODOS[i],
    titulo: TITULOS_NODOS[i],
    estado: "esperando",
    ...base,
  }));
}
