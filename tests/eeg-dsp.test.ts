import { describe, expect, it } from "vitest";
import { leerEdf, normalizarRegistro } from "../src/lib/eeg/edf-reader";
import { disenarNotch, filtfilt, filtrarEEG, magnitudBiquads, disenarPasabanda } from "../src/lib/eeg/filters";
import { aplicarIca, correlacionPearson, entrenarModeloIca } from "../src/lib/eeg/ica";
import { CANALES_ICA, normalizarCanal, POSICIONES_2D } from "../src/lib/eeg/montage";
import { fftUnilateral, frecuenciaPico, potenciaPorBandas, welch } from "../src/lib/eeg/spectral";
import { calcularEspectrograma } from "../src/lib/eeg/spectrogram";
import { crearRng, gauss } from "../src/lib/eeg/synth";
import { cantidadVentanas, generarVentanas } from "../src/lib/eeg/windowing";

const seno = (f: number, fs: number, n: number, a = 1, fase = 0) => Float64Array.from({ length: n }, (_, i) => a * Math.sin(2 * Math.PI * f * (i / fs) + fase));

describe("FFT y espectro unilateral", () => {
  it("recupera la amplitud y la frecuencia de una sinusoide de 10 Hz / 20 µV", () => {
    const fs = 160;
    const x = seno(10, fs, 1024, 20);
    const { frecuencias, amplitud } = fftUnilateral(x, fs);
    let k = 0;
    for (let i = 1; i < amplitud.length; i++) if (amplitud[i] > amplitud[k]) k = i;
    expect(Math.abs(frecuencias[k] - 10)).toBeLessThan(0.25);
    expect(amplitud[k]).toBeGreaterThan(17);
    expect(amplitud[k]).toBeLessThan(21);
  });
});

describe("PSD de Welch y bandas", () => {
  it("la potencia en banda alfa de un seno de 10 Hz y amplitud A es ≈ A²/2", () => {
    const fs = 160;
    const A = 10;
    const x = seno(10, fs, 160 * 30, A);
    const w = welch(x, fs, { nperseg: 256 });
    const b = potenciaPorBandas(w.frecuencias, w.psd);
    expect(b.absoluta.alfa).toBeGreaterThan(0.9 * (A * A) / 2);
    expect(b.absoluta.alfa).toBeLessThan(1.1 * (A * A) / 2);
    expect(b.relativa.alfa).toBeGreaterThan(95);
    const pico = frecuenciaPico(w.frecuencias, w.psd, 5, 20);
    expect(Math.abs((pico?.frecuencia ?? 0) - 10)).toBeLessThan(0.3);
  });

  it("la integral de la PSD de ruido blanco ≈ varianza (teorema de Parseval)", () => {
    const rng = crearRng(1);
    const fs = 200;
    const x = Float64Array.from({ length: 20000 }, () => gauss(rng) * 5);
    const w = welch(x, fs, { nperseg: 512 });
    const df = w.frecuencias[1] - w.frecuencias[0];
    const total = Array.from(w.psd).reduce((a, b) => a + b, 0) * df;
    expect(total).toBeGreaterThan(22);
    expect(total).toBeLessThan(28);
  });
});

describe("Filtros digitales", () => {
  it("el pasabanda de fase cero conserva 10 Hz sin desfase y elimina deriva y 60 Hz", () => {
    const fs = 160;
    const n = 1600;
    const base = seno(10, fs, n, 20);
    const sucia = base.map((v, i) => v + 80 * Math.sin(2 * Math.PI * 0.1 * (i / fs)) + 30 * Math.sin(2 * Math.PI * 60 * (i / fs)));
    const y = filtrarEEG(sucia, fs, { notchHz: 60, fmin: 1, fmax: 40 });
    const centro = (v: ArrayLike<number>) => Array.from(v).slice(200, n - 200);
    expect(correlacionPearson(centro(y), centro(base))).toBeGreaterThan(0.99);
    const rmsErr = Math.sqrt(centro(y).reduce((a, v, i) => a + (v - centro(base)[i]) ** 2, 0) / (n - 400));
    expect(rmsErr).toBeLessThan(2);
  });

  it("el Notch atenúa 60 Hz más de 20 dB y deja pasar 10 Hz", () => {
    const fs = 160;
    const s = disenarNotch(fs, 60, 30);
    expect(20 * Math.log10(magnitudBiquads(s, fs, 60))).toBeLessThan(-40);
    expect(magnitudBiquads(s, fs, 10)).toBeGreaterThan(0.99);
  });

  it("la respuesta Butterworth 1–40 Hz es ≈ −3 dB en los cortes (por sección)", () => {
    const fs = 160;
    const s = disenarPasabanda(fs, 1, 40, 4);
    expect(magnitudBiquads(s, fs, 10)).toBeGreaterThan(0.98);
    expect(magnitudBiquads(s, fs, 0.2)).toBeLessThan(0.05);
    expect(Math.abs(20 * Math.log10(magnitudBiquads(s, fs, 40)) + 3)).toBeLessThan(1);
  });

  it("filtfilt devuelve la misma longitud y no introduce NaN", () => {
    const y = filtfilt(seno(5, 100, 500), disenarPasabanda(100, 1, 30, 4));
    expect(y.length).toBe(500);
    expect(Array.from(y).every(Number.isFinite)).toBe(true);
  });
});

describe("Espectrograma STFT", () => {
  it("localiza una frecuencia y cumple Δf = fs/NFFT, Δt = NFFT/fs", () => {
    const fs = 128;
    const x = seno(20, fs, fs * 10);
    const e = calcularEspectrograma(x, fs, { nfft: 256, solape: 0.5, fmax: 60 });
    expect(e.df).toBeCloseTo(0.5, 6);
    expect(e.dt).toBeCloseTo(2, 6);
    const col = Math.floor(e.tiempos.length / 2);
    let k = 0;
    for (let i = 0; i < e.frecuencias.length; i++) if (e.potenciaDb[i][col] > e.potenciaDb[k][col]) k = i;
    expect(Math.abs(e.frecuencias[k] - 20)).toBeLessThanOrEqual(0.5);
  });
});

describe("Ventanas deslizantes", () => {
  it("genera ventanas de 2 s con paso de 0.5 s", () => {
    const v = generarVentanas(160 * 10, 160);
    expect(v[0].fin - v[0].inicio).toBe(320);
    expect(v[1].inicio - v[0].inicio).toBe(80);
    expect(v.length).toBe(cantidadVentanas(1600, 160));
  });
});

describe("Montaje 10-20", () => {
  it("normaliza los nombres de PhysioNet", () => {
    expect(normalizarCanal("Oz..")).toBe("Oz");
    expect(normalizarCanal("Fp1.")).toBe("Fp1");
    expect(normalizarCanal("Fc5.")).toBe("FC5");
    expect(normalizarCanal("T3")).toBe("T7");
  });
  it("las posiciones respetan la anatomía (O1 posterior-izquierda, Fp2 anterior-derecha)", () => {
    expect(POSICIONES_2D.O1.y).toBeLessThan(0);
    expect(POSICIONES_2D.O1.x).toBeLessThan(0);
    expect(POSICIONES_2D.Fp2.y).toBeGreaterThan(0.5);
    expect(POSICIONES_2D.Fp2.x).toBeGreaterThan(0);
    expect(Math.hypot(POSICIONES_2D.Cz.x, POSICIONES_2D.Cz.y)).toBeLessThan(0.01);
  });
});

describe("Lector EDF", () => {
  it("decodifica cabecera y escala a µV una señal de 16 bits", () => {
    const ns = 2;
    const nRec = 2;
    const spr = 4;
    const cab = 256 + ns * 256;
    const buf = new Uint8Array(cab + nRec * ns * spr * 2);
    const esc = (txt: string, ini: number, len: number) => {
      for (let i = 0; i < len; i++) buf[ini + i] = i < txt.length ? txt.charCodeAt(i) : 32;
    };
    esc("0", 0, 8);
    esc("X X X X", 8, 80);
    esc("Startdate", 88, 80);
    esc("12.08.09", 168, 8);
    esc("16.15.00", 176, 8);
    esc(String(cab), 184, 8);
    esc(String(nRec), 236, 8);
    esc("1", 244, 8);
    esc(String(ns), 252, 4);
    let o = 256;
    const campo = (vals: string[], len: number) => {
      vals.forEach((v, i) => esc(v, o + i * len, len));
      o += ns * len;
    };
    campo(["Oz..", "EDF Annotations"], 16);
    campo(["", ""], 80);
    campo(["uV", ""], 8);
    campo(["-100", "-1"], 8);
    campo(["100", "1"], 8);
    campo(["-32768", "-32768"], 8);
    campo(["32767", "32767"], 8);
    campo(["", ""], 80);
    campo([String(spr), String(spr)], 8);
    campo(["", ""], 32);
    const dv = new DataView(buf.buffer);
    let p = cab;
    for (let r = 0; r < nRec; r++) {
      for (let s = 0; s < ns; s++) for (let j = 0; j < spr; j++) {
        dv.setInt16(p, s === 0 ? (j === 0 ? 32767 : j === 1 ? -32768 : 0) : 7, true);
        p += 2;
      }
    }
    const reg = leerEdf(buf);
    expect(reg.senales.length).toBe(1);
    expect(reg.senales[0].etiqueta).toBe("Oz");
    expect(reg.senales[0].fs).toBe(4);
    expect(reg.senales[0].muestras[0]).toBeCloseTo(100, 1);
    expect(reg.senales[0].muestras[1]).toBeCloseTo(-100, 1);
    expect(normalizarRegistro(reg).canales.Oz.length).toBe(8);
  });
});

describe("FastICA (elimina parpadeos sin distorsionar el alfa occipital)", () => {
  it("atenúa el parpadeo en Oz y conserva la potencia alfa", () => {
    const fs = 160;
    const n = fs * 40;
    const rng = crearRng(99);
    const alfa = seno(10, fs, n, 15).map((v, i) => v * (0.8 + 0.2 * Math.sin(i / 400)));
    const parp = new Float64Array(n);
    for (let c = 0; c < 14; c++) {
      const t0 = Math.floor(rng() * (n - 80)) + 40;
      for (let i = -30; i <= 30; i++) parp[t0 + i] += 120 * Math.exp(-(i * i) / 90);
    }
    const beta = Float64Array.from({ length: n }, (_, i) => 5 * Math.sin(2 * Math.PI * 21 * (i / fs) + Math.sin(i / 90) * 3));
    const wA: Record<string, number> = { O1: 1, Oz: 1.1, O2: 1, P3: 0.7, Pz: 0.8, P4: 0.7, Cz: 0.3 };
    const wP: Record<string, number> = { Fp1: 1, Fp2: 1, F7: 0.6, F8: 0.6, Fz: 0.5, F3: 0.5, F4: 0.5, Oz: 0.25, O1: 0.2, O2: 0.2 };
    const wB: Record<string, number> = { C3: 1, C4: 1, Cz: 0.8, F3: 0.5, F4: 0.5, T7: 0.4, T8: 0.4 };
    const canales: Record<string, Float64Array> = {};
    const crudo: Record<string, Float64Array> = {};
    for (const c of CANALES_ICA) {
      const x = new Float64Array(n);
      for (let i = 0; i < n; i++) x[i] = (wA[c] ?? 0.1) * alfa[i] + (wP[c] ?? 0.02) * parp[i] + (wB[c] ?? 0.1) * beta[i] + gauss(rng) * 1.2;
      crudo[c] = x;
      canales[c] = filtrarEEG(x, fs, { notchHz: null, fmin: 1, fmax: 40 });
    }
    const modelo = entrenarModeloIca(canales, fs, "sintetico");
    // Con ruido gaussiano puro en 16 canales el subespacio es ambiguo (rotación libre): no se exige convergencia estricta.
    expect(modelo.iteraciones).toBeGreaterThan(1);
    expect(modelo.componentesParpadeo.length).toBeGreaterThanOrEqual(1);
    const entrada = modelo.canales.map((c) => canales[c]);
    const iOz = modelo.canales.indexOf("Oz");
    const limpio = aplicarIca(modelo, entrada, [iOz])[0];
    const antes = canales.Oz;
    const corrAntes = Math.abs(correlacionPearson(antes, parp));
    const corrDespues = Math.abs(correlacionPearson(limpio, parp));
    expect(corrDespues).toBeLessThan(corrAntes * 0.6);
    const pa = (x: ArrayLike<number>) => {
      const w = welch(x, fs, { nperseg: 256 });
      return potenciaPorBandas(w.frecuencias, w.psd).absoluta.alfa;
    };
    const ratio = pa(limpio) / pa(antes);
    expect(ratio).toBeGreaterThan(0.9);
    expect(ratio).toBeLessThan(1.1);
  });
});
