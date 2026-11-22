/** Estado global de interfaz: sidebar escritorio, cajón móvil, modo proyector y telemetría. */
import { create } from "zustand";

export interface Telemetria {
  fuente: string;
  fs: number | null;
  latenciaMs: number | null;
  estado: "espera" | "vivo" | "procesando";
}

interface UiState {
  sidebarColapsado: boolean;
  menuMovilAbierto: boolean;
  proyector: boolean;
  telemetria: Telemetria;
  alternarSidebar: () => void;
  abrirMenuMovil: () => void;
  cerrarMenuMovil: () => void;
  alternarMenuMovil: () => void;
  alternarProyector: () => void;
  ponerTelemetria: (parcial: Partial<Telemetria>) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarColapsado: false,
  menuMovilAbierto: false,
  proyector: false,
  telemetria: { fuente: "PhysioNet eegmmidb · S001", fs: 160, latenciaMs: null, estado: "espera" },
  alternarSidebar: () => set((s) => ({ sidebarColapsado: !s.sidebarColapsado })),
  abrirMenuMovil: () => set({ menuMovilAbierto: true }),
  cerrarMenuMovil: () => set({ menuMovilAbierto: false }),
  alternarMenuMovil: () => set((s) => ({ menuMovilAbierto: !s.menuMovilAbierto })),
  alternarProyector: () => set((s) => ({ proyector: !s.proyector })),
  ponerTelemetria: (parcial) => set((s) => ({ telemetria: { ...s.telemetria, ...parcial } })),
}));
