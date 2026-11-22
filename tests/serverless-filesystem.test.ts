import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CSV =
  "sujeto_id,alfa_abiertos,beta_abiertos,alfa_cerrados,beta_cerrados,incremento_alfa_pct\nS001,10,5,20,4,100\n";

const fsMocks = vi.hoisted(() => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
  readdirSync: vi.fn(),
  statSync: vi.fn(),
}));

const dspMocks = vi.hoisted(() => ({
  leerEdf: vi.fn(),
  normalizarRegistro: vi.fn(),
  filtrarEEG: vi.fn(),
  aplicarIca: vi.fn(),
  entrenarModeloIca: vi.fn(),
}));

vi.mock("node:fs", async (importOriginal) => {
  const actual = (await importOriginal()) as typeof import("node:fs") & { default: typeof import("node:fs") };
  return { ...actual, default: { ...actual.default, ...fsMocks } };
});

vi.mock("../src/lib/eeg/edf-reader", () => ({ leerEdf: dspMocks.leerEdf, normalizarRegistro: dspMocks.normalizarRegistro }));
vi.mock("../src/lib/eeg/filters", () => ({ filtrarEEG: dspMocks.filtrarEEG }));
vi.mock("../src/lib/eeg/ica", () => ({ aplicarIca: dspMocks.aplicarIca, entrenarModeloIca: dspMocks.entrenarModeloIca }));

import { esEntornoServerless, escrituraPersistenteHabilitada } from "../src/lib/server/runtime";
import { listarSujetos, obtenerModeloIca, tamanoCacheIca } from "../src/lib/server/eeg-service";
import { generarHistorico, leerHistorico } from "../src/lib/server/historico";
import { ErrorSubidaNoDisponible, guardarArchivo } from "../src/lib/server/upload-service";

beforeEach(() => {
  vi.stubEnv("NETLIFY", "");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
  vi.stubEnv("LAMBDA_TASK_ROOT", "");
  vi.stubEnv("EEG_CACHE_EN_DISCO", "");

  fsMocks.existsSync.mockImplementation((ruta) => String(ruta).endsWith(".edf"));
  fsMocks.readFileSync.mockImplementation((ruta) => (String(ruta).endsWith(".csv") ? CSV : new Uint8Array()));
  fsMocks.readdirSync.mockImplementation(() => ["S001"]);
  fsMocks.statSync.mockImplementation(() => ({ mtimeMs: 123 }));
  fsMocks.mkdirSync.mockReset();
  fsMocks.writeFileSync.mockReset();

  dspMocks.leerEdf.mockReturnValue({ canales: {}, nombres: [], fs: 160, duracionS: 1, paciente: "test" });
  dspMocks.normalizarRegistro.mockReturnValue({ canales: {}, nombres: [], fs: 160, duracionS: 1 });
  dspMocks.filtrarEEG.mockImplementation((datos) => datos);
  dspMocks.aplicarIca.mockImplementation((_modelo, entradas) => entradas);
  dspMocks.entrenarModeloIca.mockReturnValue({
    canales: [],
    componentesParpadeo: [],
    correlacionFrontal: [],
    iteraciones: 1,
    convergio: true,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("runtime · detección de entorno serverless", () => {
  it("NETLIFY=false no activa el modo serverless", () => {
    vi.stubEnv("NETLIFY", "false");
    expect(esEntornoServerless()).toBe(false);
    expect(escrituraPersistenteHabilitada()).toBe(true);
  });

  it("NETLIFY=true activa el modo serverless (string normalizado)", () => {
    vi.stubEnv("NETLIFY", " TRUE ");
    expect(esEntornoServerless()).toBe(true);
    expect(escrituraPersistenteHabilitada()).toBe(false);
  });

  it("detecta VERCEL y AWS Lambda sin depender de NETLIFY", () => {
    vi.stubEnv("VERCEL", "1");
    expect(esEntornoServerless()).toBe(true);
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "berger-fn");
    expect(esEntornoServerless()).toBe(true);
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    vi.stubEnv("LAMBDA_TASK_ROOT", "/var/task");
    expect(esEntornoServerless()).toBe(true);
  });

  it("EEG_CACHE_EN_DISCO=false fuerza serverless aunque NETLIFY=false", () => {
    vi.stubEnv("NETLIFY", "false");
    vi.stubEnv("EEG_CACHE_EN_DISCO", "false");
    expect(esEntornoServerless()).toBe(true);
    expect(escrituraPersistenteHabilitada()).toBe(false);
  });

  it("EEG_CACHE_EN_DISCO=true fuerza disco aunque NETLIFY=true", () => {
    vi.stubEnv("NETLIFY", "true");
    vi.stubEnv("EEG_CACHE_EN_DISCO", "true");
    expect(esEntornoServerless()).toBe(false);
    expect(escrituraPersistenteHabilitada()).toBe(true);
  });
});

describe("eeg-service · caché ICA sin escritura en serverless", () => {
  it("con NETLIFY=true devuelve modelo, lo guarda en memoria y no toca el FS", () => {
    vi.stubEnv("NETLIFY", "true");
    const antes = tamanoCacheIca();

    const modelo = obtenerModeloIca("S001", true);

    expect(modelo).not.toBeNull();
    expect(tamanoCacheIca()).toBe(antes + 1);
    expect(fsMocks.mkdirSync).not.toHaveBeenCalled();
    expect(fsMocks.writeFileSync).not.toHaveBeenCalled();
  });

  it("con disco disponible sí persiste la matriz", () => {
    vi.stubEnv("NETLIFY", "false");

    expect(obtenerModeloIca("S002", true)).not.toBeNull();
    expect(fsMocks.mkdirSync).toHaveBeenCalled();
    expect(fsMocks.writeFileSync).toHaveBeenCalled();
  });

  it("si el FS es solo lectura degrada a memoria sin lanzar", () => {
    vi.stubEnv("NETLIFY", "false");
    fsMocks.writeFileSync.mockImplementationOnce(() => {
      throw new Error("EROFS: read-only file system");
    });
    const antes = tamanoCacheIca();

    expect(obtenerModeloIca("S003", true)).not.toBeNull();
    expect(tamanoCacheIca()).toBe(antes + 1);
  });

  it("listarSujetos marca icaEnCache=false en serverless aunque exista el archivo", () => {
    vi.stubEnv("NETLIFY", "true");
    fsMocks.existsSync.mockImplementation(() => true);

    expect(listarSujetos()).toEqual([
      { id: "S001", r01: true, r02: true, embebido: true, icaEnCache: false },
    ]);
  });
});

describe("upload-service · subida no disponible en serverless", () => {
  it("guardarArchivo lanza un error tipado con status 503", () => {
    vi.stubEnv("NETLIFY", "true");
    let error: unknown = null;
    try {
      guardarArchivo("datos.csv", new Uint8Array([1, 2, 3]));
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ErrorSubidaNoDisponible);
    expect(error).toMatchObject({ status: 503 });
    expect((error as Error).message).toBe("La subida de archivos no está disponible en este despliegue");
    expect(fsMocks.mkdirSync).not.toHaveBeenCalled();
    expect(fsMocks.writeFileSync).not.toHaveBeenCalled();
  });

  it("también devuelve 503 si mkdir/write fallan en local", () => {
    vi.stubEnv("NETLIFY", "false");
    fsMocks.mkdirSync.mockImplementationOnce(() => {
      throw new Error("EACCES");
    });

    expect(() => guardarArchivo("datos.csv", new Uint8Array([1]))).toThrow(ErrorSubidaNoDisponible);
  });
});

describe("historico · regeneración y lectura del CSV versionado", () => {
  it("generarHistorico no escribe en serverless y devuelve las filas", () => {
    vi.stubEnv("NETLIFY", "true");

    expect(generarHistorico({ sujetos: [] })).toEqual([]);
    expect(fsMocks.mkdirSync).not.toHaveBeenCalled();
    expect(fsMocks.writeFileSync).not.toHaveBeenCalled();
  });

  it("generarHistorico sí escribe en local", () => {
    vi.stubEnv("NETLIFY", "false");

    generarHistorico({ sujetos: [] });
    expect(fsMocks.writeFileSync).toHaveBeenCalled();
  });

  it("leerHistorico sigue leyendo el CSV versionado en serverless", () => {
    vi.stubEnv("NETLIFY", "true");
    generarHistorico({ sujetos: [] });
    fsMocks.existsSync.mockImplementation((ruta) => String(ruta).endsWith(".csv"));

    const hist = leerHistorico();

    expect(hist?.filas[0]?.sujeto_id).toBe("S001");
    expect(hist?.resumen.n).toBe(1);
    expect(fsMocks.readFileSync).toHaveBeenCalledWith(expect.stringContaining("historico_berger.csv"), "utf8");
  });
});
