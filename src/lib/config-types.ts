/**
 * Esquemas Zod y valores por defecto de la configuración (compartido cliente/servidor).
 *
 * Por seguridad en despliegue, el proveedor LLM (URL, API Key y modelo) se configura
 * EXCLUSIVAMENTE mediante variables de entorno (.env) en el servidor y nunca desde el cliente.
 */
import { z } from "zod";

export const EsquemaDsp = z.object({
  sujeto: z.string().regex(/^S\d{3}$/, "Formato de sujeto inválido (ej. S001)"),
  notchHz: z.union([z.literal(50), z.literal(60)]),
  fmin: z.number().min(0.1).max(20),
  fmax: z.number().min(10).max(79),
  nperseg: z.number().int().min(32).max(2048),
  usarIca: z.boolean(),
});

export const EsquemaVision = z.object({
  umbralEar: z.number().min(0.05).max(0.45),
  retardoMs: z.number().int().min(0).max(3000),
  camaraId: z.string().nullable(),
});

export const EsquemaConfig = z.object({
  dsp: EsquemaDsp,
  vision: EsquemaVision,
});

export const EsquemaConfigParcial = z.object({
  dsp: EsquemaDsp.partial().optional(),
  vision: EsquemaVision.partial().optional(),
});

export type ConfigApp = z.infer<typeof EsquemaConfig>;
export type ConfigAppParcial = z.infer<typeof EsquemaConfigParcial>;

/** Configuración pública enviada al navegador (solo lectura para el estado de IA desde .env). */
export type ConfigPublica = ConfigApp & {
  ia: {
    modelo: string;
    proveedor: string;
    apiKeyConfigurada: boolean;
    modoLocal: boolean;
  };
};

export const CONFIG_POR_DEFECTO: ConfigApp = {
  dsp: { sujeto: "S001", notchHz: 60, fmin: 1, fmax: 40, nperseg: 256, usarIca: true },
  vision: { umbralEar: 0.21, retardoMs: 450, camaraId: null },
};
