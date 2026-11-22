"use client";

import { useCallback, useEffect, useState } from "react";

/** Hook de Pantalla Completa (Fullscreen API del navegador). */
export function usePantallaCompleta() {
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    const h = () => setActiva(Boolean(document.fullscreenElement));
    h();
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  const entrar = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      /* el navegador puede rechazarlo si no hay gesto del usuario */
    }
  }, []);
  const salir = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* ya no está en pantalla completa */
    }
  }, []);
  const alternar = useCallback(() => (document.fullscreenElement ? salir() : entrar()), [entrar, salir]);
  return { activa, entrar, salir, alternar };
}
