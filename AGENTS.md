---

# REGLAS CRÍTICAS PARA AGENTES - MANDATORIAS

## MODO PLANIFICACIÓN

- Realiza siempre preguntas de aclaración antes de iniciar cualquier tarea.
- Nunca asumas el diseño, el stack o las funcionalidades sin la confirmación explícita del usuario.
- Utiliza a `explorer-agent` para investigar, inspeccionar la arquitectura y recopilar contexto inicial.
- Utiliza a `reviewer-agent` para revisar las propuestas y detectar posibles fallos antes de presentarlas.

## MODO EDICIÓN Y CAMBIOS

- **No implementes los cambios por ti mismo cuando puedas delegar:** actúa como **Orquestador Central**.
- Coordina y delega el trabajo pesado de código a **`coder-agent`**.
- Lanza a **`tester-agent`** para crear/ejecutar pruebas unitarias y a **`tester-ui-agent`** para validaciones visuales E2E.
- Asigna cada tarea al modelo óptimo según su complejidad:
  - Modelos Pro/Flash avanzados para programación (`coder-agent`).
  - Modelos rápidos/ligeros para inspección y testing (`explorer-agent`, `tester-agent`, `tester-ui-agent`, `reviewer-agent`).
- Una vez implementada una característica:
  1. Ejecuta la verificación completa: `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build`.
  2. Solicita la auditoría final a `reviewer-agent`.
  3. Realiza el commit de Git especificando el alcance del paquete y el tag de versión:
     - Ejemplo: `git commit -m "v0.XX.0 - {nombre-del-paquete} - descripción de cambios"`
     - En este repositorio `{nombre-del-paquete}` es `multimodal-eeg-analysis-station`.

## Contexto del proyecto

- **Stack real**: Next.js 16.4.6 (App Router, Turbopack por defecto), React 19.2, TypeScript estricto, Tailwind CSS 4, `@xyflow/react` 13, Zustand 5 y Vitest. Node.js ≥ 20.9 (Netlify usa Node 22).
- **Mapa de la demo** (`/demo`):
  - `src/components/flow/demo-view.tsx`: vista completa (cámara/imagen, gráficas, veredicto, guardado).
  - `src/components/flow/pipeline-flow.tsx`: diagrama de 8 nodos, tooltips (hover → click fija) y simulación guiada (Ejecutar → Continuar → Detener/Finalizar).
  - `src/components/flow/nodo-preview.tsx`: vista previa tipada de cada `PreviewNodo`.
  - `src/lib/store/demo-store.ts`: estado en memoria (Zustand) de ventanas, nodos y simulación.
  - `src/lib/sync/demo-client.ts`: SSE en vivo, eventos oculares, animación y coordinación de la simulación.
- **Flujo de verificación**: `npm run lint` → `npm run typecheck` → `npm run test` → `npm run build`. Si el build falla por falta de variables de entorno, usa `.env.example` como plantilla sin versionar secretos.
- **Netlify**: despliegue SSR con `@netlify/plugin-nextjs` (ver `netlify.toml`). La demo funciona sin base de datos; Guardar/Historial requieren una BD persistente externa. La API key del LLM se configura como variable de entorno en Netlify, nunca en el repositorio. En Functions el FS es de solo lectura: `src/lib/server/runtime.ts` detecta el entorno, la caché ICA es solo en memoria, `POST /api/historico` y la subida de archivos devuelven 503, y `EEG_CACHE_EN_DISCO` (scope Functions) fuerza el modo serverless con `false`.

## Upgrade manual de Next.js (sin `--agent`)

`next upgrade --agent` solo detecta sesiones de Codex o Claude Code; **no soporta OpenCode**. Por eso el upgrade se hace manualmente:

```bash
npm install --save-exact next@16.4.6 eslint-config-next@16.4.6
```

No usar `next upgrade --agent`. La opción `experimental.agentUpgrade: false` en `next.config.ts` silencia los recordatorios de `next dev`/`next build`, pero **no arregla la CLI** y además desactiva los avisos de seguridad; por eso conviene revisar `npm audit` y las guías en `node_modules/next/dist/docs/` periódicamente.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
