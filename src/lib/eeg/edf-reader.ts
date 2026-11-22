/**
 * Lector binario de EDF / EDF+ (European Data Format) en TypeScript puro.
 *
 * Estructura:
 *  - Cabecera fija de 256 bytes (ASCII).
 *  - Cabecera de 256 bytes por señal (campos agrupados por tipo: etiquetas, unidades, rangos...).
 *  - Registros de datos: cada registro contiene, para cada señal, `nmuestras` enteros de 16 bits
 *    en complemento a dos (little-endian).
 *
 * Escalado físico:  µV = (digital − dmin) · (pmax − pmin) / (dmax − dmin) + pmin
 */
import { normalizarCanal } from "./montage";
import type { RegistroEdf, RegistroNormalizado, SenalEdf } from "./types";

function texto(bytes: Uint8Array, inicio: number, largo: number): string {
  let s = "";
  for (let i = 0; i < largo; i++) s += String.fromCharCode(bytes[inicio + i]);
  return s.trim();
}

function factorAMicrovoltios(unidad: string): number {
  const u = unidad.replace("µ", "u").replace("μ", "u").toLowerCase();
  if (u === "mv") return 1e3;
  if (u === "v") return 1e6;
  return 1; // uV (o desconocida)
}

export function leerEdf(entrada: ArrayBuffer | Uint8Array): RegistroEdf {
  const bytes = entrada instanceof Uint8Array ? entrada : new Uint8Array(entrada);
  if (bytes.length < 256) throw new Error("Archivo EDF inválido: cabecera incompleta");
  const version = texto(bytes, 0, 8);
  if (version !== "0") throw new Error("Archivo EDF inválido: la versión debe ser '0'");

  const paciente = texto(bytes, 8, 80);
  const grabacion = texto(bytes, 88, 80);
  const fecha = texto(bytes, 168, 8);
  const hora = texto(bytes, 176, 8);
  const bytesCabecera = parseInt(texto(bytes, 184, 8), 10);
  const nRegDeclarados = parseInt(texto(bytes, 236, 8), 10);
  const durRegistro = parseFloat(texto(bytes, 244, 8));
  const ns = parseInt(texto(bytes, 252, 4), 10);
  if (!(ns > 0) || !(durRegistro > 0)) throw new Error("Archivo EDF inválido: cabecera corrupta");
  const cabecera = Number.isFinite(bytesCabecera) && bytesCabecera >= 256 ? bytesCabecera : 256 + ns * 256;
  if (bytes.length < cabecera) throw new Error("Archivo EDF inválido: cabecera de señales incompleta");

  let desplazamiento = 256;
  const leerCampo = (largo: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < ns; i++) out.push(texto(bytes, desplazamiento + i * largo, largo));
    desplazamiento += ns * largo;
    return out;
  };
  const etiquetas = leerCampo(16);
  leerCampo(80); // transductor
  const unidades = leerCampo(8);
  const pMin = leerCampo(8).map(Number);
  const pMax = leerCampo(8).map(Number);
  const dMin = leerCampo(8).map(Number);
  const dMax = leerCampo(8).map(Number);
  leerCampo(80); // prefiltrado
  const nMuestras = leerCampo(8).map((v) => parseInt(v, 10));
  leerCampo(32); // reservado

  const muestrasPorRegistro = nMuestras.reduce((a, b) => a + b, 0);
  const bytesPorRegistro = muestrasPorRegistro * 2;
  const disponibles = Math.floor((bytes.length - cabecera) / bytesPorRegistro);
  const nReg = Math.min(nRegDeclarados > 0 ? nRegDeclarados : disponibles, disponibles);

  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const salidas: (Float32Array | null)[] = etiquetas.map((et, i) =>
    et.toLowerCase().includes("annotation") ? null : new Float32Array(nReg * nMuestras[i]),
  );
  const ganancia = pMin.map((_, i) => (pMax[i] - pMin[i]) / (dMax[i] - dMin[i] || 1));
  const factor = unidades.map(factorAMicrovoltios);

  let pos = cabecera;
  for (let r = 0; r < nReg; r++) {
    for (let s = 0; s < ns; s++) {
      const salida = salidas[s];
      const cuenta = nMuestras[s];
      if (!salida) {
        pos += cuenta * 2;
        continue;
      }
      const base = r * cuenta;
      for (let j = 0; j < cuenta; j++) {
        const digital = vista.getInt16(pos, true);
        pos += 2;
        salida[base + j] = ((digital - dMin[s]) * ganancia[s] + pMin[s]) * factor[s];
      }
    }
  }

  const senales: SenalEdf[] = [];
  for (let s = 0; s < ns; s++) {
    const muestras = salidas[s];
    if (!muestras) continue;
    senales.push({
      etiqueta: normalizarCanal(etiquetas[s]),
      etiquetaOriginal: etiquetas[s],
      unidad: "µV",
      fs: nMuestras[s] / durRegistro,
      muestras,
    });
  }
  return {
    paciente,
    grabacion,
    fechaInicio: `${fecha} ${hora}`.trim(),
    duracionS: nReg * durRegistro,
    numRegistros: nReg,
    senales,
  };
}

/** Convierte el registro EDF a un mapa canal → muestras (usa la fs más frecuente). */
export function normalizarRegistro(reg: RegistroEdf): RegistroNormalizado {
  const conteo = new Map<number, number>();
  for (const s of reg.senales) conteo.set(s.fs, (conteo.get(s.fs) ?? 0) + 1);
  let fs = reg.senales[0]?.fs ?? 0;
  let mejor = 0;
  for (const [f, c] of conteo) {
    if (c > mejor) {
      mejor = c;
      fs = f;
    }
  }
  const canales: Record<string, Float32Array> = {};
  const nombres: string[] = [];
  for (const s of reg.senales) {
    if (s.fs !== fs) continue;
    let nombre = s.etiqueta;
    let sufijo = 2;
    while (nombre in canales) nombre = `${s.etiqueta}_${sufijo++}`;
    canales[nombre] = s.muestras;
    nombres.push(nombre);
  }
  const n = nombres.length ? canales[nombres[0]].length : 0;
  return { fs, duracionS: fs > 0 ? n / fs : 0, nombres, canales };
}
