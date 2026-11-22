/**
 * Cliente fetch estándar para APIs compatibles con OpenAI: POST {baseUrl}/chat/completions
 * (OpenAI, OpenRouter, Groq, Ollama, LM Studio).
 */
export interface MensajeChat {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ConexionIa {
  baseUrl: string;
  modelo: string;
  apiKey: string;
}

export function esServidorLocal(baseUrl: string): boolean {
  try {
    const h = new URL(baseUrl).hostname;
    return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "host.docker.internal";
  } catch {
    return false;
  }
}

export async function llamarChat(ia: ConexionIa, mensajes: MensajeChat[], opciones: { maxTokens?: number; timeoutMs?: number } = {}): Promise<string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (ia.apiKey) headers.Authorization = `Bearer ${ia.apiKey}`;
  const res = await fetch(`${ia.baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({ model: ia.modelo, messages: mensajes, temperature: 0.3, max_tokens: opciones.maxTokens ?? 900, stream: false }),
    signal: AbortSignal.timeout(opciones.timeoutMs ?? 45_000),
  });
  if (!res.ok) {
    const cuerpo = (await res.text()).slice(0, 240);
    throw new Error(`La API respondió HTTP ${res.status}: ${cuerpo}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const texto = json.choices?.[0]?.message?.content;
  if (!texto) throw new Error("La API no devolvió contenido");
  return texto.trim();
}
