import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { analizarArchivo } from "../src/lib/server/upload-service";
import { construirSenales, detectarColumnas, estimarFs, interpolarHuecos, leerTabular, tipoDesdeNombre } from "../src/lib/io/tabular-loader";

const enc = (s: string) => new TextEncoder().encode(s);

describe("Cargador tabular CSV", () => {
  it("detecta delimitador ';', coma decimal, columna de tiempo y canales", () => {
    const filas = ["tiempo;O1;Oz;estado"];
    for (let i = 0; i < 50; i++) filas.push(`${(i * 0.004).toFixed(3).replace(".", ",")};${(i % 7) - 3},5;${(i % 5) * 2};${i < 25 ? "abiertos" : "cerrados"}`);
    const tabla = leerTabular(enc(filas.join("\n")), "datos.csv");
    expect(tabla.delimitador).toBe(";");
    expect(tabla.tieneEncabezado).toBe(true);
    const det = detectarColumnas(tabla);
    expect(det.tiempo).toBe("tiempo");
    expect(det.numericas).toEqual(["O1", "Oz"]);
    expect(det.etiqueta).toBe("estado");
    const fs = estimarFs(tabla.filas.map((f) => Number(String(f[0]).replace(",", "."))), "tiempo");
    expect(fs?.fs).toBeCloseTo(250, 0);
    const sen = construirSenales(tabla, { canales: ["O1", "Oz"], columnaTiempo: "tiempo", escala: "uV", columnaEtiqueta: "estado" });
    expect(sen.fs).toBeCloseTo(250, 0);
    expect(sen.fn).toBeCloseTo(125, 0);
    expect(sen.tramos.map((t) => t.etiqueta)).toEqual(["abiertos", "cerrados"]);
  });

  it("sin encabezado genera CH1, CH2… y escala mV → µV", () => {
    const tabla = leerTabular(enc("1.5,2\n2.5,3\n3.5,4\n4.5,5"), "x.csv");
    expect(tabla.tieneEncabezado).toBe(false);
    expect(tabla.encabezados).toEqual(["CH1", "CH2"]);
    const sen = construirSenales(tabla, { canales: ["CH1"], fs: 100, escala: "mV" });
    expect(sen.canales[0].datos[0]).toBeCloseTo(1500, 6);
  });

  it("interpola NaN linealmente", () => {
    const { datos, interpolados } = interpolarHuecos([1, null, null, 4, null]);
    expect(Array.from(datos)).toEqual([1, 2, 3, 4, 4]);
    expect(interpolados).toBe(3);
  });

  it("reconoce extensiones", () => {
    expect(tipoDesdeNombre("a.XLSX")).toBe("xlsx");
    expect(tipoDesdeNombre("a.xls")).toBe("xls");
    expect(tipoDesdeNombre("a.pdf")).toBeNull();
  });
});

describe("Cargador tabular Excel", () => {
  it("lee .xlsx con varias hojas y permite elegir la hoja", () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["t", "A"], [0, 1], [0.01, 2], [0.02, 3], [0.03, 4]]), "Hoja1");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["time", "CH1", "CH2"], [0, 5, 6], [0.5, 6, 7], [1, 7, 8], [1.5, 8, 9]]), "Segunda");
    const bytes = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
    const t1 = leerTabular(bytes, "libro.xlsx");
    expect(t1.hojas).toEqual(["Hoja1", "Segunda"]);
    expect(t1.encabezados).toEqual(["t", "A"]);
    const t2 = leerTabular(bytes, "libro.xlsx", "Segunda");
    expect(t2.hojaActiva).toBe("Segunda");
    expect(detectarColumnas(t2).numericas).toEqual(["CH1", "CH2"]);
    expect(estimarFs(t2.filas.map((f) => Number(f[0])))?.fs).toBeCloseTo(2, 6);
  });

  it("lee el formato binario .xls", () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["v"], [1], [2], [3]]), "S");
    const bytes = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "biff8" }) as ArrayBuffer);
    const t = leerTabular(bytes, "viejo.xls");
    expect(t.tipo).toBe("xls");
    expect(t.filas.length).toBe(3);
  });
});

describe("Análisis espectral de un CSV subido", () => {
  it("encuentra el pico de 10 Hz y el alfa domina", () => {
    const fs = 250;
    const filas = ["tiempo,Oz"];
    for (let i = 0; i < fs * 20; i++) filas.push(`${(i / fs).toFixed(4)},${(25 * Math.sin(2 * Math.PI * 10 * (i / fs)) + 3 * Math.sin(i * 1.7)).toFixed(4)}`);
    const res = analizarArchivo("senal.csv", enc(filas.join("\n")), {
      canales: ["Oz"], columnaTiempo: "tiempo", escala: "uV", notchHz: 60, fmin: 1, fmax: 40, nperseg: 512, nfft: 256, solape: 0.5, fmaxEspectrograma: 60,
    });
    const s = res.series[0];
    expect(res.fs).toBeCloseTo(250, 0);
    expect(res.fn).toBeCloseTo(125, 0);
    expect(Math.abs((s.picoDominanteHz ?? 0) - 10)).toBeLessThan(0.5);
    expect(s.bandas.relativa.alfa).toBeGreaterThan(80);
    expect(res.espectrograma?.datos.potenciaDb.length).toBeGreaterThan(10);
    expect(s.metricasFiltrado.rms).toBeGreaterThan(10);
  });
});
