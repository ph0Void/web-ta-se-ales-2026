"use client";

import { Camera, Image as ImagenIcono, Loader2, Pause, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Boton } from "@/components/ui/button";
import { Selector } from "@/components/ui/controls";
import type { EstadoOcular } from "@/lib/eeg/types";
import { useDemoStore, type ModoVisual } from "@/lib/store/demo-store";
import { detenerStream, iniciarStream, type ObservacionOcular } from "@/lib/sync/demo-client";
import { FiltroAntiParpadeo } from "@/lib/vision/blink-filter";
import { calcularEar, cargarLandmarker, confianzaDesdeEar, dibujarOjos, esErrorMediaPipe, estadoDesdeEar } from "@/lib/vision/face-eyes";
import { cn } from "@/lib/utils";

interface Live {
  ear: number | null;
  crudo: EstadoOcular | null;
  confianza: number | null;
  rostro: boolean;
  progreso: number;
}

const LIVE_VACIO: Live = { ear: null, crudo: null, confianza: null, rostro: false, progreso: 0 };

/** Imágenes de prueba incluidas: se analizan localmente con MediaPipe, sin cámara. */
const MUESTRAS: { src: string; etiqueta: string; estado: EstadoOcular }[] = [
  { src: "/samples/rostro-ojos-abiertos.jpg", etiqueta: "Sujeto 1 · ojos abiertos", estado: "abiertos" },
  { src: "/samples/rostro-ojos-cerrados.jpg", etiqueta: "Sujeto 1 · ojos cerrados", estado: "cerrados" },
  { src: "/samples/rostro-ojos-abiertos-2.jpg", etiqueta: "Sujeto 2 · ojos abiertos", estado: "abiertos" },
  { src: "/samples/rostro-ojos-cerrados-2.jpg", etiqueta: "Sujeto 2 · ojos cerrados", estado: "cerrados" },
];

/**
 * Entrada visual dual:
 *  - 📷 Cámara en vivo: seguimiento continuo con flujo EEG en tiempo real (SSE).
 *  - 🖼️ Subir imagen: galería de fotos de prueba + carga propia; la ventana EEG queda ESTÁTICA.
 */
export function EntradaVisual({
  umbralEar,
  retardoMs,
  camaraId,
  onCambioCamara,
  onConfirmado,
  estadoConfirmado,
}: {
  umbralEar: number;
  retardoMs: number;
  camaraId: string | null;
  onCambioCamara?: (id: string | null) => void;
  onConfirmado: (o: ObservacionOcular) => void;
  estadoConfirmado: EstadoOcular | null;
}) {
  const modo = useDemoStore((s) => s.modoVisual);
  const sujeto = useDemoStore((s) => s.sujeto);
  const [activa, setActiva] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dispositivos, setDispositivos] = useState<MediaDeviceInfo[]>([]);
  const [live, setLive] = useState<Live>(LIVE_VACIO);
  const [sobre, setSobre] = useState(false);
  const [hayImagen, setHayImagen] = useState(false);
  // Último fotograma capturado al pausar/detener: sin esto, al cortar las
  // pistas del stream el <video> queda en negro (bg-slate-950 del panel).
  const [congelado, setCongelado] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const imgCanvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const filtroRef = useRef(new FiltroAntiParpadeo(retardoMs));
  const umbralRef = useRef(umbralEar);
  const cbRef = useRef(onConfirmado);
  cbRef.current = onConfirmado;

  useEffect(() => {
    umbralRef.current = umbralEar;
  }, [umbralEar]);
  useEffect(() => {
    filtroRef.current.retardoMs = retardoMs;
  }, [retardoMs]);

  const miniaturaDe = useCallback((fuente: HTMLVideoElement | HTMLCanvasElement, overlay?: HTMLCanvasElement | null) => {
    try {
      const w0 = fuente instanceof HTMLVideoElement ? fuente.videoWidth : fuente.width;
      const h0 = fuente instanceof HTMLVideoElement ? fuente.videoHeight : fuente.height;
      if (!w0 || !h0) return null;
      const escala = Math.min(1, 240 / w0);
      const c = document.createElement("canvas");
      c.width = Math.round(w0 * escala);
      c.height = Math.round(h0 * escala);
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(fuente, 0, 0, c.width, c.height);
      if (overlay && overlay.width > 0) ctx.drawImage(overlay, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.72);
    } catch {
      return null;
    }
  }, []);

  const detenerCamara = useCallback((detenerFlujo = true) => {
    // Congelar el fotograma actual ANTES de cortar las pistas: detener el
    // MediaStream deja el <video> en negro, así que la pausa se muestra con
    // esta captura (espejada, como se ve en vivo) en lugar del fondo vacío.
    const video = videoRef.current;
    if (streamRef.current && video && video.readyState >= 2 && video.videoWidth > 0) {
      try {
        const c = document.createElement("canvas");
        c.width = video.videoWidth;
        c.height = video.videoHeight;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.translate(c.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0);
          const ov = overlayRef.current;
          if (ov && ov.width > 0) ctx.drawImage(ov, 0, 0, c.width, c.height);
          setCongelado(c.toDataURL("image/jpeg", 0.85));
        }
      } catch {
        // Si la captura falla se mantiene el comportamiento anterior (panel vacío).
      }
    }
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActiva(false);
    useDemoStore.setState({ camaraActiva: false });
    if (detenerFlujo) detenerStream();
    setLive(LIVE_VACIO);
  }, []);

  const cambiarModoVisual = useCallback(
    (nuevo: ModoVisual) => {
      if (nuevo === "imagen") {
        detenerCamara(true);
        setCongelado(null);
      }
      setError(null);
      useDemoStore.setState({ modoVisual: nuevo });
    },
    [detenerCamara],
  );

  const iniciarCamara = useCallback(async () => {
    setError(null);
    setCargando(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Este navegador no permite acceder a la cámara (use HTTPS o localhost).");
      const lm = await cargarLandmarker("VIDEO");
      detenerCamara(false);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: camaraId ? { exact: camaraId } : undefined, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      const video = videoRef.current;
      if (!video) return;
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      filtroRef.current.reiniciar();
      setCongelado(null);
      setActiva(true);
      useDemoStore.setState({ modoVisual: "camara", camaraActiva: true });
      iniciarStream(useDemoStore.getState().sujeto);

      setDispositivos((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput"));

      let ultimo = 0;
      const paso = () => {
        rafRef.current = requestAnimationFrame(paso);
        const ahora = performance.now();
        const canvas = overlayRef.current;
        if (!canvas || ahora - ultimo < 60 || video.readyState < 2 || video.videoWidth === 0) return;
        ultimo = ahora;
        const t0 = performance.now();
        const res = lm.detectForVideo(video, ahora);
        const tiempoMs = performance.now() - t0;
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (canvas.width !== w) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, w, h);
        const pts = res.faceLandmarks[0];
        if (!pts) {
          setLive((l) => ({ ...l, rostro: false, progreso: 0 }));
          return;
        }
        const ear = calcularEar(pts, w, h).promedio;
        const crudo = estadoDesdeEar(ear, umbralRef.current);
        const conf = confianzaDesdeEar(ear, umbralRef.current);
        dibujarOjos(ctx, pts, w, h, crudo === "cerrados" ? "#F59E0B" : "#06B6D4");
        const f = filtroRef.current.actualizar(crudo, ahora);
        setLive({ ear, crudo, confianza: conf, rostro: true, progreso: f.progreso });
        if (f.cambio && f.confirmado) {
          cbRef.current({
            estado: f.confirmado,
            fuente: "camara",
            ear,
            confianza: conf,
            tiempoCapturaMs: tiempoMs,
            retardoMs: filtroRef.current.retardoMs,
            miniatura: miniaturaDe(video, canvas),
          });
        }
      };
      rafRef.current = requestAnimationFrame(paso);
    } catch (e) {
      if (esErrorMediaPipe(e)) setError(e.message);
      else {
        const msg = (e as Error).message || "";
        setError(
          /denied|permission|NotAllowed/i.test(msg)
            ? "Permiso de cámara denegado. Usa «Subir imagen» o la barra espaciadora."
            : "No se pudo iniciar la cámara. Comprueba el dispositivo y vuelve a intentarlo.",
        );
      }
      detenerCamara(true);
    } finally {
      setCargando(false);
    }
  }, [camaraId, detenerCamara, miniaturaDe]);

  useEffect(() => () => detenerCamara(true), [detenerCamara]);

  useEffect(() => {
    if (activa && modo === "camara") iniciarStream(sujeto);
  }, [sujeto, activa, modo]);

  useEffect(() => {
    if (activa) void iniciarCamara();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camaraId]);

  useEffect(() => {
    navigator.mediaDevices
      ?.enumerateDevices?.()
      .then((d) => setDispositivos(d.filter((x) => x.kind === "videoinput")))
      .catch(() => undefined);
  }, []);

  const analizarImagen = useCallback(
    async (src: string, esBlob = false) => {
      detenerCamara(true);
      setCongelado(null);
      useDemoStore.setState({ modoVisual: "imagen" });
      setError(null);
      setCargando(true);
      try {
        const img = new Image();
        img.src = src;
        await img.decode();
        const lm = await cargarLandmarker("IMAGE");
        const t0 = performance.now();
        const res = lm.detect(img);
        const tiempoMs = performance.now() - t0;
        const canvas = imgCanvasRef.current;
        if (!canvas) return;
        const w = Math.min(680, img.naturalWidth);
        const h = Math.round(img.naturalHeight * (w / img.naturalWidth));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setHayImagen(true);
        const pts = res.faceLandmarks[0];
        if (!pts) {
          setLive({ ...LIVE_VACIO });
          setError("No se detectó ningún rostro en esta imagen. Prueba otra foto frontal o usa la barra espaciadora.");
          return;
        }
        const ear = calcularEar(pts, w, h).promedio;
        const estado = estadoDesdeEar(ear, umbralRef.current);
        const conf = confianzaDesdeEar(ear, umbralRef.current);
        dibujarOjos(ctx, pts, w, h, estado === "cerrados" ? "#F59E0B" : "#06B6D4");
        setLive({ ear, crudo: estado, confianza: conf, rostro: true, progreso: 1 });
        filtroRef.current.forzar(estado);
        cbRef.current({
          estado,
          fuente: "imagen",
          ear,
          confianza: conf,
          tiempoCapturaMs: tiempoMs,
          retardoMs: 0,
          miniatura: miniaturaDe(canvas),
        });
        if (esBlob) URL.revokeObjectURL(src);
      } catch (e) {
        setError(
          esErrorMediaPipe(e)
            ? e.message
            : "No se pudo analizar la imagen. Comprueba el archivo e inténtalo de nuevo.",
        );
      } finally {
        setCargando(false);
      }
    },
    [detenerCamara, miniaturaDe],
  );

  const archivoImagen = (f: File | undefined) => {
    if (!f || !/^image\/(jpeg|png|webp)$/.test(f.type)) {
      setError("Formato no soportado: use .jpg, .png o .webp");
      return;
    }
    void analizarImagen(URL.createObjectURL(f), true);
  };

  const etiquetaEstado = (e: EstadoOcular | null) => (e === "abiertos" ? "OJOS ABIERTOS" : e === "cerrados" ? "OJOS CERRADOS" : "SIN DATOS");
  const colorEstado = (e: EstadoOcular | null) => (e === "abiertos" ? "bg-abiertos" : e === "cerrados" ? "bg-cerrados" : "bg-slate-600");

  const overlayEtiquetas = (
    <div className="pointer-events-none absolute left-3 top-3 space-y-1 rounded-xl bg-slate-950/85 p-2.5 backdrop-blur-sm">
      <span className={cn("inline-block rounded-md px-2.5 py-1 text-xs font-extrabold text-white", colorEstado(estadoConfirmado ?? live.crudo))}>
        {etiquetaEstado(estadoConfirmado ?? live.crudo)}
      </span>
      <p className="num text-[11px] text-slate-200">
        EAR {live.ear !== null ? live.ear.toFixed(3) : "—"} · umbral {umbralEar.toFixed(2)}
      </p>
      <p className="num text-[11px] text-slate-300">
        certeza {live.confianza !== null ? `${Math.round(live.confianza * 100)} %` : "—"}
      </p>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl border border-line bg-soft p-1">
          <button
            type="button"
            onClick={() => cambiarModoVisual("camara")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              modo === "camara" ? "bg-card text-brand shadow-sm" : "text-muted hover:text-fg",
            )}
          >
            <Camera size={14} /> Cámara en vivo
          </button>
          <button
            type="button"
            onClick={() => cambiarModoVisual("imagen")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              modo === "imagen" ? "bg-card text-brand shadow-sm" : "text-muted hover:text-fg",
            )}
          >
            <ImagenIcono size={14} /> Subir imagen
          </button>
        </div>
        <span className="text-[11px] text-muted">
          {modo === "camara" ? "Video → EEG en tiempo real" : "Foto → ventana EEG estática (2 s)"}
        </span>
        {cargando && <Loader2 size={16} className="animate-spin text-brand" />}
      </div>

      {modo === "camara" ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {!activa ? (
              <Boton variante="primario" tamano="sm" onClick={() => void iniciarCamara()} disabled={cargando}>
                <Camera size={14} /> Activar cámara en vivo
              </Boton>
            ) : (
              <Boton tamano="sm" variante="peligro" onClick={() => detenerCamara(true)}>
                <Pause size={14} /> Pausar cámara
              </Boton>
            )}
            <Selector value={camaraId ?? ""} onChange={(e) => onCambioCamara?.(e.target.value || null)} className="h-8 max-w-[230px] text-xs" aria-label="Dispositivo de cámara">
              <option value="">Cámara predeterminada</option>
              {dispositivos.map((d, i) => (
                <option key={d.deviceId || i} value={d.deviceId}>
                  {d.label || `Cámara ${i + 1}`}
                </option>
              ))}
            </Selector>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <video ref={videoRef} muted playsInline className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
            <canvas ref={overlayRef} className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
            {!activa && congelado && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- fotograma capturado del propio video al pausar, sin optimizar. */}
                <img
                  src={congelado}
                  alt="Fotograma congelado de la cámara al pausar la demostración"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-x-2 gap-y-1 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    <Pause size={11} /> PAUSADO
                  </span>
                  <span>Última imagen de la cámara · pulsa «Activar cámara en vivo» para reanudar.</span>
                </div>
              </>
            )}
            {activa && live.rostro && overlayEtiquetas}
            {!activa && !congelado && (
              <div className="absolute inset-0 grid place-items-center p-6 text-center text-xs leading-relaxed text-slate-300">
                <div>
                  <p className="text-sm font-semibold text-white">Cámara web apagada</p>
                  <p className="mt-1 text-slate-400">
                    Activa la cámara para detectar la apertura/cierre palpebral y transmitir el EEG en tiempo real, o
                    cambia a «Subir imagen» para un análisis estático con las fotos de prueba.
                  </p>
                </div>
              </div>
            )}
            {activa && !live.rostro && (
              <div className="absolute inset-x-0 bottom-3 text-center text-xs font-medium text-amber-300">Buscando rostro frente a la cámara…</div>
            )}
          </div>

          {activa && (
            <div className="rounded-xl border border-line bg-soft/60 px-3 py-2">
              <div className="mb-1 flex items-center justify-between text-[11px] text-muted">
                <span>Filtro anti-parpadeo ({retardoMs} ms)</span>
                <span className="num font-semibold text-fg">{Math.round(live.progreso * 100)} %</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full bg-brand transition-all" style={{ width: `${Math.round(live.progreso * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-line bg-soft/50 p-2.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Imágenes de prueba incluidas · haz clic para analizar sin cámara
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MUESTRAS.map((m) => (
                <button
                  key={m.src}
                  type="button"
                  onClick={() => void analizarImagen(m.src)}
                  disabled={cargando}
                  className="group overflow-hidden rounded-lg border border-line bg-card text-left transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-md disabled:opacity-60"
                  title={m.etiqueta}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.src} alt={m.etiqueta} className="h-24 w-full object-cover object-top" />
                  <span className={cn("block px-1.5 py-1 text-[10px] font-semibold", m.estado === "cerrados" ? "text-cerrados" : "text-abiertos")}>
                    {m.etiqueta}
                  </span>
                </button>
              ))}
            </div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setSobre(true);
              }}
              onDragLeave={() => setSobre(false)}
              onDrop={(e) => {
                e.preventDefault();
                setSobre(false);
                archivoImagen(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs font-medium transition-colors",
                sobre ? "border-brand bg-brand/10 text-brand" : "border-line text-muted hover:bg-soft hover:text-fg",
              )}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            >
              <UploadCloud size={15} className="text-brand" />
              <span>Subir fotografía propia (.jpg / .png / .webp)</span>
              <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => archivoImagen(e.target.files?.[0])} />
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <canvas ref={imgCanvasRef} className={cn("mx-auto h-full w-full object-contain", !hayImagen && "hidden")} />
            {hayImagen && live.rostro && overlayEtiquetas}
            {!hayImagen && (
              <div className="grid h-full place-items-center p-6 text-center text-xs leading-relaxed text-slate-300">
                <div>
                  <p className="text-sm font-semibold text-white">Análisis estático sobre fotografía</p>
                  <p className="mt-1 text-slate-400">
                    Elige una de las cuatro fotos de prueba o sube una imagen: MediaPipe calcula el EAR y se muestra la
                    ventana EEG estática de 2.0 s correspondiente (R01 ojos abiertos o R02 ojos cerrados).
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {error && <p className="rounded-lg bg-red-500/10 p-2 text-xs text-red-500">{error}</p>}
    </div>
  );
}
