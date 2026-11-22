/**
 * Detección de entornos serverless (Netlify Functions, Vercel, AWS Lambda).
 *
 * En estos despliegues el sistema de archivos es de solo lectura (`/var/task`):
 * cualquier `mkdirSync`/`writeFileSync` falla con ENOENT/EROFS. Los servicios
 * del servidor consultan estos helpers antes de escribir y degradan a memoria.
 */
const normalizar = (valor: string | undefined): string => (valor ?? "").trim().toLowerCase();

/**
 * `EEG_CACHE_EN_DISCO` actúa como override explícito:
 * - `"false"` fuerza modo serverless (útil en Netlify aunque no haya env de plataforma).
 * - `"true"` fuerza escritura en disco (solo en entornos con FS persistente).
 */
export function esEntornoServerless(): boolean {
  const override = normalizar(process.env.EEG_CACHE_EN_DISCO);
  if (override === "false") return true;
  if (override === "true") return false;
  return (
    normalizar(process.env.NETLIFY) === "true" ||
    ["1", "true"].includes(normalizar(process.env.VERCEL)) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.LAMBDA_TASK_ROOT)
  );
}

export function escrituraPersistenteHabilitada(): boolean {
  return !esEntornoServerless();
}
