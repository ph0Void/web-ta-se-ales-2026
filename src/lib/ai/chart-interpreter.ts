/**
 * Resumen estructurado de cualquier gráfica científica y motor conversacional/analítico
 * de respaldo cuando no hay credenciales LLM en .env (o para enriquecer el prompt del LLM).
 */
import { interpretarLocal } from "./local-interpreter";
import type { ContextoIa } from "@/types/api";

export interface SerieResumenIa {
  nombre: string;
  tipo: string;
  puntos: number;
  xMin?: number | null;
  xMax?: number | null;
  yMin?: number | null;
  yMax?: number | null;
  media?: number | null;
  rms?: number | null;
  picoX?: number | null;
  picoY?: number | null;
  detalle?: string;
}

export interface GraficaSnapshot {
  id: string;
  titulo: string;
  subtitulo?: string;
  ejeX?: string;
  ejeY?: string;
  escalaLog?: boolean;
  tieneBandas?: boolean;
  series: SerieResumenIa[];
  notas?: string;
  contextoEeg?: ContextoIa;
}

export interface TurnoChatIa {
  rol: "user" | "assistant";
  contenido: string;
}

const f = (n: number | null | undefined, d = 2): string =>
  n === null || n === undefined || !Number.isFinite(n) ? "—" : n.toFixed(d);

export const SYSTEM_CHAT_PROMPT = `Eres el Asistente Científico de **Berger Lab — Estación EEG Multimodal**, experto en neurofisiología clínica, procesamiento digital de señales (DSP) y docencia universitaria de Electroencefalografía (EEG).
Reglas:
1. Responde SIEMPRE en español claro, riguroso y didáctico (ideal para defender ante un docente universitario).
2. Usa EXCLUSIVAMENTE los valores numéricos reales de la gráfica o experimento activo; no inventes cifras.
3. Si el usuario pide interpretar una gráfica, estructura tu respuesta con subtítulos claros en Markdown:
   - **Qué muestra esta gráfica**
   - **Lectura cuantitativa de los datos**
   - **Interpretación neurofisiológica / técnica**
   - **Cómo explicarlo en la sustentación**
4. Si el usuario hace una pregunta puntual de seguimiento, respóndela de forma directa, concisa y conectada con la gráfica activa si aplica.
5. Mantén las respuestas ágiles (150–260 palabras) salvo que pidan mayor detalle.`;

export function resumirSnapshotTexto(g: GraficaSnapshot): string {
  const lineas: string[] = [
    `Gráfica activa: ${g.titulo}`,
    g.subtitulo ? `Contexto: ${g.subtitulo}` : "",
    g.ejeX || g.ejeY ? `Ejes: X = "${g.ejeX || "—"}" · Y = "${g.ejeY || "—"}"${g.escalaLog ? " (escala logarítmica)" : ""}` : "",
    g.tieneBandas ? `Bandas EEG sombreadas: δ (0.5–4 Hz), θ (4–8 Hz), α (8–12 Hz), β (12–30 Hz), γ (30–45 Hz)` : "",
  ];
  for (const s of g.series) {
    const partes = [
      `- Serie "${s.nombre}" (${s.tipo}, n=${s.puntos})`,
      s.xMin !== null && s.xMin !== undefined && s.xMax !== null && s.xMax !== undefined ? `rango X [${f(s.xMin)}, ${f(s.xMax)}]` : "",
      s.yMin !== null && s.yMin !== undefined && s.yMax !== null && s.yMax !== undefined ? `rango Y [${f(s.yMin)}, ${f(s.yMax)}]` : "",
      s.rms !== null && s.rms !== undefined ? `RMS=${f(s.rms)}` : "",
      s.picoY !== null && s.picoY !== undefined
        ? `máximo=${f(s.picoY)}${s.picoX !== null && s.picoX !== undefined ? ` en X=${f(s.picoX)}` : ""}`
        : "",
      s.detalle ?? "",
    ].filter(Boolean);
    lineas.push(partes.join(" · "));
  }
  if (g.notas) lineas.push(`Notas adicionales: ${g.notas}`);
  return lineas.filter(Boolean).join("\n");
}

function bandaPorHz(hz: number): string {
  if (hz < 0.5) return "sub-delta / deriva lenta (< 0.5 Hz)";
  if (hz < 4) return "Delta δ (0.5–4 Hz, sueño profundo o artefacto lento)";
  if (hz < 8) return "Theta θ (4–8 Hz, somnolencia / memoria)";
  if (hz <= 12.5) return "Alfa α (8–12 Hz, ritmo de Berger occipital en vigilia relajada con ojos cerrados)";
  if (hz < 30) return "Beta β (12–30 Hz, vigilia activa / atención / bloqueo alfa)";
  return "Gamma γ (> 30 Hz, integración cortical o posible contaminación EMG)";
}

/** Respuesta analítica local inteligente para cualquier gráfica o pregunta de seguimiento. */
export function responderChatLocal(mensajes: TurnoChatIa[], grafica?: GraficaSnapshot | null): string {
  const ultima = [...mensajes].reverse().find((m) => m.rol === "user")?.contenido?.trim() ?? "";
  const q = ultima.toLowerCase();

  // Si tiene ContextoIa completo y es petición de interpretación inicial
  if (grafica?.contextoEeg && (/interpreta|analiza|explica esta gr[aá]fica|resumen/i.test(q) || mensajes.length <= 1)) {
    return interpretarLocal(grafica.contextoEeg);
  }

  // Preguntas frecuentes específicas del usuario en el chat
  if (q && mensajes.length > 1 && !/interpreta la gr[aá]fica/i.test(q)) {
    if (/artefacto|parpadeo|eog|emg|ruido|60\s*hz|50\s*hz|notch/i.test(q)) {
      return [
        "## Revisión de artefactos en la señal",
        "- **Red eléctrica (50/60 Hz):** aparece como un pico estrecho en el espectro; se suprime con el **filtro Notch IIR ($Q=30$)** más alto CMRR en el amplificador diferencial.",
        "- **Parpadeos (EOG, 0.5–4 Hz):** generan deflexiones frontales de gran amplitud en **Fp1/Fp2**; como caen dentro de la banda pasante, se separan y restan mediante **FastICA** sin alterar el ritmo alfa occipital.",
        "- **Actividad muscular (EMG, > 25–30 Hz):** eleva el piso de alta frecuencia (banda $\\gamma$); se atenúa relajando mandíbula/cuello y con pasabajos Butterworth a 40 Hz.",
        grafica ? `\n_Conectado a: **${grafica.titulo}**._` : "",
      ]
        .filter(Boolean)
        .join("\n");
    }
    if (/sustentaci[oó]n|docente|explicar|clase|exponer/i.test(q)) {
      const ref = grafica ? `En **${grafica.titulo}**` : "En esta vista";
      const s0 = grafica?.series[0];
      const dato =
        s0 && s0.picoY !== null && s0.picoY !== undefined
          ? ` destaca la serie **${s0.nombre}** con pico de **${f(s0.picoY)}**${s0.picoX !== null && s0.picoX !== undefined ? ` en **${f(s0.picoX)}**` : ""}.`
          : " se contrasta el comportamiento temporal y espectral de la señal.";
      return [
        "## Guion breve para sustentar ante el docente",
        `1. **Qué estamos viendo:** ${ref}${dato}`,
        "2. **Fundamento biofísico:** recuerda que el EEG superficial ($10\\text{–}100\\,\\mu\\text{V}$) refleja la sumación de **PPSE/PPSI** en neuronas piramidales alineadas, filtrados espacialmente por el cráneo ($\\sigma \\approx 1/80$).",
        "3. **Vínculo con Berger (1929):** al cerrar los ojos cesa la entrada visual y el bucle tálamo-cortical sincroniza la corteza occipital (O1, Oz, O2) en **8–12 Hz ($\\alpha$)**; al abrirlos ocurre desincronización (**bloqueo alfa**) y predomina **$\\beta$**.",
      ].join("\n");
    }
    if (/nyquist|aliasing|muestreo/i.test(q)) {
      return [
        "## Teorema de Nyquist y prevención de aliasing",
        "- Para reconstruir sin ambigüedad una señal con frecuencia máxima $f_{\\max}$, la frecuencia de muestreo debe cumplir **$f_s > 2\\cdot f_{\\max}$** (frecuencia de Nyquist $f_N = f_s / 2$).",
        "- Si $f_s \\le 2 f_0$, la componente se pliega a una frecuencia aparente $f_{\\text{alias}} = |f_0 - k\\cdot f_s|$ imposible de separar digitalmente; por eso el **filtro antialiasing analógico** va siempre *antes* del ADC.",
      ].join("\n");
    }
    if (/cmrr|diferencial|modo com[uú]n/i.test(q)) {
      return [
        "## Amplificación diferencial y CMRR",
        "- El amplificador de instrumentación amplifica la diferencia **$V^+ - V^-$** (EEG cortical distinto entre electrodos) y rechaza el voltaje común **$V_{\\text{cm}}$** (red de 50/60 Hz acoplada a todo el cuerpo).",
        "- Con **$\\text{CMRR} = 100\\text{ dB}$**, la ganancia de modo común se atenúa por **$10^{-100/20} = 10^{-5}$**: $10\\,000\\,\\mu\\text{V}$ de interferencia quedan reducidos a solo $0.1\\,\\mu\\text{V}$.",
      ].join("\n");
    }
    if (/alfa|berger|beta|delta|theta|gamma|banda/i.test(q)) {
      return [
        "## Lectura de bandas cerebrales y Efecto Berger",
        "- **$\\delta$ (0.5–4 Hz):** sueño N3 profundo · **$\\theta$ (4–8 Hz):** somnolencia y memoria hipocampal.",
        "- **$\\alpha$ (8–12 Hz):** ritmo posterior dominante en reposo con **ojos cerrados** (O1, Oz, O2). Se atenúa drásticamente al abrir los ojos (*reactividad o bloqueo de Berger*).",
        "- **$\\beta$ (12–30 Hz):** procesamiento cognitivo activo y alerta con ojos abiertos · **$\\gamma$ (> 30 Hz):** integración multimodal.",
      ].join("\n");
    }
  }

  // Interpretación automática detallada a partir del snapshot de la gráfica
  if (grafica) {
    const id = (grafica.id + " " + grafica.titulo + " " + (grafica.ejeX ?? "") + " " + (grafica.ejeY ?? "")).toLowerCase();
    const resumenSeries = grafica.series
      .slice(0, 5)
      .map((s) => {
        if (s.tipo === "heatmap") {
          return `- **${s.nombre}:** rango de valores **[${f(s.yMin, 1)}, ${f(s.yMax, 1)}]**${s.detalle ? ` (${s.detalle})` : ""}.`;
        }
        const partes = [
          `- **${s.nombre}:**`,
          s.yMin !== null && s.yMin !== undefined && s.yMax !== null && s.yMax !== undefined ? `rango **[${f(s.yMin)}, ${f(s.yMax)}]**` : "",
          s.rms !== null && s.rms !== undefined ? `RMS **${f(s.rms)}**` : "",
          s.picoY !== null && s.picoY !== undefined
            ? `pico máximo **${f(s.picoY)}**${s.picoX !== null && s.picoX !== undefined ? ` en **${f(s.picoX)}**` : ""}`
            : "",
          s.detalle ?? "",
        ].filter(Boolean);
        return partes.join(" · ");
      })
      .join("\n");

    let interpretacion =
      "Las curvas muestran el comportamiento cuantitativo de la señal bajo los parámetros actuales; compare la amplitud pico y el valor RMS entre trazas para evaluar el efecto del estado o del procesamiento.";
    let sustentacion =
      "Señala primero las unidades de ambos ejes, luego compara los valores pico entre condiciones y conéctalo con el fenómeno fisiológico o la etapa DSP correspondiente.";

    if (/topomap|mapa|craneal|topo/.test(id)) {
      const s = grafica.series[0];
      interpretacion = `Este **mapa topográfico 2D (interpolación espacial IDW)** proyecta la potencia en banda **alfa (8–12 Hz)** sobre los electrodos del cuero cabelludo (nariz arriba, región occipital abajo en O1–Oz–O2). El rango espacial va de **${f(s?.yMin)} a ${f(s?.yMax)} µV²**: tonos cálidos intensos en el polo posterior confirman **sincronización alfa occipital (Efecto Berger)** al cerrar los ojos.`;
      sustentacion =
        "Muestra que la nariz apunta hacia arriba y que los electrodos posteriores (O1, Oz, O2, abajo) concentran la potencia alfa porque recubren la corteza visual primaria (V1).";
    } else if (/espectrograma|stft|tiempo-frecuencia/.test(id)) {
      interpretacion =
        "El **espectrograma STFT** representa cómo evoluciona la densidad espectral (en **dB**) a lo largo del tiempo. Una franja horizontal brillante entre **8 y 12 Hz** indica ritmo alfa sostenido; recuerda el principio de incertidumbre de Gabor ($\\Delta f \\cdot \\Delta t = 1$): ventanas NFFT largas afinan la frecuencia pero suavizan los cambios bruscos en el tiempo.";
      sustentacion =
        "Explica cómo la STFT supera la limitación estacionaria de la FFT/Welch permitiendo ubicar el instante exacto en que aparece o se bloquea el ritmo alfa.";
    } else if (/psd|espectro|fft|frecuencia\s*\(hz\)/.test(id)) {
      const s0 = grafica.series[0];
      const banda = s0?.picoX !== null && s0?.picoX !== undefined ? bandaPorHz(s0.picoX) : "banda dominante del registro";
      let comp = "";
      if (grafica.series.length >= 2 && grafica.series[0].picoY && grafica.series[1].picoY) {
        const a = grafica.series[0];
        const b = grafica.series[1];
        comp = ` Entre **${a.nombre}** (máx. ${f(a.picoY)}) y **${b.nombre}** (máx. ${f(b.picoY)}) se aprecia claramente el contraste espectral entre condiciones.`;
      }
      interpretacion = `El espectro cuantifica cómo se reparte la energía por frecuencia sobre el fondo aperiódico $1/f$. El pico principal cae en **${banda}**.${comp}`;
      sustentacion =
        "Destaca las bandas sombreadas ($\\delta, \\theta, \\alpha, \\beta, \\gamma$), ubica el pico alrededor de 10 Hz en ojos cerrados y explica que Welch promedia segmentos solapados con ventana Hann para reducir la varianza.";
    } else if (/cmrr|diferencial/.test(id)) {
      interpretacion =
        "En la entrada unipolar la interferencia de red de modo común domina por completo sobre el microvoltaje cortical, mientras que a la salida del **amplificador diferencial ($V^+ - V^-$)** el modo común cae en proporción $10^{-\\text{CMRR}/20}$ y se recupera la onda de EEG limpia.";
      sustentacion =
        "Mueve el deslizador de CMRR de 60 dB a 100 dB en vivo para mostrar por qué la instrumentación biomédica exige CMRR $\\ge 100$ dB.";
    } else if (/aliasing|muestreo|nyquist/.test(id)) {
      interpretacion =
        "La gráfica superpone la sinusoide continua de **30 Hz**, los escalones de retención ZOH del ADC y las muestras discretas. Cuando $f_s / 2 \\le 30\\text{ Hz}$ se viola el criterio de Nyquist y emerge una onda *alias* de menor frecuencia aparente.";
      sustentacion =
        "Baja $f_s$ a 40 Hz para demostrar que una señal real de 30 Hz se disfraza como un ritmo alfa falso de 10 Hz si no hay filtro antialiasing analógico previo.";
    } else if (/artefacto|cruda|filtrada/.test(id)) {
      interpretacion =
        "Se contrasta la señal contaminada (deriva DC, red de 50/60 Hz, parpadeos EOG o EMG) frente a la salida tras filtrado **Notch + Butterworth de fase cero (`filtfilt`)**. Observa cómo se elimina la deriva y el zumbido de red sin desplazar en el tiempo los picos fisiológicos.";
      sustentacion =
        "Remarca por qué usamos `filtfilt` (doble pasada adelante-atrás): cancela la distorsión de fase y conserva intacta la morfología temporal del EEG.";
    } else if (/tiempo|onda|senal|amplitud|occipital/.test(id)) {
      interpretacion =
        "Trazado en el **dominio del tiempo ($\\mu\\text{V}$ vs. s)**. Amplitudes superficiales de decenas de microvoltios con oscilaciones rítmicas regulares (~10 ciclos por segundo) son características de sincronía alfa; trazados más rápidos y de menor amplitud reflejan desincronización beta con ojos abiertos.";
      sustentacion =
        "Usa el Box Zoom sobre 1 segundo de señal para contar ~10 ciclos completos y demostrar visualmente que corresponde a un ritmo alfa de ~10 Hz.";
    }

    return [
      `## Qué muestra «${grafica.titulo}»`,
      grafica.subtitulo
        ? `${grafica.subtitulo}. Ejes: **${grafica.ejeX || "X"}** vs. **${grafica.ejeY || "Y"}**.`
        : `Representación cuantitativa con ejes **${grafica.ejeX || "abscisas"}** y **${grafica.ejeY || "ordenadas"}**.`,
      "",
      "## Lectura cuantitativa de los datos",
      resumenSeries || "- Gráfica lista para inspección interactiva.",
      "",
      "## Interpretación neurofisiológica y técnica",
      interpretacion,
      "",
      "## Cómo explicarlo en la sustentación",
      sustentacion,
    ].join("\n");
  }

  return [
    "## Asistente IA · Berger Lab",
    "Haz clic en el botón **✨ Interpretar** de cualquier gráfica (en Inicio, Datos, Demo en vivo o Historial) para analizar sus valores exactos, o escríbeme cualquier duda sobre fisiología del EEG, Efecto Berger, filtrado digital, FastICA o espectrogramas.",
  ].join("\n");
}
