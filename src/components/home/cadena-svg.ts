// Copia en línea de public/svg/cadena-adquisicion-eeg.svg, sin la cabecera
// con título ni la barra inferior de evolución (redundantes en la tarjeta),
// con viewBox recortado (0 68 1200 430) y las clases de su <style> limitadas
// a #cadena-eeg-svg (sin colisiones globales). Se renderiza inline para
// poder pausar sus animaciones y resaltar la etapa seleccionada.
export const CADENA_SVG = `<svg id="cadena-eeg-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 68 1200 430" role="img" aria-label="Diagrama animado de la Cadena de Adquisición de EEG en 6 etapas: Electrodo Ag/AgCl, Amplificador Diferencial, Filtrado Analógico, Conversión ADC, Aislamiento IEC 60601-1 y Software DSP">
          <style>
            #cadena-eeg-svg .f-sans {
              font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
            }
            #cadena-eeg-svg .f-mono {
              font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            }

            /* =====================================================
               CICLO MAESTRO DE 12s: RESALTADO SECUENCIAL (ETAPAS 1→6)
               Cada etapa brilla suavemente durante ~2 segundos
               ===================================================== */
            #cadena-eeg-svg .ring-1 { animation: ringSeq1 12s ease-in-out infinite; }
            #cadena-eeg-svg .ring-2 { animation: ringSeq2 12s ease-in-out infinite; }
            #cadena-eeg-svg .ring-3 { animation: ringSeq3 12s ease-in-out infinite; }
            #cadena-eeg-svg .ring-4 { animation: ringSeq4 12s ease-in-out infinite; }
            #cadena-eeg-svg .ring-5 { animation: ringSeq5 12s ease-in-out infinite; }
            #cadena-eeg-svg .ring-6 { animation: ringSeq6 12s ease-in-out infinite; }

            @keyframes ringSeq1 { 0%, 15% { opacity: 1; } 20%, 96% { opacity: 0; } 100% { opacity: 1; } }
            @keyframes ringSeq2 { 0%, 14% { opacity: 0; } 18%, 32% { opacity: 1; } 37%, 100% { opacity: 0; } }
            @keyframes ringSeq3 { 0%, 31% { opacity: 0; } 35%, 49% { opacity: 1; } 54%, 100% { opacity: 0; } }
            @keyframes ringSeq4 { 0%, 48% { opacity: 0; } 52%, 66% { opacity: 1; } 71%, 100% { opacity: 0; } }
            @keyframes ringSeq5 { 0%, 65% { opacity: 0; } 69%, 82% { opacity: 1; } 87%, 100% { opacity: 0; } }
            @keyframes ringSeq6 { 0%, 81% { opacity: 0; } 85%, 97% { opacity: 1; } 100% { opacity: 0; } }

            /* Progreso secuencial en la barra inferior (5 hitos) */
            #cadena-eeg-svg .step-dot-1 { animation: dotSeq1 12s ease-in-out infinite; }
            #cadena-eeg-svg .step-dot-2 { animation: dotSeq2 12s ease-in-out infinite; }
            #cadena-eeg-svg .step-dot-3 { animation: dotSeq3 12s ease-in-out infinite; }
            #cadena-eeg-svg .step-dot-4 { animation: dotSeq4 12s ease-in-out infinite; }
            #cadena-eeg-svg .step-dot-5 { animation: dotSeq5 12s ease-in-out infinite; }

            @keyframes dotSeq1 { 0%, 17% { opacity: 1; transform: scale(1.25); } 22%, 96% { opacity: 0.35; transform: scale(1); } 100% { opacity: 1; transform: scale(1.25); } }
            @keyframes dotSeq2 { 0%, 15% { opacity: 0.35; transform: scale(1); } 20%, 34% { opacity: 1; transform: scale(1.25); } 39%, 100% { opacity: 0.35; transform: scale(1); } }
            @keyframes dotSeq3 { 0%, 32% { opacity: 0.35; transform: scale(1); } 37%, 51% { opacity: 1; transform: scale(1.25); } 56%, 100% { opacity: 0.35; transform: scale(1); } }
            @keyframes dotSeq4 { 0%, 50% { opacity: 0.35; transform: scale(1); } 55%, 82% { opacity: 1; transform: scale(1.25); } 87%, 100% { opacity: 0.35; transform: scale(1); } }
            @keyframes dotSeq5 { 0%, 80% { opacity: 0.35; transform: scale(1); } 85%, 97% { opacity: 1; transform: scale(1.25); } 100% { opacity: 0.35; transform: scale(1); } }

            /* =====================================================
               CONECTORES Y FLUJOS CONTINUOS
               ===================================================== */
            #cadena-eeg-svg .flow-dash {
              stroke-dasharray: 6 6;
              animation: dashMove 1.1s linear infinite;
            }
            @keyframes dashMove {
              0% { stroke-dashoffset: 24; }
              100% { stroke-dashoffset: 0; }
            }

            #cadena-eeg-svg .s-connector-pulse {
              stroke-dasharray: 44 1020;
              animation: sPulseTravel 4s linear infinite;
            }
            @keyframes sPulseTravel {
              0% { stroke-dashoffset: 1064; }
              100% { stroke-dashoffset: 0; }
            }

            /* =====================================================
               ETAPA 1: ELECTRODO + GEL (ONDAS SUBIENDO DE LA PIEL)
               ===================================================== */
            #cadena-eeg-svg .skin-wave-1 { animation: skinRise 2.4s ease-out infinite; }
            #cadena-eeg-svg .skin-wave-2 { animation: skinRise 2.4s ease-out 0.8s infinite; }
            #cadena-eeg-svg .skin-wave-3 { animation: skinRise 2.4s ease-out 1.6s infinite; }

            @keyframes skinRise {
              0% { transform: translateY(10px); opacity: 0; }
              30% { opacity: 0.95; }
              100% { transform: translateY(-20px); opacity: 0; }
            }

            #cadena-eeg-svg .gel-glow {
              animation: gelPulse 2.4s ease-in-out infinite;
            }
            @keyframes gelPulse {
              0%, 100% { opacity: 0.45; }
              50% { opacity: 0.85; }
            }

            /* =====================================================
               ETAPA 2: AMPLIFICADOR DIFERENCIAL (CANCELACIÓN 60 Hz)
               ===================================================== */
            #cadena-eeg-svg .noise-cancel-x {
              transform-origin: 572px 150px;
              animation: cancelPulse 2s ease-in-out infinite;
            }
            @keyframes cancelPulse {
              0%, 100% { opacity: 0.45; transform: scale(0.92); }
              50% { opacity: 1; transform: scale(1.1); }
            }

            #cadena-eeg-svg .amp-wave-in {
              stroke-dasharray: 4 3;
              animation: dashMove 1s linear infinite;
            }
            #cadena-eeg-svg .amp-wave-out {
              stroke-dasharray: 120;
              animation: waveFlowOut 2.2s linear infinite;
            }
            @keyframes waveFlowOut {
              0% { stroke-dashoffset: 120; }
              100% { stroke-dashoffset: 0; }
            }

            /* =====================================================
               ETAPA 3: FILTRADO ANALÓGICO (PASABANDA LIMPIO)
               ===================================================== */
            #cadena-eeg-svg .filter-signal-scroll {
              animation: scrollFilterWave 1.6s linear infinite;
            }
            @keyframes scrollFilterWave {
              0% { transform: translateX(0px); }
              100% { transform: translateX(-48px); }
            }

            /* =====================================================
               ETAPA 4: CONVERSIÓN ADC (MUESTREO SECUENCIAL + BITS)
               ===================================================== */
            #cadena-eeg-svg .adc-s1 { animation: adcSample 3s ease-in-out 0.0s infinite; }
            #cadena-eeg-svg .adc-s2 { animation: adcSample 3s ease-in-out 0.35s infinite; }
            #cadena-eeg-svg .adc-s3 { animation: adcSample 3s ease-in-out 0.70s infinite; }
            #cadena-eeg-svg .adc-s4 { animation: adcSample 3s ease-in-out 1.05s infinite; }
            #cadena-eeg-svg .adc-s5 { animation: adcSample 3s ease-in-out 1.40s infinite; }
            #cadena-eeg-svg .adc-s6 { animation: adcSample 3s ease-in-out 1.75s infinite; }

            @keyframes adcSample {
              0%, 100% { opacity: 0.25; }
              18%, 35% { opacity: 1; }
              55% { opacity: 0.35; }
            }

            #cadena-eeg-svg .bits-stream {
              animation: bitsSlide 2.6s linear infinite;
            }
            @keyframes bitsSlide {
              0% { transform: translateX(-14px); opacity: 0; }
              20%, 80% { opacity: 1; }
              100% { transform: translateX(18px); opacity: 0; }
            }

            /* =====================================================
               ETAPA 5: AISLAMIENTO ÓPTICO (IEC 60601-1)
               ===================================================== */
            #cadena-eeg-svg .opt-ray-1 { animation: optPulse 1.8s ease-in-out 0s infinite; }
            #cadena-eeg-svg .opt-ray-2 { animation: optPulse 1.8s ease-in-out 0.3s infinite; }
            #cadena-eeg-svg .opt-ray-3 { animation: optPulse 1.8s ease-in-out 0.6s infinite; }

            @keyframes optPulse {
              0% { transform: translateX(-12px); opacity: 0; }
              40% { opacity: 1; }
              100% { transform: translateX(16px); opacity: 0; }
            }

            #cadena-eeg-svg .shield-glow {
              animation: shieldBreath 2.8s ease-in-out infinite;
            }
            @keyframes shieldBreath {
              0%, 100% { opacity: 0.25; }
              50% { opacity: 0.65; }
            }

            /* =====================================================
               ETAPA 6: SOFTWARE DSP (FASTICA + PSD ALFA)
               ===================================================== */
            #cadena-eeg-svg .eog-blink-spike {
              transform-origin: 966px 388px;
              animation: removeBlink 4s ease-in-out infinite;
            }
            @keyframes removeBlink {
              0%, 28% { transform: scaleY(1); opacity: 0.95; }
              48%, 78% { transform: scaleY(0.08); opacity: 0.15; }
              100% { transform: scaleY(1); opacity: 0.95; }
            }

            #cadena-eeg-svg .eog-label-fade {
              animation: eogTextFade 4s ease-in-out infinite;
            }
            @keyframes eogTextFade {
              0%, 28% { opacity: 1; }
              48%, 78% { opacity: 0; }
              100% { opacity: 1; }
            }

            #cadena-eeg-svg .psd-alpha-bar {
              transform-origin: 1002px 440px;
              animation: alphaBarPulse 2.4s ease-in-out infinite;
            }
            @keyframes alphaBarPulse {
              0%, 100% { transform: scaleY(0.86); }
              50% { transform: scaleY(1); }
            }

            #cadena-eeg-svg .psd-other-bar {
              transform-origin: 1002px 440px;
              animation: otherBarPulse 2.8s ease-in-out infinite;
            }
            @keyframes otherBarPulse {
              0%, 100% { transform: scaleY(0.78); }
              50% { transform: scaleY(0.95); }
            }
          </style>

          <defs>
            <!-- Sombra sutil para tarjetas blancas -->
            <filter id="card-shadow" x="-4%" y="-6%" width="108%" height="118%">
              <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.08"/>
            </filter>

            <!-- Clip para la ventana del filtro en Etapa 3 -->
            <clipPath id="filter-clip">
              <rect x="916" y="138" width="172" height="68" rx="6"/>
            </clipPath>

            <!-- Clip para los bits salientes en Etapa 4 -->
            <clipPath id="bits-clip">
              <rect x="272" y="376" width="84" height="44"/>
            </clipPath>
          </defs>

          <!-- =================================================================
               ENCABEZADO SUPERIOR (y=12..62)
               ================================================================= -->

          <!-- =================================================================
               FILA 1: HARDWARE ANALÓGICO (y=78..260)
               ================================================================= -->

          <!-- FLECHA ANIMADA 1 → 2 -->
          <g id="arrow-1-2">
            <line x1="376" y1="169" x2="416" y2="169" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
            <line class="flow-dash" x1="376" y1="169" x2="416" y2="169" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="413,163 423,169 413,175" fill="#06b6d4"/>
          </g>

          <!-- FLECHA ANIMADA 2 → 3 -->
          <g id="arrow-2-3">
            <line x1="778" y1="169" x2="818" y2="169" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
            <line class="flow-dash" x1="778" y1="169" x2="818" y2="169" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="815,163 825,169 815,175" fill="#06b6d4"/>
          </g>

          <!-- .................................................................
               ETAPA 1: ELECTRODO Ag/AgCl + GEL (x=24, y=78, w=348, h=182)
               ................................................................. -->
          <g id="stage-1">
            <g filter="url(#card-shadow)">
              <rect x="24" y="78" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <!-- Borde brillante secuencial -->
            <rect class="ring-1" x="24" y="78" width="348" height="182" rx="16" fill="none" stroke="#06b6d4" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="38" y="92" width="28" height="22" rx="7" fill="#ecfeff" stroke="#a5f3fc" stroke-width="1"/>
            <text x="52" y="107" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#0891b2">01</text>
            <text x="74" y="107" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Electrodo Ag/AgCl + Gel</text>

            <!-- Etiqueta técnica -->
            <rect x="278" y="92" width="80" height="22" rx="11" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1"/>
            <text x="318" y="106.5" text-anchor="middle" class="f-mono" font-size="10" font-weight="700" fill="#0284c7">&lt; 5–10 kΩ</text>

            <!-- Gráfico animado Etapa 1 -->
            <rect x="38" y="124" width="320" height="102" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>

            <!-- Curva del cuero cabelludo -->
            <path d="M 54 212 Q 198 186 342 212 L 342 224 L 54 224 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4" stroke-opacity="0.65"/>
            <text x="76" y="218" class="f-sans" font-size="9.5" font-weight="600" fill="#b45309">Piel / Cuero cabelludo</text>

            <!-- Ondas diminutas pulsantes subiendo desde la piel -->
            <path class="skin-wave-1" d="M 176 202 Q 198 192 220 202" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round"/>
            <path class="skin-wave-2" d="M 180 202 Q 198 194 216 202" fill="none" stroke="#06b6d4" stroke-width="1.8" stroke-linecap="round"/>
            <path class="skin-wave-3" d="M 184 202 Q 198 196 212 202" fill="none" stroke="#0891b2" stroke-width="1.6" stroke-linecap="round"/>

            <!-- Gota azul translúcida de gel conductor -->
            <ellipse class="gel-glow" cx="198" cy="186" rx="28" ry="12" fill="#38bdf8" fill-opacity="0.38"/>
            <path d="M 174 191 Q 198 176 222 191 Q 198 198 174 191 Z" fill="#06b6d4" fill-opacity="0.45" stroke="#0891b2" stroke-width="1"/>
            <text x="234" y="190" class="f-sans" font-size="9.5" font-weight="600" fill="#0284c7">Gel conductor</text>

            <!-- Disco metálico Ag/AgCl -->
            <path d="M 178 178 L 184 162 L 212 162 L 218 178 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>
            <rect x="193" y="153" width="10" height="9" rx="2" fill="#475569"/>

            <!-- Cable saliente con pulso -->
            <path d="M 198 153 C 198 136, 250 136, 336 136" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/>
            <path class="flow-dash" d="M 198 153 C 198 136, 250 136, 336 136" fill="none" stroke="#06b6d4" stroke-width="2.2" stroke-linecap="round"/>
            <text x="278" y="149" class="f-mono" font-size="9.5" font-weight="700" fill="#0891b2">10–100 µV</text>

            <!-- Texto inferior corto -->
            <text x="198" y="246" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Capta 10–100 µV · El gel reduce resistencia
            </text>
          </g>

          <!-- .................................................................
               ETAPA 2: AMPLIFICADOR DIFERENCIAL (x=426, y=78, w=348, h=182)
               ................................................................. -->
          <g id="stage-2">
            <g filter="url(#card-shadow)">
              <rect x="426" y="78" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <rect class="ring-2" x="426" y="78" width="348" height="182" rx="16" fill="none" stroke="#f59e0b" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="440" y="92" width="28" height="22" rx="7" fill="#fffbeb" stroke="#fde68a" stroke-width="1"/>
            <text x="454" y="107" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#d97706">02</text>
            <text x="476" y="107" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Amplificador Diferencial</text>

            <!-- Etiqueta técnica -->
            <rect x="668" y="92" width="92" height="22" rx="11" fill="#fffbeb" stroke="#fde68a" stroke-width="1"/>
            <text x="714" y="106.5" text-anchor="middle" class="f-mono" font-size="9.8" font-weight="700" fill="#b45309">CMRR &gt; 100 dB</text>

            <!-- Gráfico animado Etapa 2 -->
            <rect x="440" y="124" width="320" height="102" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>

            <!-- Entrada izquierda: Ruido rojo 60 Hz -->
            <path class="amp-wave-in" d="M 450 150 Q 460 137 470 150 T 490 150 T 510 150 T 530 150 T 550 150" fill="none" stroke="#ef4444" stroke-width="2"/>
            <text x="452" y="137" class="f-mono" font-size="9" font-weight="700" fill="#ef4444">Ruido 60 Hz</text>

            <!-- Entrada izquierda: Señal EEG diminuta cian -->
            <path class="amp-wave-in" d="M 450 192 Q 462 187 474 192 T 498 192 T 522 192 T 548 192" fill="none" stroke="#06b6d4" stroke-width="2"/>
            <text x="452" y="210" class="f-mono" font-size="9" font-weight="700" fill="#0891b2">EEG (µV)</text>

            <!-- Símbolo ✕ 60 Hz pulsante en la entrada -->
            <g class="noise-cancel-x">
              <circle cx="566" cy="150" r="11" fill="#fee2e2" stroke="#ef4444" stroke-width="1.4"/>
              <text x="566" y="153.5" text-anchor="middle" class="f-sans" font-size="11" font-weight="800" fill="#dc2626">✕</text>
            </g>

            <!-- Triángulo de Amplificador Diferencial (+ / −) -->
            <polygon points="578,144 578,208 634,176" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.2" stroke-linejoin="round"/>
            <text x="586" y="165" class="f-mono" font-size="12" font-weight="800" fill="#0891b2">+</text>
            <text x="586" y="196" class="f-mono" font-size="12" font-weight="800" fill="#ef4444">−</text>

            <!-- Salida derecha: Señal EEG amplificada grande y clara -->
            <path d="M 636 176 L 648 176" stroke="#06b6d4" stroke-width="2.2"/>
            <path class="amp-wave-out" d="M 648 176 Q 660 142 672 176 T 696 176 T 720 176 T 744 176" fill="none" stroke="#0891b2" stroke-width="3" stroke-linecap="round"/>
            <text x="696" y="213" text-anchor="middle" class="f-mono" font-size="9.5" font-weight="700" fill="#0891b2">EEG amplificada</text>

            <!-- Texto inferior corto -->
            <text x="600" y="246" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Agranda la señal y cancela ruido de 60 Hz
            </text>
          </g>

          <!-- .................................................................
               ETAPA 3: FILTRADO ANALÓGICO (x=828, y=78, w=348, h=182)
               ................................................................. -->
          <g id="stage-3">
            <g filter="url(#card-shadow)">
              <rect x="828" y="78" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <rect class="ring-3" x="828" y="78" width="348" height="182" rx="16" fill="none" stroke="#0284c7" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="842" y="92" width="28" height="22" rx="7" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1"/>
            <text x="856" y="107" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#0284c7">03</text>
            <text x="878" y="107" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Filtrado Analógico</text>

            <!-- Etiqueta técnica -->
            <rect x="1044" y="92" width="118" height="22" rx="11" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1"/>
            <text x="1103" y="106.5" text-anchor="middle" class="f-mono" font-size="9.3" font-weight="700" fill="#0284c7">0.1 Hz · Antialiasing</text>

            <!-- Gráfico animado Etapa 3 -->
            <rect x="842" y="124" width="320" height="102" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>

            <!-- Zona bloqueada izquierda (< 0.1 Hz deriva) -->
            <rect x="850" y="136" width="66" height="72" rx="6" fill="#fee2e2" fill-opacity="0.72"/>
            <text x="883" y="166" text-anchor="middle" class="f-mono" font-size="9" font-weight="700" fill="#dc2626">&lt; 0.1 Hz</text>
            <text x="883" y="179" text-anchor="middle" class="f-sans" font-size="8.5" font-weight="600" fill="#b91c1c">deriva</text>

            <!-- Banda pasante central (verde/cian transparente) -->
            <rect x="916" y="136" width="172" height="72" rx="6" fill="#ecfeff" stroke="#67e8f9" stroke-width="1.2"/>
            <text x="1002" y="150" text-anchor="middle" class="f-sans" font-size="9" font-weight="700" fill="#0e7490">Banda útil limpia</text>

            <!-- Onda analógica limpia fluyendo dentro de la banda pasante -->
            <g clip-path="url(#filter-clip)">
              <g class="filter-signal-scroll">
                <path d="M 904 178 Q 916 158 928 178 T 952 178 T 976 178 T 1000 178 T 1024 178 T 1048 178 T 1072 178 T 1096 178 T 1120 178 T 1144 178" fill="none" stroke="#0891b2" stroke-width="2.6" stroke-linecap="round"/>
              </g>
            </g>

            <!-- Zona bloqueada derecha (Alta freq. / Aliasing) -->
            <rect x="1088" y="136" width="66" height="72" rx="6" fill="#fee2e2" fill-opacity="0.72"/>
            <text x="1121" y="166" text-anchor="middle" class="f-sans" font-size="8.8" font-weight="700" fill="#dc2626">Alta freq.</text>
            <text x="1121" y="179" text-anchor="middle" class="f-sans" font-size="8.5" font-weight="600" fill="#b91c1c">Aliasing</text>

            <!-- Curva de respuesta pasabanda superpuesta -->
            <path d="M 854 206 L 908 206 Q 918 140 934 140 L 1070 140 Q 1086 140 1096 206 L 1150 206" fill="none" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>

            <!-- Texto inferior corto -->
            <text x="1002" y="246" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Quita deriva lenta y bloquea altas frecuencias
            </text>
          </g>

          <!-- =================================================================
               CONECTOR ANIMADO EN "S" ENTRE FILA 1 Y FILA 2 (y=260..306)
               ================================================================= -->
          <g id="s-connector">
            <!-- Base del camino -->
            <path d="M 1002 260 L 1002 271 Q 1002 283 990 283 L 210 283 Q 198 283 198 295 L 198 302" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
            <!-- Pulso luminoso viajando continuamente -->
            <path class="s-connector-pulse" d="M 1002 260 L 1002 271 Q 1002 283 990 283 L 210 283 Q 198 283 198 295 L 198 302" fill="none" stroke="#06b6d4" stroke-width="3.2" stroke-linecap="round"/>
            <!-- Punta de flecha entrando a Etapa 4 -->
            <polygon points="192,297 198,306 204,297" fill="#06b6d4"/>

            <!-- Etiqueta centrada sobre píldora limpia -->
            <rect x="466" y="271" width="268" height="24" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
            <text x="600" y="286.5" text-anchor="middle" class="f-sans" font-size="10.8" font-weight="700" fill="#0f172a">
              Señal analógica limpia → Digitalización
            </text>
          </g>

          <!-- =================================================================
               FILA 2: DIGITALIZACIÓN, SEGURIDAD Y SOFTWARE (y=306..488)
               ================================================================= -->

          <!-- FLECHA ANIMADA 4 → 5 -->
          <g id="arrow-4-5">
            <line x1="376" y1="397" x2="416" y2="397" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
            <line class="flow-dash" x1="376" y1="397" x2="416" y2="397" stroke="#6366f1" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="413,391 423,397 413,403" fill="#6366f1"/>
          </g>

          <!-- FLECHA ANIMADA 5 → 6 -->
          <g id="arrow-5-6">
            <line x1="778" y1="397" x2="818" y2="397" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
            <line class="flow-dash" x1="778" y1="397" x2="818" y2="397" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="815,391 825,397 815,403" fill="#10b981"/>
          </g>

          <!-- .................................................................
               ETAPA 4: CONVERSIÓN ADC (x=24, y=306, w=348, h=182)
               ................................................................. -->
          <g id="stage-4">
            <g filter="url(#card-shadow)">
              <rect x="24" y="306" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <rect class="ring-4" x="24" y="306" width="348" height="182" rx="16" fill="none" stroke="#6366f1" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="38" y="320" width="28" height="22" rx="7" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1"/>
            <text x="52" y="335" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#4f46e5">04</text>
            <text x="74" y="335" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Conversión ADC</text>

            <!-- Etiqueta técnica -->
            <rect x="236" y="320" width="122" height="22" rx="11" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1"/>
            <text x="297" y="334.5" text-anchor="middle" class="f-mono" font-size="9.5" font-weight="700" fill="#4f46e5">16–24 bits · 160 Hz</text>

            <!-- Gráfico animado Etapa 4 -->
            <rect x="38" y="352" width="320" height="102" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>

            <!-- Eje horizontal base -->
            <line x1="52" y1="406" x2="254" y2="406" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>

            <!-- Onda analógica tenue de referencia -->
            <path d="M 54 406 C 84 360, 114 360, 144 406 C 174 446, 204 446, 234 406 L 250 384" fill="none" stroke="#94a3b8" stroke-width="1.8" opacity="0.55"/>

            <!-- Muestras discretas ("fotos") encendiéndose secuencialmente -->
            <g class="adc-s1">
              <line x1="72" y1="406" x2="72" y2="381" stroke="#6366f1" stroke-width="2"/>
              <circle cx="72" cy="381" r="4" fill="#6366f1"/>
            </g>
            <g class="adc-s2">
              <line x1="100" y1="406" x2="100" y2="372" stroke="#6366f1" stroke-width="2"/>
              <circle cx="100" cy="372" r="4" fill="#6366f1"/>
            </g>
            <g class="adc-s3">
              <line x1="128" y1="406" x2="128" y2="387" stroke="#6366f1" stroke-width="2"/>
              <circle cx="128" cy="387" r="4" fill="#6366f1"/>
            </g>
            <g class="adc-s4">
              <line x1="164" y1="406" x2="164" y2="427" stroke="#6366f1" stroke-width="2"/>
              <circle cx="164" cy="427" r="4" fill="#6366f1"/>
            </g>
            <g class="adc-s5">
              <line x1="196" y1="406" x2="196" y2="435" stroke="#6366f1" stroke-width="2"/>
              <circle cx="196" cy="435" r="4" fill="#6366f1"/>
            </g>
            <g class="adc-s6">
              <line x1="228" y1="406" x2="228" y2="412" stroke="#6366f1" stroke-width="2"/>
              <circle cx="228" cy="412" r="4" fill="#6366f1"/>
            </g>

            <!-- Caja de salida digital con bits animados -->
            <rect x="266" y="372" width="84" height="58" rx="10" fill="#eef2ff" stroke="#a5b4fc" stroke-width="1.2"/>
            <text x="308" y="387" text-anchor="middle" class="f-sans" font-size="8.5" font-weight="700" fill="#4338ca">DATOS</text>
            <g clip-path="url(#bits-clip)">
              <text x="276" y="407" class="f-mono bits-stream" font-size="12" font-weight="700" fill="#4f46e5">101101</text>
            </g>
            <text x="308" y="422" text-anchor="middle" class="f-mono" font-size="8.5" font-weight="600" fill="#6366f1">PhysioNet</text>

            <!-- Texto inferior corto -->
            <text x="198" y="474" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Toma 'fotos' (160/s) y crea datos digitales
            </text>
          </g>

          <!-- .................................................................
               ETAPA 5: AISLAMIENTO Y ENLACE (x=426, y=306, w=348, h=182)
               ................................................................. -->
          <g id="stage-5">
            <g filter="url(#card-shadow)">
              <rect x="426" y="306" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <rect class="ring-5" x="426" y="306" width="348" height="182" rx="16" fill="none" stroke="#10b981" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="440" y="320" width="28" height="22" rx="7" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1"/>
            <text x="454" y="335" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#059669">05</text>
            <text x="476" y="335" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Aislamiento y Enlace</text>

            <!-- Etiqueta técnica -->
            <rect x="634" y="320" width="126" height="22" rx="11" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1"/>
            <text x="697" y="334.5" text-anchor="middle" class="f-mono" font-size="9.2" font-weight="700" fill="#059669">IEC 60601-1 · &lt; 10 µA</text>

            <!-- Gráfico animado Etapa 5 -->
            <rect x="440" y="352" width="320" height="102" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>

            <!-- Lado Paciente (izquierda) -->
            <rect x="454" y="372" width="84" height="62" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
            <circle cx="496" cy="393" r="9" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
            <path d="M 480 416 Q 496 404 512 416" fill="none" stroke="#0284c7" stroke-width="1.8" stroke-linecap="round"/>
            <text x="496" y="428" text-anchor="middle" class="f-sans" font-size="9.5" font-weight="700" fill="#334155">Paciente</text>

            <!-- Barrera vertical de seguridad galvánica (centro) -->
            <line x1="600" y1="358" x2="600" y2="448" stroke="#10b981" stroke-width="2.4" stroke-dasharray="5 4"/>
            <circle class="shield-glow" cx="600" cy="403" r="22" fill="#10b981" fill-opacity="0.24"/>
            <!-- Escudo verde esmeralda -->
            <path d="M 600 387 L 613 392 L 613 404 C 613 412, 606 417, 600 420 C 594 417, 587 412, 587 404 L 587 392 Z" fill="#10b981" stroke="#047857" stroke-width="1.4"/>
            <path d="M 595 403 L 599 407 L 606 399" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Haces de luz óptica (optocoplador) cruzando SIN contacto metálico -->
            <g stroke="#10b981" stroke-width="2" stroke-linecap="round">
              <line class="opt-ray-1" x1="550" y1="391" x2="646" y2="391" stroke-dasharray="8 8"/>
              <line class="opt-ray-2" x1="550" y1="403" x2="646" y2="403" stroke-dasharray="8 8"/>
              <line class="opt-ray-3" x1="550" y1="415" x2="646" y2="415" stroke-dasharray="8 8"/>
            </g>
            <text x="600" y="446" text-anchor="middle" class="f-sans" font-size="8.8" font-weight="700" fill="#059669">Enlace óptico (sin contacto)</text>

            <!-- Lado PC (derecha) -->
            <rect x="662" y="372" width="84" height="62" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
            <rect x="684" y="384" width="40" height="26" rx="4" fill="#eef2ff" stroke="#6366f1" stroke-width="1.6"/>
            <line x1="696" y1="414" x2="712" y2="414" stroke="#6366f1" stroke-width="2" stroke-linecap="round"/>
            <text x="704" y="428" text-anchor="middle" class="f-sans" font-size="9.5" font-weight="700" fill="#334155">PC / USB</text>

            <!-- Texto inferior corto -->
            <text x="600" y="474" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Barrera de seguridad · Fuga &lt; 10 µA
            </text>
          </g>

          <!-- .................................................................
               ETAPA 6: SOFTWARE DSP (x=828, y=306, w=348, h=182)
               ................................................................. -->
          <g id="stage-6">
            <g filter="url(#card-shadow)">
              <rect x="828" y="306" width="348" height="182" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.3"/>
            </g>
            <rect class="ring-6" x="828" y="306" width="348" height="182" rx="16" fill="none" stroke="#6366f1" stroke-width="2.8"/>

            <!-- Cabecera de tarjeta -->
            <rect x="842" y="320" width="28" height="22" rx="7" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1"/>
            <text x="856" y="335" text-anchor="middle" class="f-mono" font-size="11" font-weight="700" fill="#4f46e5">06</text>
            <text x="878" y="335" class="f-sans" font-size="13.5" font-weight="700" fill="#0f172a">Software DSP</text>

            <!-- Etiqueta técnica -->
            <rect x="1072" y="320" width="90" height="22" rx="11" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1"/>
            <text x="1117" y="334.5" text-anchor="middle" class="f-mono" font-size="9.5" font-weight="700" fill="#4f46e5">FastICA · PSD</text>

            <!-- Mini pantalla de computadora -->
            <rect x="842" y="352" width="320" height="102" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.4"/>

            <!-- Panel superior: Traza EEG + eliminación de parpadeo EOG (FastICA) -->
            <text x="854" y="366" class="f-mono" font-size="8.5" font-weight="600" fill="#94a3b8">FastICA · Limpieza EOG</text>
            <!-- Traza EEG limpia de fondo -->
            <path d="M 854 388 Q 868 380 882 388 T 910 388 T 938 388 T 966 388 T 994 388 T 1022 388 T 1050 388 T 1078 388 T 1106 388 T 1146 388" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round"/>
            <!-- Pico rojo de parpadeo que se aplana/desaparece -->
            <path class="eog-blink-spike" d="M 948 388 Q 966 352 984 388" fill="#ef4444" fill-opacity="0.22" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>
            <text x="990" y="370" class="f-mono eog-label-fade" font-size="8.5" font-weight="700" fill="#f87171">EOG</text>

            <!-- Separador interno de pantalla -->
            <line x1="854" y1="400" x2="1150" y2="400" stroke="#334155" stroke-width="1"/>

            <!-- Panel inferior: Barras espectrales PSD destacando Alfa (ámbar 8-12 Hz) -->
            <text x="854" y="414" class="f-mono" font-size="8.5" font-weight="600" fill="#94a3b8">PSD (Hz)</text>
            <!-- Barras espectrales -->
            <rect class="psd-other-bar" x="928" y="422" width="16" height="18" rx="3" fill="#6366f1"/>
            <rect class="psd-other-bar" x="954" y="418" width="16" height="22" rx="3" fill="#6366f1"/>
            <!-- Pico Alfa destacado en ámbar -->
            <rect class="psd-alpha-bar" x="980" y="406" width="22" height="34" rx="4" fill="#f59e0b"/>
            <rect class="psd-other-bar" x="1012" y="424" width="16" height="16" rx="3" fill="#38bdf8"/>
            <rect class="psd-other-bar" x="1038" y="429" width="16" height="11" rx="3" fill="#38bdf8"/>

            <!-- Etiqueta Alfa -->
            <text x="991" y="450" text-anchor="middle" class="f-mono" font-size="8.5" font-weight="700" fill="#fbbf24">α (8–12 Hz)</text>
            <text x="1104" y="432" text-anchor="middle" class="f-sans" font-size="9" font-weight="600" fill="#cbd5e1">Espectrograma</text>

            <!-- Texto inferior corto -->
            <text x="1002" y="474" text-anchor="middle" class="f-sans" font-size="11.2" font-weight="500" fill="#475569">
              Elimina parpadeos y calcula PSD / espectrograma
            </text>
          </g>

          <!-- =================================================================
               BARRA INFERIOR DE EVOLUCIÓN DE LA SEÑAL (y=504..548)
               ================================================================= -->
        </svg>`;
