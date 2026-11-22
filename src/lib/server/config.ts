/**
 * Configuración de calibración en vivo (DSP y Visión), persistida en SQLite con Prisma.
 * Las credenciales del proveedor LLM se leen EXCLUSIVAMENTE desde variables de entorno (.env).
 */
import { CONFIG_POR_DEFECTO, EsquemaConfig, type ConfigApp, type ConfigAppParcial, type ConfigPublica } from "@/lib/config-types";
import { asegurarEsquema, prisma } from "@/lib/server/db";
import { esServidorLocal } from "@/lib/server/ia-client";

const CLAVE = "principal";
const g = globalThis as typeof globalThis & { __bergerConfig?: ConfigApp };

function fusionar(base: ConfigApp, parcial: ConfigAppParcial): ConfigApp {
  const candidato = {
    dsp: { ...base.dsp, ...(parcial.dsp ?? {}) },
    vision: { ...base.vision, ...(parcial.vision ?? {}) },
  };
  return EsquemaConfig.parse(candidato);
}

export async function obtenerConfig(): Promise<ConfigApp> {
  if (g.__bergerConfig) return g.__bergerConfig;
  let cfg = CONFIG_POR_DEFECTO;
  try {
    await asegurarEsquema();
    const fila = await prisma.configuracion.findUnique({ where: { clave: CLAVE } });
    if (fila) {
      const crudo = JSON.parse(fila.valor) as Record<string, unknown>;
      cfg = fusionar(CONFIG_POR_DEFECTO, {
        dsp: crudo.dsp as ConfigAppParcial["dsp"],
        vision: crudo.vision as ConfigAppParcial["vision"],
      });
    }
  } catch {
    /* sin BD o JSON inválido: se usan los valores por defecto */
  }
  g.__bergerConfig = cfg;
  return cfg;
}

export async function actualizarConfig(parcial: ConfigAppParcial): Promise<ConfigApp> {
  const actual = await obtenerConfig();
  const nueva = fusionar(actual, parcial);
  g.__bergerConfig = nueva;
  const valor = JSON.stringify(nueva);
  try {
    await asegurarEsquema();
    await prisma.configuracion.upsert({
      where: { clave: CLAVE },
      create: { clave: CLAVE, valor },
      update: { valor },
    });
  } catch {
    /* la configuración también vive en memoria si la BD no está disponible */
  }
  return nueva;
}

/** Resuelve la conexión al LLM exclusivamente desde process.env (.env del servidor). */
export function resolverIa(): {
  baseUrl: string;
  modelo: string;
  apiKey: string;
  proveedor: string;
  origen: "entorno" | "ninguna";
} {
  const baseUrl = (
    process.env.LLM_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const modelo = process.env.LLM_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini";
  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || process.env.AI_API_KEY || "";

  let proveedor = "OpenAI-compatible";
  try {
    const host = new URL(baseUrl).hostname;
    if (host.includes("openai.com")) proveedor = "OpenAI";
    else if (host.includes("openrouter.ai")) proveedor = "OpenRouter";
    else if (host.includes("groq.com")) proveedor = "Groq";
    else if (esServidorLocal(baseUrl)) proveedor = "Servidor local";
    else proveedor = host;
  } catch {
    proveedor = "OpenAI-compatible";
  }

  const tieneConexion = apiKey.length > 0 || Boolean(process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL);
  return {
    baseUrl,
    modelo,
    apiKey,
    proveedor,
    origen: tieneConexion && (apiKey.length > 0 || esServidorLocal(baseUrl)) ? "entorno" : "ninguna",
  };
}

export function aPublica(cfg: ConfigApp): ConfigPublica {
  const ia = resolverIa();
  const conectada = ia.origen === "entorno";
  return {
    dsp: cfg.dsp,
    vision: cfg.vision,
    ia: {
      modelo: ia.modelo,
      proveedor: ia.proveedor,
      apiKeyConfigurada: conectada,
      modoLocal: !conectada,
    },
  };
}
