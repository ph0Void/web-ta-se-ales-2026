# Berger Lab — Estación EEG Multimodal

Aplicación web (**Next.js 16.4.6 + TypeScript**) para **estudiar, exponer y demostrar en vivo el Efecto
Berger**: la sincronización del ritmo alfa occipital (8–12 Hz) al cerrar los ojos y su bloqueo al abrirlos.
Proyecto del curso _Introducción a la Electroencefalografía_.

Todo el procesamiento digital de señales corre en **Node.js / TypeScript** (sin Python en ejecución) y todas las señales
fisiológicas provienen de **EEG real de PhysioNet** (`eegmmidb`), incluido en `data/physionet/`.

**Versión:** `v1.0.13` · **Stack:** ver [§3. Stack tecnológico](#3-stack-tecnológico) · **Referencias:** ver [§11. Bibliografía](#11-bibliografía)

---

## 1. Requisitos

- Node.js 20 o superior (≥ 20.9; Netlify usa Node 22) y npm
- Sin GPU (corre en una laptop de 8 GB)
- La cámara web es opcional: la demo funciona con imágenes de prueba o con la barra espaciadora

## 2. Instalación

```bash
npm install

# Base de datos SQLite con Prisma
npx prisma db push        # crea/actualiza data/berger.db
npx prisma generate       # regenera el cliente en src/generated/prisma

npm run dev               # http://localhost:3000
```

Para producción:

```bash
npm run build
npm run start
```

Verificación completa (en este orden):

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

### Variables de entorno (`.env`)

El archivo `.env` ya está incluido y versionado como plantilla en `.env.example`:

```env
DATABASE_URL="file:./data/berger.db"

# Proveedor LLM (solo se lee en el servidor)
OPENAI_API_KEY=
OPENAI_BASE_URL="https://api.openai.com/v1"
OPENAI_MODEL="gpt-4o-mini"
```

- `DATABASE_URL`: ruta de SQLite. La conexión real está en `prisma/schema.prisma`.
- `OPENAI_*` / `LLM_*`: proveedor compatible con OpenAI (`/chat/completions`). También acepta
  `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` para OpenRouter, Groq, Ollama o LM Studio.
- **Las credenciales nunca se editan desde la interfaz** (para no exponerlas en un despliegue público).
  Si no hay API key válida, el asistente responde con el **motor neurofisiológico local por reglas**.

## 3. Stack tecnológico

Solo lo que el proyecto **usa de verdad** (contrastado con `package.json` y con los imports en `src/`).
En la app, este mismo stack se muestra en la **Sección 06** de Inicio («Librerías, herramientas,
tecnologías y bibliografía»).

### Librerías de la aplicación

| Librería | Versión | Uso en Berger Lab |
| --- | --- | --- |
| Next.js | 16.4.6 | App Router, SSR y rutas API (`/api/*`) |
| React | 19.2.6 | Componentes de todas las vistas |
| Zustand | 5.1 | Estado global de la demo, configuración e interfaz |
| Framer Motion | 14 | Animaciones (conducción de volumen, cadena, línea de tiempo, Modo Presentación) |
| React Flow (`@xyflow/react`) | 13 | Diagrama de 8 nodos del pipeline de la Demo |
| MediaPipe Tasks Vision | 1.2.3 | Face Landmarker para ojos/EAR en vivo (WASM y modelo locales) |
| Prisma Client | 6.16 | Persistencia de experimentos en SQLite |
| Plotly.js (cartesian) | 4.3 | Series, PSD de Welch, espectrogramas STFT y topomapas |
| ml-matrix | 6.15 | Álgebra matricial del FastICA propio |
| PapaParse + SheetJS (`xlsx`) | 5.7 · 0.18 | Lectura de CSV y Excel subidos por el usuario |
| Zod | 4.6 | Validación de esquemas en API y configuración |
| Lucide, next-themes, clsx + tailwind-merge, @fontsource | varias | Iconos, tema claro/oscuro, clases `cn` y tipografías locales (Inter / JetBrains Mono) |

### Herramientas de desarrollo y despliegue

| Herramienta | Versión | Uso |
| --- | --- | --- |
| TypeScript | 5.9 | Tipado estricto (`npm run typecheck`) |
| Tailwind CSS | 4.1 | Estilos, vía `@tailwindcss/postcss` + PostCSS |
| ESLint | 9.39 | Análisis estático con `eslint-config-next` (`npm run lint`) |
| Vitest | 5.1 | Pruebas del motor DSP y del cargador tabular (`npm run test`) |
| tsx | 4.23 | Scripts offline de datos (`scripts/`) |
| Prisma CLI | 6.16 | `prisma db push` / `generate` del esquema SQLite |
| Netlify (`@netlify/plugin-nextjs`) | 5.16 | Despliegue SSR (Node 22) |
| Node.js | ≥ 20.9 | Runtime del servidor, API y scripts |

### Tecnologías, datos y plataforma

| Tecnología | Uso |
| --- | --- |
| SQLite (vía Prisma) | BD local de experimentos; en Netlify el FS es solo lectura (ver §6) |
| PhysioNet · `eegmmidb` (EDF) | Fuente única de EEG real: cohorte local S001–S020 (R01/R02) en `data/physionet/` |
| MediaPipe Face Landmarker (float16) | Modelo local en `public/mediapipe/` (100 % offline) |
| EDF+ / BIDS | Formato de los registros y convención de metadatos (sujeto, canal, fs, condición) |
| APIs del navegador | Cámara en vivo (`getUserMedia`), SSE (`/api/stream`), pantalla completa |

> Nota: `drizzle-orm`, `pg` y `dotenv` (en `dependencies`) y `drizzle-kit` / `@types/pg`
> (en `devDependencies`) figuran heredadas de la plantilla `nextjs-postgresql-template`,
> pero **no se importan en `src/`** y no forman parte del stack en uso.

## 4. Estructura

```
prisma/schema.prisma          Modelo de datos SQLite (Prisma)
src/generated/prisma/         Cliente Prisma generado (versionado)
data/
  physionet/                  R01 (ojos abiertos) y R02 (ojos cerrados), S001–S020
  referencia/historico_berger.csv
  cache/*.json                Matrices FastICA precalculadas
  berger.db                   SQLite local (gitignored; se crea con `prisma db push`)
public/mediapipe/             face_landmarker.task + WASM (100 % offline)
public/samples/               4 fotografías de prueba (abiertos / cerrados)
public/history/               7 ilustraciones de la línea de tiempo (1875–2000+)
public/svg/                   SVG fuente de los diagramas animados de Inicio
scripts/                      descargar-datos · generar-historico · precalcular-ica
src/lib/eeg/                  Motor DSP: EDF, filtros, ICA, FFT/PSD/STFT, topomap, pipeline
src/lib/server/               Prisma, historial, cohorte, IA (proxy OpenAI-compatible)
src/lib/store/                Estado Zustand (demo, config, UI, chat IA)
src/components/home/          Inicio por secciones: hero Berger, teoría (01),
                              contexto (02), adquisición (03), ritmos (04),
                              espectral (05), ecosistema (06), aplicaciones (07)
                              y bibliografía (08)
src/components/home/cadena-svg.ts  Copia en línea del SVG de la cadena (pausable)
src/components/               Datos, Demo, Historial, Ajustes, gráficas, IA
tests/                        Pruebas Vitest del DSP y del cargador tabular
docs/                         algoritmos.md y guion-sustentacion.md
```

### Modelo de visión local (MediaPipe)

`public/mediapipe/` contiene los binarios que hacen funcionar la detección facial **sin conexión**:

| Archivo | Procedencia |
| --- | --- |
| `wasm/vision_wasm_internal.js`, `wasm/vision_wasm_internal.wasm` | Runtime WASM de **`@mediapipe/tasks-vision` 1.2.3** (ruta `wasm/`) |
| `face_landmarker.task` | **MediaPipe Face Landmarker, variante `float16/1`** (Google Storage `mediapipe-models/face_landmarker/face_landmarker/float16/1`) |

Se usa deliberadamente `vision_wasm_internal.*` (no `*_module_internal.*`), porque
`FilesetResolver.forVisionTasks()` de tasks-vision 1.2.3 carga únicamente esa variante. Si los
archivos locales faltan o fallan, `cargarLandmarker()` reintenta con el WASM del CDN de jsDelivr
(`tasks-vision@1.2.3`) y el mismo modelo `float16/1`, con timeout de 20 s y error claro en español.
`/api/estado` comprueba los tres archivos locales de forma best-effort.

### Modelo de datos (Prisma + SQLite)

`Sesion` 1—N `EventoOcular`, 1—N `MetricaEspectral`, 1—1 `Resultado`, más `Configuracion` (calibración en JSON).
Los datos de la demo viven en memoria (Zustand) y **solo** se escriben al pulsar **💾 Guardar experimento**.

## 5. Las cinco vistas

| Vista | Contenido |
| --- | --- |
| **Inicio** | Exposición académica con **Modo Presentación (PPT)** y pantalla completa. Hero «Berger Lab» con el SVG del Efecto Berger como fondo lateral; PSD real en vivo; **01** origen de la señal (conducción de volumen animada con monitor de la señal registrada y recorrido por capas); **02** contexto histórico (línea de tiempo de 7 hitos con ilustración y chips de conceptos, mapa 10-20 clicable, tabla EEG vs. MEG/fMRI/fNIRS/ECoG —esta última hoy oculta—); **03** cadena de adquisición: diagrama SVG en línea clicable por etapa, con pausa/reanudación, fichas de especificaciones y demos CMRR/aliasing; **04** bandas del EEG, mezclador de ritmos y artefactos; **05** STFT (Gabor), PSD Welch y potencia relativa; **06** librerías, herramientas, tecnologías reales y bibliografía |
| **Datos** | Explora PhysioNet (S001–S020) o sube `.csv`, `.xlsx`, `.xls` o `.edf`. Selector de condición (**Ambos / Ojos abiertos / Ojos cerrados**) que filtra todas las pestañas: tiempo, FFT/PSD, espectrogramas lado a lado, mapas cerebrales con escala propia y comparación con `historico_berger.csv` |
| **Demo en vivo** | Visión por computadora (cámara o **galería de 4 imágenes de prueba** + subida propia) → EAR → anti-parpadeo → EEG real de PhysioNet. Diagrama de 8 nodos con **▶ Ejecutar** animado, descripción **al pasar el cursor** y **fijada al hacer clic**. Debajo: tiras apiladas O1/Oz/O2, espectro PSD, mapa α craneal y veredicto con guardado/IA |
| **Historial** | Búsqueda, detalle completo, comparación con la cohorte, interpretación IA guardada, exportación CSV y eliminación |
| **Ajustes** | Notch 50/60 Hz, pasabanda, `nperseg`, FastICA, cámara, umbral EAR, retardo; estado del proveedor LLM (solo lectura desde `.env`); exportación y limpieza de datos |

## 6. Despliegue en Netlify

El sitio se despliega con **SSR** mediante `@netlify/plugin-nextjs` (configurado en `netlify.toml`, Node 22).
La demo funciona **sin base de datos**: los datos viven en memoria. **Guardar experimento** y **Historial**
requieren una BD persistente externa; con SQLite local la persistencia falla de forma controlada
(Guardar devuelve un error claro, `/api/health` responde `bd: "no-disponible"` y el resto sigue funcionando).
La API key del LLM se configura como variable de entorno en Netlify (**nunca** en el repositorio).

**Sistema de archivos de Functions (solo lectura, `/var/task`):**

- **ICA**: los modelos se calculan y guardan solo en la caché en memoria de cada instancia (se recalculan
  una vez por instancia fría). Nunca se intenta escribir en `data/cache/`; `/api/estado` informa de los
  modelos en memoria, no de archivos en disco.
- **Historial**: `GET /api/historico` sigue leyendo el CSV versionado `data/referencia/historico_berger.csv`;
  `POST /api/historico` responde **503** (no se puede regenerar el CSV en un FS de solo lectura).
- **Subida de archivos**: `POST /api/upload` (multipart) responde **503** en este despliegue.
- **Override `EEG_CACHE_EN_DISCO`** (alcance **Functions** en Netlify, no en `netlify.toml`):
  `false` fuerza el modo serverless (caché en memoria); `true` fuerza escritura en disco (solo con FS persistente).
  Por defecto se detecta la plataforma automáticamente (`src/lib/server/runtime.ts`).

## 7. API

`GET /api/health` · `GET /api/estado` · `GET /api/sujetos` · `GET /api/eeg/[sujeto]` · `POST /api/upload` ·
`GET /api/stream` (SSE) · `POST /api/evento` · `GET|POST /api/config` · `POST /api/ia/chat` ·
`POST /api/ia/interpretar` · `POST /api/ia/probar` · `GET|POST|DELETE /api/experimentos` ·
`GET|PATCH|DELETE /api/experimentos/[id]` · `GET /api/export/[historial|metricas|comparativa|historico]` ·
`GET|POST /api/historico`

## 8. Scripts de datos (offline)

```bash
npx tsx scripts/descargar-datos.ts 20   # descarga R01 y R02 de N sujetos (con progreso)
npx tsx scripts/precalcular-ica.ts      # guarda las matrices FastICA en data/cache/
npx tsx scripts/generar-historico.ts    # regenera data/referencia/historico_berger.csv
npx vitest run tests                    # pruebas del motor DSP y del cargador
```

## 9. Cómo se prueba en la sustentación

1. **Inicio** → «Modo Presentación (PPT)»; `←` `→` navegan y `Esc` sale. Simuladores: CMRR, aliasing, mezclador de ritmos, artefactos y STFT.
2. **Sección 01** → el recorrido por capas muestra el pulso ascendiendo y atenuándose en el cráneo; en la etapa final el monitor registra 10–100 µV.
3. **Sección 02** → recorre los 7 hitos de la línea de tiempo (ilustración + conceptos); en el mapa 10-20, O1/O2 pulsan en ámbar (sede del Efecto Berger).
4. **Sección 03** → el diagrama de la cadena se anima solo; haz clic en una etapa para pausarlo y leer su ficha (reanuda a los 8 s).
5. **Datos** → sujeto S001, canal `Oz`, condición «Ambos»: el pico α aparece cerca de 10 Hz en R02. Cambia a «Ojos cerrados» para ver solo R02.
6. **Demo** → pestaña _Subir imagen_ → elige «Sujeto 1 · ojos cerrados»: se procesa una ventana de 2 s y el mapa α se ilumina en occipital.
   Pestaña _Cámara en vivo_ → «Activar cámara en vivo»: el EEG se actualiza en tiempo real. Plan B: **barra espaciadora**.
7. **Diagrama** → pasa el cursor por un nodo para leer su descripción; haz clic para **fijarla** (✕, clic fuera o `Esc`) y usa **▶ Ejecutar** para ver el recorrido 1 → 8.
8. **✨ Interpretar** en cualquier gráfica abre el panel lateral empujable de IA con las métricas reales.
9. **💾 Guardar experimento** → **Historial**: busca, revisa el detalle y exporta el CSV.

## 10. Principios del proyecto

- **Cero señales falsas**: la Demo, el analizador y la PSD de Inicio procesan EEG real. Sólo los simuladores didácticos
  de Inicio generan señales paramétricas, siempre marcadas como tales.
- **Persistencia explícita**: nada se guarda en SQLite hasta pulsar «Guardar experimento».
- **Seguridad**: la API key del LLM nunca llega al navegador; el servidor actúa como proxy.
- **Todo en español**, código modular y comentado para que los integrantes dominen la base teórica y la implementación.

## 11. Bibliografía

1. Berger, H. (1929). Über das Elektrenkephalogramm des Menschen. *Archiv für Psychiatrie und Nervenkrankheiten*, 87(1), 527–570.
2. Caton, R. (1875). The electric currents of the brain. *British Medical Journal*, 2, 278.
3. Jasper, H. H. (1958). Report of the committee on methods of clinical examination in electroencephalography. *Electroencephalography and Clinical Neurophysiology*, 10(2), 370–375.
4. Gibbs, F. A., Davis, H. & Lennox, W. G. (1935). The electro-encephalogram in epilepsy and in conditions of impaired consciousness. *Archives of Neurology and Psychiatry*, 34(6), 1133–1148.
5. Rechtschaffen, A. & Kales, A. (Eds.). (1968). *A Manual of Standardized Terminology, Techniques and Scoring System for Sleep Stages of Human Subjects*. UCLA Brain Information Service.
6. Vidal, J. J. (1973). Toward direct brain-computer communication. *Annual Review of Biophysics and Bioengineering*, 2, 157–180.
7. Goldberger, A. L. et al. (2000). PhysioBank, PhysioToolkit, and PhysioNet. *Circulation*, 101(23), e215–e220.
8. Schalk, G., McFarland, D. J., Hinterberger, T., Birbaumer, N. & Wolpaw, J. R. (2004). BCI2000: a general-purpose brain-computer interface (BCI) system. *IEEE Transactions on Biomedical Engineering*, 51(6), 1034–1043.
9. Welch, P. D. (1967). The use of fast Fourier transform for the estimation of power spectra. *IEEE Transactions on Audio and Electroacoustics*, 15(2), 70–73.
10. Hyvärinen, A. & Oja, E. (2000). Independent component analysis: algorithms and applications. *Neural Networks*, 13(4–5), 411–430.
11. Butterworth, S. (1930). On the theory of filter amplifiers. *Wireless Engineer*, 7, 536–541.
12. Shannon, C. E. (1949). Communication in the presence of noise. *Proceedings of the IRE*, 37(1), 10–21.
13. Iber, C. et al. (2007). *The AASM Manual for the Scoring of Sleep and Associated Events*. American Academy of Sleep Medicine.
14. Gorgolewski, K. J. et al. (2016). The Brain Imaging Data Structure, a format for organization and annotation of neuroimaging data. *Scientific Data*, 3, 160025.
15. Lugaresi, C. et al. (2019). MediaPipe: A Framework for Building Perception Pipelines. *arXiv:1906.08172*.
16. IEC 60601-1 (2020). *Medical electrical equipment — Part 1: General requirements for basic safety and essential performance*. International Electrotechnical Commission.

---

Documentación adicional: [`docs/algoritmos.md`](docs/algoritmos.md).
