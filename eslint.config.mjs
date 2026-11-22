import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "public/**"]),
  {
    // eslint-config-next 16.4.6 activa reglas del React Compiler que entran en conflicto con patrones
    // ya existentes (refs sincronizadas en render, efectos de inicialización y fechas en render).
    // Se mantienen desactivadas para no reescribir componentes fuera del alcance de este upgrade.
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
    },
  },
]);
