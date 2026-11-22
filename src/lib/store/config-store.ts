/** Configuración en vivo (espejo del servidor). Las credenciales LLM viven solo en .env del servidor. */
import { create } from "zustand";
import type { ConfigAppParcial, ConfigPublica } from "@/lib/config-types";
import { CONFIG_POR_DEFECTO } from "@/lib/config-types";

interface ConfigState {
  config: ConfigPublica;
  cargada: boolean;
  cargar: () => Promise<void>;
  guardar: (parcial: ConfigAppParcial) => Promise<ConfigPublica | null>;
}

const inicial: ConfigPublica = {
  dsp: CONFIG_POR_DEFECTO.dsp,
  vision: CONFIG_POR_DEFECTO.vision,
  ia: { modelo: "gpt-4o-mini", proveedor: "OpenAI", apiKeyConfigurada: false, modoLocal: true },
};

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: inicial,
  cargada: false,
  cargar: async () => {
    if (get().cargada) return;
    try {
      const r = await fetch("/api/config", { cache: "no-store" });
      if (r.ok) set({ config: (await r.json()) as ConfigPublica, cargada: true });
    } catch {
      /* sin servidor: valores por defecto */
    }
  },
  guardar: async (parcial) => {
    const r = await fetch("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parcial),
    });
    if (!r.ok) return null;
    const nueva = (await r.json()) as ConfigPublica;
    set({ config: nueva, cargada: true });
    return nueva;
  },
}));
