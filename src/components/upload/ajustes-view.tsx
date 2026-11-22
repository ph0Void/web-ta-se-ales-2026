"use client";

import { CheckCircle2, Download, Lock, RefreshCw, ShieldCheck, Trash2, Wifi } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Boton } from "@/components/ui/button";
import { Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { Campo, Deslizador, Interruptor, Selector } from "@/components/ui/controls";
import type { ConfigApp } from "@/lib/config-types";
import { useConfigStore } from "@/lib/store/config-store";
import { cn } from "@/lib/utils";
import type { InfoSujetoApi } from "@/types/api";

type Dsp = ConfigApp["dsp"];
type Vision = ConfigApp["vision"];

/** Ajustes: calibración en vivo (sin reiniciar), cámara e IA ocular, estado LLM (.env) y gestión de datos. */
export function AjustesView() {
  const cargada = useConfigStore((s) => s.cargada);
  const config = useConfigStore((s) => s.config);
  const guardar = useConfigStore((s) => s.guardar);
  const cargar = useConfigStore((s) => s.cargar);

  const [dsp, setDsp] = useState<Dsp>(config.dsp);
  const [vision, setVision] = useState<Vision>(config.vision);
  const [aplicado, setAplicado] = useState<"" | "guardando" | "ok">("");
  const [sujetos, setSujetos] = useState<InfoSujetoApi[]>([]);
  const [camaras, setCamaras] = useState<MediaDeviceInfo[]>([]);
  const [msgIa, setMsgIa] = useState<{ ok: boolean; texto: string } | null>(null);
  const [probando, setProbando] = useState(false);
  const [msgDatos, setMsgDatos] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    void cargar();
    fetch("/api/sujetos")
      .then((r) => r.json())
      .then((j: { sujetos: InfoSujetoApi[] }) => setSujetos(j.sujetos))
      .catch(() => undefined);
    navigator.mediaDevices
      ?.enumerateDevices?.()
      .then((d) => setCamaras(d.filter((x) => x.kind === "videoinput")))
      .catch(() => undefined);
  }, [cargar]);

  useEffect(() => {
    if (!cargada) return;
    setDsp(config.dsp);
    setVision(config.vision);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargada]);

  // Calibración en vivo: se aplica sola (con debounce) al mover cualquier control
  useEffect(() => {
    if (!cargada) return;
    if (JSON.stringify(dsp) === JSON.stringify(config.dsp) && JSON.stringify(vision) === JSON.stringify(config.vision)) return;
    setAplicado("guardando");
    const t = setTimeout(async () => {
      const r = await guardar({ dsp, vision });
      setAplicado(r ? "ok" : "");
    }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsp, vision, cargada]);

  const probar = async () => {
    setProbando(true);
    setMsgIa(null);
    try {
      const r = await fetch("/api/ia/probar", { method: "POST" });
      const j = (await r.json()) as { ok: boolean; mensaje: string };
      setMsgIa({ ok: j.ok, texto: j.mensaje });
    } catch (e) {
      setMsgIa({ ok: false, texto: (e as Error).message });
    } finally {
      setProbando(false);
    }
  };

  const accion = async (f: () => Promise<string>) => {
    setOcupado(true);
    setMsgDatos(null);
    try {
      setMsgDatos(await f());
    } catch (e) {
      setMsgDatos((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };

  const recalcular = () =>
    accion(async () => {
      const r = await fetch("/api/historico", { method: "POST" });
      const j = (await r.json()) as { resumen?: { n: number; incremento: { media: number; sd: number } }; error?: string };
      if (!r.ok || !j.resumen) throw new Error(j.error ?? "Error al recalcular");
      return `✔ Línea base recalculada: n = ${j.resumen.n}, Δα = ${j.resumen.incremento.media.toFixed(0)} ± ${j.resumen.incremento.sd.toFixed(0)} %`;
    });

  const limpiar = () =>
    accion(async () => {
      if (!window.confirm("¿Eliminar TODOS los experimentos guardados? Esta acción no se puede deshacer.")) return "Cancelado.";
      const r = await fetch("/api/experimentos?todos=1", { method: "DELETE" });
      const j = (await r.json()) as { eliminados?: number; error?: string };
      if (!r.ok) throw new Error(j.error ?? "Error");
      return `✔ ${j.eliminados ?? 0} experimentos eliminados.`;
    });

  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ajustes · Calibración en vivo</h1>
          <p className="text-sm text-muted">Los cambios de señal y visión se aplican al instante, sin reiniciar la aplicación.</p>
        </div>
        {aplicado === "guardando" ? (
          <Insignia color="cerrados">Aplicando…</Insignia>
        ) : aplicado === "ok" ? (
          <Insignia color="ok">
            <CheckCircle2 size={12} /> Aplicado
          </Insignia>
        ) : null}
      </div>

      <Tarjeta>
        <TituloTarjeta sub="Afecta a la Demo, al Explorador de datos y a la línea base de cada sujeto">Señal EEG</TituloTarjeta>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Sujeto PhysioNet por defecto">
            <Selector value={dsp.sujeto} onChange={(e) => setDsp({ ...dsp, sujeto: e.target.value })} className="w-full">
              {(sujetos.length ? sujetos : [{ id: dsp.sujeto } as InfoSujetoApi]).map((s) => (
                <option key={s.id}>{s.id}</option>
              ))}
            </Selector>
          </Campo>
          <div>
            <p className="mb-1 text-xs font-medium">Red eléctrica (Notch)</p>
            <div className="flex gap-2">
              {([50, 60] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setDsp({ ...dsp, notchHz: f })}
                  className={cn(
                    "flex-1 rounded-lg border px-3 py-2 text-sm font-semibold",
                    dsp.notchHz === f ? "border-brand bg-brand/12 text-brand" : "border-line text-muted",
                  )}
                >
                  {f} Hz
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-muted">PhysioNet eegmmidb se registró con red de 60 Hz.</p>
          </div>
          <Deslizador
            etiqueta="Pasabanda: frecuencia mínima"
            valor={dsp.fmin}
            min={0.1}
            max={20}
            paso={0.1}
            decimales={1}
            unidad=" Hz"
            onCambio={(v) => setDsp({ ...dsp, fmin: Math.min(v, dsp.fmax - 1) })}
          />
          <Deslizador
            etiqueta="Pasabanda: frecuencia máxima"
            valor={dsp.fmax}
            min={10}
            max={79}
            unidad=" Hz"
            onCambio={(v) => setDsp({ ...dsp, fmax: Math.max(v, dsp.fmin + 1) })}
          />
          <Deslizador
            etiqueta="Welch nperseg"
            valor={dsp.nperseg}
            min={32}
            max={1024}
            paso={32}
            unidad=" muestras"
            onCambio={(v) => setDsp({ ...dsp, nperseg: v })}
          />
          <div className="flex items-end">
            <Interruptor activo={dsp.usarIca} onCambio={(v) => setDsp({ ...dsp, usarIca: v })} etiqueta="Eliminar parpadeos con FastICA" />
          </div>
        </div>
      </Tarjeta>

      <Tarjeta>
        <TituloTarjeta sub="MediaPipe Face Landmarker · EAR (Eye Aspect Ratio)">Cámara e IA ocular</TituloTarjeta>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Cámara">
            <Selector value={vision.camaraId ?? ""} onChange={(e) => setVision({ ...vision, camaraId: e.target.value || null })} className="w-full">
              <option value="">Predeterminada</option>
              {camaras.map((c, i) => (
                <option key={c.deviceId || i} value={c.deviceId}>
                  {c.label || `Cámara ${i + 1}`}
                </option>
              ))}
            </Selector>
          </Campo>
          <Deslizador
            etiqueta="Umbral EAR (cerrado si EAR < umbral)"
            valor={vision.umbralEar}
            min={0.1}
            max={0.35}
            paso={0.01}
            decimales={2}
            onCambio={(v) => setVision({ ...vision, umbralEar: v })}
          />
          <Deslizador
            etiqueta="Retardo anti-parpadeo"
            valor={vision.retardoMs}
            min={0}
            max={2000}
            paso={50}
            unidad=" ms"
            onCambio={(v) => setVision({ ...vision, retardoMs: v })}
          />
          <p className="self-end text-xs text-muted">Un parpadeo dura 100–400 ms: con 450 ms el cambio solo se confirma si el ojo permanece cerrado.</p>
        </div>
      </Tarjeta>

      <Tarjeta>
        <TituloTarjeta
          sub="Protegido para despliegue en producción: las credenciales nunca se editan ni exponen en el navegador"
          derecha={
            <Insignia color={config.ia.apiKeyConfigurada ? "ok" : "gris"}>
              <ShieldCheck size={12} /> {config.ia.apiKeyConfigurada ? `Conectado vía .env (${config.ia.proveedor})` : "Modo analítico local activo"}
            </Insignia>
          }
        >
          Proveedor LLM (.env en servidor)
        </TituloTarjeta>
        <div className="rounded-xl border border-line bg-soft/60 p-4 text-sm">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand">
              <Lock size={18} />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-medium">
                Configuración bloqueada desde la interfaz para proteger las claves en despliegue público.
              </p>
              <p className="text-xs text-muted">
                Proveedor detectado: <b className="text-fg">{config.ia.proveedor}</b> · Modelo:{" "}
                <b className="num text-fg">{config.ia.modelo}</b> · Estado:{" "}
                <b className={config.ia.apiKeyConfigurada ? "text-ok" : "text-cerrados"}>
                  {config.ia.apiKeyConfigurada ? "Variables de entorno cargadas" : "Usando motor neurofisiológico local"}
                </b>
              </p>
              <pre className="num overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
                <code>{`# Configurar únicamente en el archivo .env o variables del servidor:
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-...`}</code>
              </pre>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Boton onClick={() => void probar()} disabled={probando}>
            <Wifi size={14} /> {probando ? "Verificando…" : "Verificar conexión del servidor"}
          </Boton>
          <span className="text-xs text-muted">
            Si no hay clave en <code className="num">.env</code>, el chat lateral interpreta cualquier gráfica con reglas neurofisiológicas locales.
          </span>
        </div>
        {msgIa && <p className={cn("mt-3 rounded-lg p-2 text-xs", msgIa.ok ? "bg-ok/10 text-ok" : "bg-cerrados/10 text-cerrados")}>{msgIa.texto}</p>}
      </Tarjeta>

      <Tarjeta>
        <TituloTarjeta sub="Exportación, línea base estadística y limpieza">Gestión de datos</TituloTarjeta>
        <div className="flex flex-wrap gap-2">
          <Link href="/api/export/historial" download>
            <Boton>
              <Download size={14} /> Exportar sesiones (CSV)
            </Boton>
          </Link>
          <Link href="/api/export/metricas" download>
            <Boton>
              <Download size={14} /> Exportar métricas (CSV)
            </Boton>
          </Link>
          <Link href="/api/export/historico" download>
            <Boton>
              <Download size={14} /> historico_berger.csv
            </Boton>
          </Link>
          <Boton onClick={() => void recalcular()} disabled={ocupado}>
            <RefreshCw size={14} className={ocupado ? "animate-spin" : ""} /> Recalcular línea base
          </Boton>
          <Boton variante="peligro" onClick={() => void limpiar()} disabled={ocupado}>
            <Trash2 size={14} /> Limpiar registros de prueba
          </Boton>
        </div>
        {msgDatos && <p className="mt-3 rounded-lg bg-soft p-2 text-xs">{msgDatos}</p>}
      </Tarjeta>
    </div>
  );
}
