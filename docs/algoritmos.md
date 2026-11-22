# Algoritmos DSP de Berger Lab (documentación teórica y matemática)

Todo el procesamiento está en `src/lib/eeg/` (TypeScript puro, sin Python). Las mismas funciones se ejecutan en el
servidor (EDF reales, archivos subidos) y en el navegador (simuladores didácticos de Inicio).

## 1. Lectura EDF (`edf-reader.ts`)
EDF/EDF+ = cabecera ASCII de 256 B + 256 B por señal + registros de datos (enteros de 16 bits, little-endian).
Escalado físico a µV:

```
µV = (digital − dmin) · (pmax − pmin) / (dmax − dmin) + pmin
```
Los canales «EDF Annotations» se descartan y los nombres se normalizan (`Oz..` → `Oz`, `T3` → `T7`).

## 2. Montaje 10-20 / 10-10 (`montage.ts`)
Cada electrodo se ubica con un modelo esférico: fila anteroposterior `a` (Fp 72°, AF 54°, F 36°, FC 18°, C 0°, CP −18°,
P −36°, PO −54°, O −72° desde Cz) y ángulo lateral `λ = 18°·k`. Se proyecta de forma azimutal (nariz arriba) a un
círculo de radio 1. Sirve para el mapa SVG 10-20 y para el topomap.

## 3. Filtros (`filters.ts`)
* **Notch biquad (RBJ)**, Q = 30: `H(z) = (1 − 2cosω₀ z⁻¹ + z⁻²) / (1 + α − 2cosω₀ z⁻¹ + (1 − α) z⁻²)`, `α = sin ω₀ / 2Q`.
* **Butterworth** de orden par N como cascada de N/2 biquads con `Q_k = 1 / (2 sin((2k+1)π/2N))`; pasabanda = HP(f_min) ∘ LP(f_max).
* **filtfilt**: extensión impar en los bordes → filtro adelante → inversión → filtro → inversión. Fase cero, orden efectivo ×2,
  el pico alfa no se desplaza (clave para comparar condiciones). Equivale a `scipy.signal.sosfiltfilt`.

## 4. FFT, PSD de Welch y bandas (`fft.ts`, `spectral.ts`)
* FFT radix-2 iterativa (Cooley-Tukey); zero-padding a potencia de 2.
* **FFT unilateral** con ventana de Hann y corrección de ganancia coherente: una sinusoide de amplitud A aparece con amplitud ≈ A (µV).
* **Welch**: segmentos de `nperseg` con 50 % de solape, detrend constante, Hann, `PSD[k] = |X[k]|² / (fs·Σw²)` (×2 en el espectro
  unilateral, excepto DC y Nyquist), promedio de segmentos → µV²/Hz. Resolución real `Δf = fs/nperseg`.
* **Potencia en banda** = `Σ PSD[k]·Δf` en [f₁, f₂). Bandas: δ 0.5–4, θ 4–8, α 8–12, β 12–30, γ 30–45 Hz (se limita a 45 Hz para no
  integrar ruido de red). Potencia relativa = banda / total (0.5–45 Hz). Razón α/β = P_α / P_β.
* **Fondo aperiódico 1/f**: regresión lineal en log-log excluyendo 7–14 Hz → `log₁₀ PSD = offset − χ·log₁₀ f`.

## 5. Espectrograma STFT (`spectrogram.ts`)
Ventanas de Hann de `NFFT` muestras con paso `NFFT·(1 − solape)`; densidad en dB `10·log₁₀(PSD)`.
Principio de incertidumbre de Gabor: `Δf = fs/NFFT`, `Δt = NFFT/fs`, `Δf·Δt = 1`.

## 6. FastICA (`ica.ts`)
Modelo `x = A·s`. Pasos: (1) centrado; (2) blanqueo PCA `z = D^(−1/2)·Eᵀ·x` (EVD de la covarianza con ml-matrix);
(3) punto fijo simétrico con no linealidad `g = tanh`:
`W⁺ = E{g(Wz)zᵀ} − E{g'(Wz)}·W` seguido de `W ← (W·Wᵀ)^(−1/2)·W`; (4) `U = W·D^(−1/2)·Eᵀ`, `A = E·D^(1/2)·Wᵀ`.

**Detección de parpadeos** (componente IC_c se elimina si cumple las tres):
1. |r| medio con Fp1/Fp2 ≥ 0.4, 2. curtosis en exceso ≥ 2 (transitorios), 3. fracción de potencia alfa ≤ 0.3 (no es alfa).
Se resta su contribución: `x_limpio = x − A[:,c]·s_c`. Así el ritmo alfa occipital no se distorsiona; el pipeline reporta
`α conservada %` (potencia alfa tras/antes). Las matrices se guardan en `data/cache/ica_Sxxx.json`.

## 7. Topomap (`topomap.ts`)
Interpolación IDW: `v(x) = Σ wᵢ vᵢ / Σ wᵢ`, `wᵢ = 1/dᵢ^p` (p = 2.5) sobre una malla dentro del círculo craneal.

## 8. Pipeline de 8 nodos (`pipeline.ts`)
1 Captura/EAR (navegador) → 2 Disparador anti-parpadeo (navegador) → 3 Segmentación (2 s, paso 0.5 s, 1 s de contexto) →
4 Filtrado (Notch + Butterworth filtfilt) → 5 FastICA → 6 Welch + mapa α → 7 Clasificación → 8 Resultado.

**Clasificación (nodo 7):** `Δα % = (α_ventana − α_abiertos_sujeto)/α_abiertos_sujeto·100`; el estado EEG es «cerrados» si
`α/β > umbral`, con `umbral = 10^((μ_log α/β abiertos + μ_log α/β cerrados)/2)` de la cohorte. La **similitud** es
`100·exp(−z²/2)` con `z = (log₁₀(α/β) − μ_estado)/σ_estado`; a nivel de sesión se usa `log₁₀(α_cerrados/α_abiertos)`.

## 9. Visión (`src/lib/vision/`)
EAR = (‖p₂−p₆‖ + ‖p₃−p₅‖) / (2‖p₁−p₄‖) con 6 puntos por ojo de la malla de 478 puntos de MediaPipe Face Landmarker.
Ojo abierto ≈ 0.25–0.35; cerrado < 0.2 (umbral configurable, 0.21 por defecto). Filtro anti-parpadeo: un estado nuevo debe
mantenerse ≥ `retardoMs` (450 ms) para confirmarse.

## 10. Equivalencia con Python
```python
raw.notch_filter(60); raw.filter(1, 40, method="iir", phase="zero", iir_params=dict(order=4, ftype="butter"))
ica = mne.preprocessing.ICA(n_components=20, method="fastica").fit(raw)
f, P = scipy.signal.welch(x, fs=160, nperseg=256, noverlap=128, window="hann")
```
