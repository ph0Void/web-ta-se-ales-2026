/**
 * Filtro anti-parpadeo: un cambio de estado solo se confirma si el nuevo estado
 * se mantiene de forma continua durante `retardoMs` (por defecto 450 ms).
 * Un parpadeo natural dura ≈ 100–400 ms, así que no dispara el cambio a «ojos cerrados».
 */
import type { EstadoOcular } from "@/lib/eeg/types";

export interface SalidaFiltro {
  confirmado: EstadoOcular | null;
  /** true solo en el instante en que se confirma un cambio. */
  cambio: boolean;
  /** Estado candidato en espera de confirmación. */
  pendiente: EstadoOcular | null;
  /** 0–1: avance de la estabilización. */
  progreso: number;
}

export class FiltroAntiParpadeo {
  private confirmado: EstadoOcular | null = null;
  private candidato: EstadoOcular | null = null;
  private desde = 0;

  constructor(public retardoMs = 450) {}

  reiniciar(): void {
    this.confirmado = null;
    this.candidato = null;
    this.desde = 0;
  }

  /** Fuerza el estado (atajo de teclado / imagen estática). */
  forzar(estado: EstadoOcular): void {
    this.confirmado = estado;
    this.candidato = null;
  }

  actualizar(crudo: EstadoOcular, ahoraMs: number): SalidaFiltro {
    if (crudo === this.confirmado) {
      this.candidato = null;
      return { confirmado: this.confirmado, cambio: false, pendiente: null, progreso: 0 };
    }
    if (this.candidato !== crudo) {
      this.candidato = crudo;
      this.desde = ahoraMs;
    }
    const progreso = this.retardoMs <= 0 ? 1 : Math.min(1, (ahoraMs - this.desde) / this.retardoMs);
    if (progreso >= 1) {
      this.confirmado = crudo;
      this.candidato = null;
      return { confirmado: this.confirmado, cambio: true, pendiente: null, progreso: 1 };
    }
    return { confirmado: this.confirmado, cambio: false, pendiente: crudo, progreso };
  }
}
