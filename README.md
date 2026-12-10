# Berger Lab — Estación EEG Multimodal

Aplicación web (**Next.js 16 + TypeScript**) para **estudiar, exponer y demostrar en vivo el Efecto
Berger**: la sincronización del ritmo alfa occipital (8–12 Hz) al cerrar los ojos y su bloqueo al abrirlos.
Proyecto del curso _Introducción a la Electroencefalografía_.

Todo el procesamiento digital de señales corre en **Node.js / TypeScript** (sin Python en ejecución) y todas las señales
fisiológicas provienen de **EEG real de PhysioNet** (`eegmmidb`), incluido en `data/physionet/`.

---

## 1. Requisitos

- Node.js 20 o superior y npm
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

## Despliegue en Netlify

El sitio se despliega con **SSR** mediante `@netlify/plugin-nextjs` (configurado en `netlify.toml`, Node 22). La demo (visión, EEG, gráficas y simulación del pipeline) funciona **sin base de datos**: los datos viven en memoria. **Guardar experimento** y **Historial** requieren una BD persistente externa; con SQLite local la persistencia falla de forma controlada (Guardar devuelve un error claro, `/api/health` responde `bd: "no-disponible"` y el resto de la app sigue funcionando). Configura la API key del LLM como variable de entorno en Netlify (**nunca** en el repositorio).

**Sistema de archivos de Functions (solo lectura, `/var/task`):** el código detecta el entorno serverless de forma automática (Netlify, Vercel, AWS Lambda) y desactiva toda escritura en disco:

- **ICA**: los modelos se calculan y se guardan solo en la caché en memoria de cada instancia (se recalculan una vez por instancia fría). Nunca se intenta `mkdir`/`write` en `data/cache/`. `/api/estado` informa del número de modelos en memoria, no de archivos en disco.
- **Historial**: `GET /api/historico` sigue leyendo el CSV versionado `data/referencia/historico_berger.csv`; `POST /api/historico` responde **503** con un mensaje indicando que use GET (no se puede regenerar el CSV en un FS de solo lectura).
- **Subida de archivos**: `POST /api/upload` (multipart) responde **503** en este despliegue. No se usa una caché en memoria porque las peticiones pueden caer en instancias Lambda distintas. El análisis de señales ya cargadas y las imágenes de muestra de `public/samples/` siguen funcionando.
- **Override `EEG_CACHE_EN_DISCO`**: variable de entorno opcional con alcance **Functions** en Netlify (Site configuration → Environment variables → _Scope: Functions_; **no** en `netlify.toml`). `EEG_CACHE_EN_DISCO=false` fuerza el modo serverless (caché solo en memoria); `EEG_CACHE_EN_DISCO=true` fuerza escritura en disco, útil solo en entornos con FS persistente. Por defecto se detecta la plataforma automáticamente.

## 3. Estructura

```
prisma/schema.prisma          Modelo de datos SQLite (Prisma)
src/generated/prisma/         Cliente Prisma generado (incluido en el proyecto)
data/
  physionet/                  R01 (ojos abiertos) y R02 (ojos cerrados), S001–S020
  referencia/historico_berger.csv
  cache/ica_SXXX.json         Matrices FastICA precalculadas
  berger.db                   Base de datos SQLite
public/mediapipe/             face_landmarker.task + WASM (100 % offline)
public/samples/               4 fotografías de prueba (abiertos / cerrados)
scripts/                      descargar-datos · generar-historico · precalcular-ica
src/lib/eeg/                  Motor DSP: EDF, filtros, ICA, FFT/PSD/STFT, topomap, pipeline
src/lib/server/               Prisma, historial, cohorte, IA (proxy OpenAI-compatible)
src/components/               Inicio, Datos, Demo, Historial, Ajustes, gráficas, IA
tests/                        Pruebas Vitest del DSP y del cargador tabular
docs/                         algoritmos.md y guion-sustentacion.md
```

### Modelo de visión local (MediaPipe)

`public/mediapipe/` contiene los binarios que hacen funcionar la detección facial **sin conexión**:

| Archivo                                                          | Procedencia                                                                                                                                                                      |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wasm/vision_wasm_internal.js`, `wasm/vision_wasm_internal.wasm` | Runtime WASM de **`@mediapipe/tasks-vision` 1.2.3** (paquete npm `tasks-vision@1.2.3`, ruta `wasm/`).                                                                            |
| `face_landmarker.task`                                           | Modelo **MediaPipe Face Landmarker, variante `float16/1`**, de `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`. |

Se usa deliberadamente el runtime `vision_wasm_internal.*` (no el de `*_module_internal.*`), porque `FilesetResolver.forVisionTasks()` de tasks-vision 1.2.3 carga únicamente esa variante. Si los archivos locales faltan o fallan, `cargarLandmarker()` reintenta con el WASM del CDN de jsDelivr para `tasks-vision@1.2.3` junto con el mismo modelo `float16/1` de Google Storage; ambos intentos tienen un timeout de 20 s y terminan en un error claro en español. `/api/estado` comprueba la presencia de los tres archivos locales de forma best-effort.

### Modelo de datos (Prisma + SQLite)

`Sesion` 1—N `EventoOcular`, 1—N `MetricaEspectral`, 1—1 `Resultado`, más `Configuracion` (calibración en JSON).
Los datos de la demo viven en memoria (Zustand) y **solo** se escriben al pulsar **💾 Guardar experimento**.

## 4. Las cinco vistas

| Vista            | Contenido                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Inicio**       | Exposición académica con **Modo Presentación (PPT)** y pantalla completa. Secciones: Hero y estado del sistema; Efecto Berger con PSD real; 01 base teórica (origen celular, conducción de volumen ampliada y animada, sumación sináptica); 02 contexto neuroanatómico e histórico (mapa 10-20 clicable con líneas de referencia, línea de tiempo de 7 hitos, tabla EEG vs. MEG/fMRI/fNIRS/ECoG); 03 cadena de adquisición con iconos, CMRR y aliasing; 04 bandas del EEG, mezclador de ritmos y filtrado frente a artefactos; 05 STFT (Gabor), PSD Welch y potencia relativa; 06 herramientas del ecosistema explicadas y aplicaciones clínicas |
| **Datos**        | Explora PhysioNet (S001–S020) o sube `.csv`, `.xlsx`, `.xls` o `.edf`. Selector de condición (**Ambos / Ojos abiertos / Ojos cerrados**) que filtra todas las pestañas: tiempo, FFT/PSD, espectrogramas lado a lado, mapas cerebrales con escala propia y comparación con `historico_berger.csv`                                                                                                                                                                                                                                                                                                                                                 |
| **Demo en vivo** | Visión por computadora (cámara o **galería de 4 imágenes de prueba** + subida propia) → EAR → anti-parpadeo → EEG real de PhysioNet. Diagrama de 8 nodos con **▶ Ejecutar** animado, descripción **al pasar el cursor** y **fijada al hacer clic**. Debajo: tiras apiladas O1/Oz/O2, espectro PSD, mapa α craneal y veredicto con guardado/IA                                                                                                                                                                                                                                                                                                    |
| **Historial**    | Búsqueda, detalle completo, comparación con la cohorte, interpretación IA guardada, exportación CSV y eliminación                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Ajustes**      | Notch 50/60 Hz, pasabanda, `nperseg`, FastICA, cámara, umbral EAR, retardo; estado del proveedor LLM (solo lectura desde `.env`); exportación y limpieza de datos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## 5. Cómo se prueba en la sustentación

1. **Inicio** → «Modo Presentación (PPT)»; `←` `→` navegan y `Esc` sale. Simuladores: CMRR, aliasing, mezclador de ritmos, artefactos y STFT.
2. **Datos** → sujeto S001, canal `Oz`, condición «Ambos»: el pico α aparece cerca de 10 Hz en R02. Cambia a «Ojos cerrados» para ver solo R02.
3. **Demo** → pestaña _Subir imagen_ → elige «Sujeto 1 · ojos cerrados»: se procesa una ventana estática de 2 s y el mapa α se ilumina en el polo occipital.
4. **Demo** → pestaña _Cámara en vivo_ → «Activar cámara en vivo»: el EEG se actualiza en tiempo real. Plan B: **barra espaciadora**.
5. **Diagrama** → pasa el cursor por un nodo para leer su descripción; haz clic para **fijarla** (✕, clic fuera o `Esc`) y usa **▶ Ejecutar** para ver el recorrido 1 → 8.
6. **✨ Interpretar** en cualquier gráfica abre el panel lateral empujable de IA con las métricas reales.
7. **💾 Guardar experimento** → **Historial**: busca, revisa el detalle y exporta el CSV.

## 6. API

`GET /api/health` · `GET /api/estado` · `GET /api/sujetos` · `GET /api/eeg/[sujeto]` · `POST /api/upload` ·
`GET /api/stream` (SSE) · `POST /api/evento` · `GET|POST /api/config` · `POST /api/ia/chat` ·
`POST /api/ia/interpretar` · `POST /api/ia/probar` · `GET|POST|DELETE /api/experimentos` ·
`GET|PATCH|DELETE /api/experimentos/[id]` · `GET /api/export/[historial|metricas|comparativa|historico]` ·
`GET|POST /api/historico`.

## 7. Scripts de datos (offline)

```bash
npx tsx scripts/descargar-datos.ts 20   # descarga R01 y R02 de N sujetos (barra de progreso)
npx tsx scripts/precalcular-ica.ts      # guarda las matrices FastICA en data/cache/
npx tsx scripts/generar-historico.ts    # regenera data/referencia/historico_berger.csv
npx vitest run tests                    # pruebas del motor DSP y del cargador
```

## 8. Principios del proyecto

- **Cero señales falsas**: la Demo, el analizador y la PSD de Inicio procesan EEG real. Sólo los simuladores didácticos
  de Inicio generan señales paramétricas, siempre marcadas como tales.
- **Persistencia explícita**: nada se guarda en SQLite hasta pulsar «Guardar experimento».
- **Seguridad**: la API key del LLM nunca llega al navegador; el servidor actúa como proxy.
- **Todo en español**, código modular y comentado para que los tres integrantes dominen la base teórica y la implementación.

Documentación adicional: [`docs/algoritmos.md`](docs/algoritmos.md) y [`docs/guion-sustentacion.md`](docs/guion-sustentacion.md).
