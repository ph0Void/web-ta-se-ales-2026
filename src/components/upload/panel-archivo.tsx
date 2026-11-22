"use client";

import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { Boton } from "@/components/ui/button";
import { Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Campo, Entrada, Selector } from "@/components/ui/controls";
import { cn } from "@/lib/utils";
import type { InspeccionArchivo } from "@/types/api";

export interface ConfigArchivo {
  hoja: string | null;
  canales: string[];
  columnaTiempo: string | null;
  columnaEtiqueta: string | null;
  fs: number | null;
  escala: "uV" | "mV" | "V";
}

export function configInicial(i: InspeccionArchivo): ConfigArchivo {
  const base = i.tipo === "edf" ? i.numericas.filter((c) => ["Oz", "O1", "O2"].includes(c)) : i.numericas;
  return {
    hoja: i.hojaActiva,
    canales: (base.length ? base : i.numericas).slice(0, i.tipo === "edf" ? 3 : 4),
    columnaTiempo: i.columnaTiempo,
    columnaEtiqueta: i.columnaEtiqueta,
    fs: null,
    escala: "uV",
  };
}

/** Zona drag-and-drop para .csv, .xlsx, .xls y .edf. */
export function ZonaCarga({ onArchivo, cargando }: { onArchivo: (f: File) => void; cargando: boolean }) {
  const [sobre, setSobre] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setSobre(true);
      }}
      onDragLeave={() => setSobre(false)}
      onDrop={(e) => {
        e.preventDefault();
        setSobre(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onArchivo(f);
      }}
      onClick={() => ref.current?.click()}
      className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors", sobre ? "border-brand bg-brand/10" : "border-line hover:bg-soft")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && ref.current?.click()}
    >
      <UploadCloud size={34} className="text-brand" />
      <p className="text-sm font-semibold">{cargando ? "Leyendo archivo…" : "Arrastra aquí un archivo .csv, .xlsx, .xls o .edf"}</p>
      <p className="text-xs text-muted">o haz clic para seleccionarlo (máx. 80 MB). El análisis se hace en el servidor local.</p>
      <input ref={ref} type="file" accept=".csv,.txt,.tsv,.xlsx,.xls,.edf" className="hidden" onChange={(e) => e.target.files?.[0] && onArchivo(e.target.files[0])} />
    </div>
  );
}

/** Selector de hoja, canales, tiempo y fs + vista previa tabular. */
export function PanelArchivo({
  inspeccion: i,
  config,
  onConfig,
  onCambiarHoja,
  onAnalizar,
  analizando,
}: {
  inspeccion: InspeccionArchivo;
  config: ConfigArchivo;
  onConfig: (c: ConfigArchivo) => void;
  onCambiarHoja: (hoja: string) => void;
  onAnalizar: () => void;
  analizando: boolean;
}) {
  const esEdf = i.tipo === "edf";
  const fsDetect = i.fsEstimada;
  const alternarCanal = (c: string) => {
    const ya = config.canales.includes(c);
    const nuevos = ya ? config.canales.filter((x) => x !== c) : [...config.canales, c].slice(-8);
    onConfig({ ...config, canales: nuevos });
  };
  const fsEfectiva = config.fs ?? (config.columnaTiempo ? fsDetect?.fs : null) ?? (esEdf ? fsDetect?.fs : null);
  return (
    <Tarjeta>
      <TituloTarjeta
        sub={`${i.nFilas.toLocaleString("es")} ${esEdf ? "muestras por canal" : "filas"} · ${i.columnas.length} columnas${i.delimitador ? ` · delimitador «${i.delimitador === "\t" ? "TAB" : i.delimitador}»` : ""} · ${i.codificacion}`}
        derecha={<Insignia color="ok"><FileSpreadsheet size={12} /> {i.nombre}</Insignia>}
      >
        Configuración del archivo subido
      </TituloTarjeta>
      <div className="grid gap-4 lg:grid-cols-3">
        {i.hojas.length > 1 && (
          <Campo etiqueta="Hoja de Excel">
            <Selector value={config.hoja ?? ""} onChange={(e) => onCambiarHoja(e.target.value)} className="w-full">
              {i.hojas.map((h) => <option key={h}>{h}</option>)}
            </Selector>
          </Campo>
        )}
        {!esEdf && (
          <Campo etiqueta="Columna de tiempo" ayuda="Si existe, fs = 1/Δt">
            <Selector value={config.columnaTiempo ?? ""} onChange={(e) => onConfig({ ...config, columnaTiempo: e.target.value || null })} className="w-full">
              <option value="">— ninguna (ingresar fs) —</option>
              {i.columnas.map((c) => <option key={c}>{c}</option>)}
            </Selector>
          </Campo>
        )}
        {!esEdf && (
          <Campo etiqueta="Columna de etiquetas (opcional)">
            <Selector value={config.columnaEtiqueta ?? ""} onChange={(e) => onConfig({ ...config, columnaEtiqueta: e.target.value || null })} className="w-full">
              <option value="">— ninguna —</option>
              {i.columnas.map((c) => <option key={c}>{c}</option>)}
            </Selector>
          </Campo>
        )}
        {!esEdf && (
          <Campo etiqueta="Frecuencia de muestreo fs (Hz)" ayuda={fsDetect && config.columnaTiempo ? `Detectada: ${fsDetect.fs.toFixed(2)} Hz${fsDetect.uniforme ? "" : " (muestreo no uniforme)"}` : "Obligatoria si no hay columna de tiempo"}>
            <Entrada type="number" min={0} step="any" placeholder={fsDetect ? String(Math.round(fsDetect.fs * 100) / 100) : "p. ej. 250"} value={config.fs ?? ""} onChange={(e) => onConfig({ ...config, fs: e.target.value ? Number(e.target.value) : null })} />
          </Campo>
        )}
        {!esEdf && (
          <Campo etiqueta="Escala de la señal">
            <Selector value={config.escala} onChange={(e) => onConfig({ ...config, escala: e.target.value as ConfigArchivo["escala"] })} className="w-full">
              <option value="uV">µV</option>
              <option value="mV">mV (×10³)</option>
              <option value="V">V (×10⁶)</option>
            </Selector>
          </Campo>
        )}
        <div className="rounded-lg border border-line bg-soft/60 p-3 text-xs">
          <p className="font-semibold">fs efectiva y Nyquist</p>
          <p className="num mt-1">fs = {fsEfectiva ? `${fsEfectiva.toFixed(2)} Hz` : "—"}</p>
          <p className="num text-ok">fN = fs/2 = {fsEfectiva ? `${(fsEfectiva / 2).toFixed(2)} Hz` : "—"}</p>
          {esEdf && i.edf && <p className="mt-1 text-muted">{i.edf.canales.length} canales · {i.edf.duracionS.toFixed(1)} s</p>}
        </div>
      </div>
      <div className="mt-4">
        <p className="mb-1.5 text-xs font-medium">Canales a analizar (máx. 8) — columnas numéricas detectadas</p>
        <div className="flex max-h-32 flex-wrap gap-1.5 overflow-auto">
          {i.numericas.map((c) => (
            <button key={c} onClick={() => alternarCanal(c)} className={cn("num rounded-md border px-2 py-1 text-xs", config.canales.includes(c) ? "border-brand bg-brand/12 font-semibold text-brand" : "border-line text-muted hover:bg-soft")}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {i.preview.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <p className="mb-1 text-xs font-medium">Vista previa (primeras {i.preview.length} filas)</p>
          <table className="num w-full min-w-[480px] text-[11px]">
            <thead><tr className="border-b border-line text-muted">{i.columnas.slice(0, 12).map((c) => <th key={c} className="px-2 py-1 text-left font-semibold">{c}</th>)}</tr></thead>
            <tbody>
              {i.preview.map((f, k) => (
                <tr key={k} className="border-b border-line/50">{f.slice(0, 12).map((v, j) => <td key={j} className="px-2 py-0.5">{v === null ? "" : String(v)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex justify-end">
        <Boton variante="primario" onClick={onAnalizar} disabled={analizando || config.canales.length === 0}>
          {analizando ? "Analizando…" : "Analizar señal"}
        </Boton>
      </div>
    </Tarjeta>
  );
}
