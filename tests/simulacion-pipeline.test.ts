import { beforeEach, describe, expect, it } from "vitest";
import { CLAVES_NODOS, TITULOS_NODOS } from "../src/lib/eeg/pipeline";
import { nodosIniciales, useDemoStore } from "../src/lib/store/demo-store";
import { nodosSimulados } from "../src/lib/sync/simulacion";

const CLAVES_ESPERADAS = [
  "captura",
  "disparador",
  "segmentacion",
  "filtrado",
  "ica",
  "espectro",
  "clasificacion",
  "resultado",
] as const;

const TITULOS_ESPERADOS = [
  "Captura de video e IA ocular (EAR)",
  "Disparador anti-parpadeo",
  "Segmentación EEG (occipital)",
  "Filtrado digital (Notch + Pasabanda)",
  "Limpieza de artefactos (FastICA)",
  "Espectro PSD y tiempo-frecuencia",
  "Clasificación Efecto Berger y registro",
  "Resultado",
] as const;

const TIPOS_PREVIEW_ESPERADOS = [
  "ojo",
  "disparador",
  "segmento",
  "filtro",
  "ica",
  "espectro",
  "clasificacion",
  "resultado",
] as const;

/** Devuelve la lista de estados de los 8 nodos en orden de id. */
const estados = () => useDemoStore.getState().nodos.map((n) => n.estado);

/** Reset explícito del estado relevante para cada prueba (sin depender de `descartar`). */
beforeEach(() => {
  useDemoStore.setState({
    nodos: nodosIniciales(),
    nodosFinales: null,
    etapaProceso: null,
    simulacionActiva: false,
    pasoDestacado: null,
    nodosSimulacionBase: null,
    estado: null,
    segmentoActual: null,
    historial: [],
    eventos: [],
  });
});

describe("nodosSimulados()", () => {
  it("devuelve exactamente los 8 nodos del pipeline con ids 1..8", () => {
    const nodos = nodosSimulados();
    expect(nodos).toHaveLength(8);
    expect(nodos.map((n) => n.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(nodos.map((n) => n.estado)).toEqual(Array(8).fill("esperando"));
  });

  it("usa las claves y títulos canónicos del pipeline", () => {
    const nodos = nodosSimulados();
    expect(nodos.map((n) => n.clave)).toEqual([...CLAVES_NODOS]);
    expect(nodos.map((n) => n.clave)).toEqual([...CLAVES_ESPERADAS]);
    expect(nodos.map((n) => n.titulo)).toEqual([...TITULOS_NODOS]);
    expect(nodos.map((n) => n.titulo)).toEqual([...TITULOS_ESPERADOS]);
  });

  it("todos los nodos traen tiempo medido y resúmenes no vacíos", () => {
    for (const nodo of nodosSimulados()) {
      expect(nodo.tiempoMs).not.toBeNull();
      expect(typeof nodo.tiempoMs).toBe("number");
      expect(nodo.tiempoMs).toBeGreaterThanOrEqual(0);
      expect(nodo.resumenEntrada.trim().length).toBeGreaterThan(0);
      expect(nodo.resumenSalida.trim().length).toBeGreaterThan(0);
    }
  });

  it("cada nodo expone el previewData esperado por etapa", () => {
    const nodos = nodosSimulados();
    expect(nodos.map((n) => n.previewData.tipo)).toEqual([...TIPOS_PREVIEW_ESPERADOS]);
  });

  it("el nodo 1 (ojo) describe el fotograma simulado", () => {
    const prev = nodosSimulados()[0].previewData;
    expect(prev).toMatchObject({
      tipo: "ojo",
      ear: 0.312,
      confianza: 0.94,
      estado: "cerrados",
      fuente: "simulación",
    });
  });

  it("el nodo 2 (disparador) confirma el estado con retardo anti-parpadeo", () => {
    const prev = nodosSimulados()[1].previewData;
    expect(prev).toMatchObject({
      tipo: "disparador",
      estadoConfirmado: "cerrados",
      retardoMs: 450,
      fuente: "simulación",
    });
  });

  it("el nodo 3 (segmento) trae una ventana EEG de 2 s en Oz", () => {
    const prev = nodosSimulados()[2].previewData;
    if (prev.tipo !== "segmento") throw new Error(`previewData inesperado: ${prev.tipo}`);
    expect(prev.canal).toBe("Oz");
    expect(prev.segmento).toBe("R02");
    expect(prev.fs).toBe(160);
    expect(prev.t1 - prev.t0).toBe(2);
    expect(prev.onda).toHaveLength(18);
    expect(prev.onda.every(Number.isFinite)).toBe(true);
  });

  it("el nodo 4 (filtro) conserva la longitud de la señal y documenta Notch/pasabanda", () => {
    const prev = nodosSimulados()[3].previewData;
    if (prev.tipo !== "filtro") throw new Error(`previewData inesperado: ${prev.tipo}`);
    expect(prev.notchHz).toBe(50);
    expect(prev.fmin).toBe(1);
    expect(prev.fmax).toBe(45);
    expect(prev.antes).toHaveLength(18);
    expect(prev.despues).toHaveLength(18);
  });

  it("el nodo 5 (ICA) reporta el componente ocular removido y el alfa conservado", () => {
    const prev = nodosSimulados()[4].previewData;
    if (prev.tipo !== "ica") throw new Error(`previewData inesperado: ${prev.tipo}`);
    expect(prev.removidos).toEqual([0]);
    expect(prev.correlaciones).toHaveLength(1);
    expect(prev.alfaConservadaPct).toBeCloseTo(98.2, 5);
    expect(prev.antes).toHaveLength(18);
    expect(prev.despues).toHaveLength(18);
  });

  it("el nodo 6 (espectro) alinea frecuencias y PSD y marca el pico alfa en 10 Hz", () => {
    const prev = nodosSimulados()[5].previewData;
    if (prev.tipo !== "espectro") throw new Error(`previewData inesperado: ${prev.tipo}`);
    expect(prev.frecuencias).toHaveLength(prev.psd.length);
    expect(prev.frecuencias[0]).toBe(2);
    expect(prev.picoHz).toBe(10);
    expect(prev.psd.every(Number.isFinite)).toBe(true);
  });

  it("el nodo 7 (clasificación) concuerda con la visión y calcula α/β", () => {
    const prev = nodosSimulados()[6].previewData;
    expect(prev).toMatchObject({
      tipo: "clasificacion",
      estadoEeg: "cerrados",
      concordancia: true,
      alfa: 12.6,
      beta: 4.1,
      razon: 3.07,
      deltaAlfaPct: 61,
      similitudPct: 88,
    });
  });

  it("el nodo 8 (resultado) emite el veredicto OJOS CERRADOS", () => {
    const prev = nodosSimulados()[7].previewData;
    expect(prev).toMatchObject({
      tipo: "resultado",
      estado: "cerrados",
      titulo: "OJOS CERRADOS",
      alfa: 12.6,
      razon: 3.07,
    });
  });

  it("cada llamada genera objetos nuevos (sin compartir referencias entre simulaciones)", () => {
    const a = nodosSimulados();
    const b = nodosSimulados();
    expect(a[0]).not.toBe(b[0]);
    expect(a[0].previewData).not.toBe(b[0].previewData);
    a[0].estado = "listo";
    expect(b[0].estado).toBe("esperando");
  });
});

describe("useDemoStore · simulación guiada del pipeline", () => {
  it("iniciarSimulacion deja el nodo 1 procesando y el resto esperando", () => {
    const nodos = nodosSimulados();
    useDemoStore.getState().iniciarSimulacion(nodos);

    const s = useDemoStore.getState();
    expect(s.simulacionActiva).toBe(true);
    expect(s.pasoDestacado).toBe(1);
    expect(s.etapaProceso).toBe(1);
    expect(s.nodos).toHaveLength(8);
    expect(estados()).toEqual(["procesando", ...Array(7).fill("esperando")]);
  });

  it("iniciarSimulacion copia los nodos y conserva los originales como base", () => {
    const nodos = nodosSimulados();
    useDemoStore.getState().iniciarSimulacion(nodos);

    const s = useDemoStore.getState();
    // No se comparte la referencia con el array/objetos de entrada.
    expect(s.nodos).not.toBe(nodos);
    expect(s.nodos[0]).not.toBe(nodos[0]);
    // La base es el estado previo (nodos iniciales en reposo).
    expect(s.nodosSimulacionBase).not.toBeNull();
    expect(s.nodosSimulacionBase).toHaveLength(8);
    expect(s.nodosSimulacionBase?.map((n) => n.estado)).toEqual(Array(8).fill("esperando"));
    expect(s.nodosSimulacionBase?.[0].tiempoMs).toBeNull();
  });

  it("avanzarSimulacion recorre las 8 etapas y deja listos los pasos anteriores", () => {
    useDemoStore.getState().iniciarSimulacion(nodosSimulados());

    for (let paso = 2; paso <= 8; paso++) {
      useDemoStore.getState().avanzarSimulacion();
      const s = useDemoStore.getState();
      expect(s.pasoDestacado).toBe(paso);
      expect(s.etapaProceso).toBe(paso);
      expect(s.simulacionActiva).toBe(true);
      const esperados = Array.from({ length: 8 }, (_, i) => {
        const id = i + 1;
        return id < paso ? "listo" : id === paso ? "procesando" : "esperando";
      });
      expect(estados()).toEqual(esperados);
    }

    // Tras 7 avances estamos en el paso 8 (último nodo procesando).
    expect(useDemoStore.getState().pasoDestacado).toBe(8);
    expect(estados()[7]).toBe("procesando");
  });

  it("el avance final cierra la simulación con los 8 nodos en listo", () => {
    useDemoStore.getState().iniciarSimulacion(nodosSimulados());
    for (let i = 0; i < 8; i++) useDemoStore.getState().avanzarSimulacion();

    const s = useDemoStore.getState();
    expect(s.simulacionActiva).toBe(false);
    expect(s.pasoDestacado).toBeNull();
    expect(s.etapaProceso).toBeNull();
    expect(estados()).toEqual(Array(8).fill("listo"));
  });

  it("detenerSimulacion restaura los nodos base y limpia los flags", () => {
    useDemoStore.getState().iniciarSimulacion(nodosSimulados());
    useDemoStore.getState().avanzarSimulacion();
    useDemoStore.getState().avanzarSimulacion();
    expect(useDemoStore.getState().pasoDestacado).toBe(3);

    useDemoStore.getState().detenerSimulacion();
    const s = useDemoStore.getState();
    expect(s.simulacionActiva).toBe(false);
    expect(s.pasoDestacado).toBeNull();
    expect(s.etapaProceso).toBeNull();
    expect(s.nodosSimulacionBase).toBeNull();
    expect(s.nodos).toHaveLength(8);
    expect(estados()).toEqual(Array(8).fill("esperando"));
    // Restaura los nodos iniciales intactos (sin datos de simulación).
    expect(s.nodos.every((n) => n.tiempoMs === null)).toBe(true);
    expect(s.nodos.every((n) => n.previewData.tipo === "vacio")).toBe(true);
  });

  it("detenerSimulacion sin base cae en nodosFinales si existen", () => {
    const finales = nodosSimulados().map((n) => ({ ...n, estado: "listo" as const }));
    useDemoStore.setState({
      nodos: finales.map((n) => ({ ...n })),
      nodosFinales: finales,
      nodosSimulacionBase: null,
      simulacionActiva: true,
      pasoDestacado: 4,
      etapaProceso: 4,
    });

    useDemoStore.getState().detenerSimulacion();
    const s = useDemoStore.getState();
    expect(s.simulacionActiva).toBe(false);
    expect(s.pasoDestacado).toBeNull();
    expect(s.etapaProceso).toBeNull();
    expect(s.nodos.map((n) => n.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(s.nodos.every((n) => n.estado === "listo")).toBe(true);
    expect(s.nodos[0].previewData.tipo).toBe("ojo");
  });

  it("descartar limpia la simulación, los nodos y los datos derivados", () => {
    useDemoStore.getState().iniciarSimulacion(nodosSimulados());
    useDemoStore.getState().avanzarSimulacion();
    useDemoStore.setState({
      estado: "cerrados",
      segmentoActual: "R02",
      historial: [{ marcaTiempo: 1 } as never],
      eventos: [{ marcaTiempo: 1, estado: "cerrados", confianza: null, ear: null, fuente: "imagen" }],
    });

    useDemoStore.getState().descartar();
    const s = useDemoStore.getState();
    expect(s.simulacionActiva).toBe(false);
    expect(s.pasoDestacado).toBeNull();
    expect(s.etapaProceso).toBeNull();
    expect(s.nodosSimulacionBase).toBeNull();
    expect(s.nodosFinales).toBeNull();
    expect(s.nodos).toHaveLength(8);
    expect(estados()).toEqual(Array(8).fill("esperando"));
    expect(s.nodos.every((n) => n.tiempoMs === null)).toBe(true);
    expect(s.nodos.every((n) => n.previewData.tipo === "vacio")).toBe(true);
    expect(s.estado).toBeNull();
    expect(s.segmentoActual).toBeNull();
    expect(s.historial).toEqual([]);
    expect(s.eventos).toEqual([]);
  });

  it("permite reiniciar la simulación sin perder la base original", () => {
    useDemoStore.getState().iniciarSimulacion(nodosSimulados());
    useDemoStore.getState().avanzarSimulacion();
    useDemoStore.getState().avanzarSimulacion();
    const base = useDemoStore.getState().nodosSimulacionBase;

    useDemoStore.getState().iniciarSimulacion(nodosSimulados());
    const s = useDemoStore.getState();
    expect(s.nodosSimulacionBase).toEqual(base);
    expect(s.pasoDestacado).toBe(1);
    expect(estados()).toEqual(["procesando", ...Array(7).fill("esperando")]);
  });
});
