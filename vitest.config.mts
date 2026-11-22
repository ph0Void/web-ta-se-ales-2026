import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // Mismo alias que tsconfig.json (`@/*` → `src/*`) para poder importar
      // los módulos de la app tal como lo hace Next.js.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
