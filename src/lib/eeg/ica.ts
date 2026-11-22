/**
 * FastICA simétrico (no linealidad tanh) con ml-matrix.
 *
 * Modelo:  x = A·s     (x: canales de EEG, s: fuentes estadísticamente independientes)
 * Pasos:
 *  1. Centrado (restar la media por canal).
 *  2. Blanqueo PCA:  z = D^(-1/2)·Eᵀ·x   (covarianza identidad).
 *  3. Iteración de punto fijo:  W⁺ = E{g(Wz)·zᵀ} − E{g'(Wz)}·W,  g = tanh,
 *     seguida de decorrelación simétrica  W ← (W·Wᵀ)^(−1/2)·W.
 *  4. Matriz de desmezcla U = W·D^(-1/2)·Eᵀ y mezcla A = E·D^(1/2)·Wᵀ.
 *
 * Los componentes de parpadeo (EOG) se identifican por correlación con Fp1/Fp2, alta curtosis
 * y baja fracción de potencia alfa (para no eliminar nunca el ritmo alfa occipital).
 * Se eliminan restando su contribución  A[:,c]·s_c  de cada canal.
 */
import { EigenvalueDecomposition, Matrix } from "ml-matrix";
import { CANALES_ICA } from "./montage";
import { potenciaEnBanda, welch } from "./spectral";

export interface ModeloIca {
  version: 1;
  canales: string[];
  fs: number;
  media: number[];
  /** U: k × n (fuentes = U·(x − media)). */
  desmezcla: number[][];
  /** A: n × k (x = A·s + media). */
  mezcla: number[][];
  componentesParpadeo: number[];
  correlacionFrontal: number[];
  curtosis: number[];
  fraccionAlfa: number[];
  iteraciones: number;
  convergio: boolean;
  entrenadoCon: string;
  nMuestras: number;
  /** Fecha de cálculo (ISO). */
  calculado: string;
}

function mulberry32(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussiana(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Decorrelación simétrica: W ← (W·Wᵀ)^(-1/2)·W */
function decorrelacionSimetrica(w: Matrix): Matrix {
  const wwt = w.mmul(w.transpose());
  const evd = new EigenvalueDecomposition(wwt);
  const u = evd.eigenvectorMatrix;
  const d = evd.realEigenvalues.map((v) => 1 / Math.sqrt(Math.max(v, 1e-12)));
  const inv = u.mmul(Matrix.diag(d)).mmul(u.transpose());
  return inv.mmul(w);
}

export interface ResultadoFastIca {
  desmezcla: number[][];
  mezcla: number[][];
  media: number[];
  iteraciones: number;
  convergio: boolean;
}

export interface OpcionesFastIca {
  semilla?: number;
  maxIter?: number;
  tol?: number;
}

export function ajustarFastIca(datos: Float64Array[], opciones: OpcionesFastIca = {}): ResultadoFastIca {
  const n = datos.length;
  const T = datos[0].length;
  const maxIter = opciones.maxIter ?? 200;
  const tol = opciones.tol ?? 1e-4;
  const rng = mulberry32(opciones.semilla ?? 12345);

  // 1. Centrado
  const media = datos.map((fila) => {
    let s = 0;
    for (let t = 0; t < T; t++) s += fila[t];
    return s / T;
  });
  const X = datos.map((fila, i) => {
    const o = new Float64Array(T);
    for (let t = 0; t < T; t++) o[t] = fila[t] - media[i];
    return o;
  });

  // 2. Covarianza + EVD → blanqueo
  const cov = Matrix.zeros(n, n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = 0;
      const a = X[i];
      const b = X[j];
      for (let t = 0; t < T; t++) s += a[t] * b[t];
      s /= T - 1;
      cov.set(i, j, s);
      cov.set(j, i, s);
    }
  }
  const evd = new EigenvalueDecomposition(cov);
  const lambdas = evd.realEigenvalues;
  const vecs = evd.eigenvectorMatrix;
  const lambdaMax = Math.max(...lambdas);
  const orden = lambdas
    .map((v, i) => ({ v, i }))
    .sort((a, b) => b.v - a.v)
    .filter((e) => e.v > 1e-9 * lambdaMax);
  const k = orden.length;

  const Wh = Matrix.zeros(k, n);
  const Ek = Matrix.zeros(n, k);
  const raizLambda: number[] = [];
  for (let r = 0; r < k; r++) {
    const { v, i: idx } = orden[r];
    raizLambda.push(Math.sqrt(v));
    for (let c = 0; c < n; c++) {
      Wh.set(r, c, vecs.get(c, idx) / Math.sqrt(v));
      Ek.set(c, r, vecs.get(c, idx));
    }
  }
  const Z: Float64Array[] = [];
  for (let r = 0; r < k; r++) {
    const fila = new Float64Array(T);
    for (let c = 0; c < n; c++) {
      const coef = Wh.get(r, c);
      const xc = X[c];
      for (let t = 0; t < T; t++) fila[t] += coef * xc[t];
    }
    Z.push(fila);
  }

  // 3. Punto fijo simétrico
  let W = new Matrix(k, k);
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) W.set(i, j, gaussiana(rng));
  W = decorrelacionSimetrica(W);

  const G: Float64Array[] = Array.from({ length: k }, () => new Float64Array(T));
  let iteraciones = 0;
  let convergio = false;
  for (let it = 0; it < maxIter; it++) {
    iteraciones = it + 1;
    const Wn = Matrix.zeros(k, k);
    for (let r = 0; r < k; r++) {
      const g = G[r];
      g.fill(0);
      for (let c = 0; c < k; c++) {
        const coef = W.get(r, c);
        const zc = Z[c];
        for (let t = 0; t < T; t++) g[t] += coef * zc[t];
      }
      let gp = 0;
      for (let t = 0; t < T; t++) {
        const th = Math.tanh(g[t]);
        g[t] = th;
        gp += 1 - th * th;
      }
      gp /= T;
      for (let c = 0; c < k; c++) {
        const zc = Z[c];
        let s = 0;
        for (let t = 0; t < T; t++) s += g[t] * zc[t];
        Wn.set(r, c, s / T - gp * W.get(r, c));
      }
    }
    const Wnueva = decorrelacionSimetrica(Wn);
    let lim = 0;
    for (let r = 0; r < k; r++) {
      let dot = 0;
      for (let c = 0; c < k; c++) dot += Wnueva.get(r, c) * W.get(r, c);
      lim = Math.max(lim, Math.abs(Math.abs(dot) - 1));
    }
    W = Wnueva;
    if (lim < tol) {
      convergio = true;
      break;
    }
  }

  // 4. Matrices finales
  const U = W.mmul(Wh);
  const A = Ek.mmul(Matrix.diag(raizLambda)).mmul(W.transpose());
  return { desmezcla: U.to2DArray(), mezcla: A.to2DArray(), media, iteraciones, convergio };
}

/** Fuentes s = U·(x − media), para cada componente. */
export function calcularFuentes(
  modelo: Pick<ModeloIca, "media" | "desmezcla">,
  datos: ArrayLike<number>[],
): Float64Array[] {
  const k = modelo.desmezcla.length;
  const T = datos[0].length;
  const out: Float64Array[] = [];
  for (let c = 0; c < k; c++) {
    const fila = new Float64Array(T);
    for (let i = 0; i < datos.length; i++) {
      const coef = modelo.desmezcla[c][i];
      const m = modelo.media[i];
      const x = datos[i];
      for (let t = 0; t < T; t++) fila[t] += coef * (x[t] - m);
    }
    out.push(fila);
  }
  return out;
}

export function correlacionPearson(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const n = Math.min(a.length, b.length);
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i];
    mb += b[i];
  }
  ma /= n;
  mb /= n;
  let sab = 0;
  let saa = 0;
  let sbb = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma;
    const db = b[i] - mb;
    sab += da * db;
    saa += da * da;
    sbb += db * db;
  }
  return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : 0;
}

export function curtosisExceso(x: ArrayLike<number>): number {
  const n = x.length;
  let m = 0;
  for (let i = 0; i < n; i++) m += x[i];
  m /= n;
  let m2 = 0;
  let m4 = 0;
  for (let i = 0; i < n; i++) {
    const d = x[i] - m;
    m2 += d * d;
    m4 += d ** 4;
  }
  m2 /= n;
  m4 /= n;
  return m2 > 0 ? m4 / (m2 * m2) - 3 : 0;
}

export interface OpcionesParpadeo {
  umbralCorrelacion?: number;
  umbralCurtosis?: number;
  maxFraccionAlfa?: number;
  maxComponentes?: number;
}

export interface DeteccionParpadeo {
  indices: number[];
  correlacion: number[];
  curtosis: number[];
  fraccionAlfa: number[];
}

/**
 * Identifica componentes de parpadeo: correlación media |r| con Fp1/Fp2 alta, curtosis alta
 * (eventos transitorios) y fracción alfa baja (para no confundirlos con ritmo alfa).
 */
export function detectarParpadeos(
  fuentes: Float64Array[],
  frontales: ArrayLike<number>[],
  fs: number,
  opciones: OpcionesParpadeo = {},
): DeteccionParpadeo {
  const umbralR = opciones.umbralCorrelacion ?? 0.4;
  const umbralK = opciones.umbralCurtosis ?? 2;
  const maxAlfa = opciones.maxFraccionAlfa ?? 0.3;
  const maxComp = opciones.maxComponentes ?? 2;
  const correlacion: number[] = [];
  const curtosis: number[] = [];
  const fraccionAlfa: number[] = [];
  for (const s of fuentes) {
    const r = frontales.length
      ? frontales.reduce((acc, f) => acc + Math.abs(correlacionPearson(s, f)), 0) / frontales.length
      : 0;
    correlacion.push(r);
    curtosis.push(curtosisExceso(s));
    const w = welch(s, fs, { nperseg: Math.min(256, s.length) });
    const total = potenciaEnBanda(w.frecuencias, w.psd, 1, 40);
    fraccionAlfa.push(total > 0 ? potenciaEnBanda(w.frecuencias, w.psd, 8, 12) / total : 0);
  }
  const candidatos = correlacion
    .map((r, i) => ({ r, i }))
    .filter((c) => c.r >= umbralR && curtosis[c.i] >= umbralK && fraccionAlfa[c.i] <= maxAlfa)
    .sort((a, b) => b.r - a.r)
    .slice(0, maxComp)
    .map((c) => c.i);
  return { indices: candidatos, correlacion, curtosis, fraccionAlfa };
}

/**
 * Entrena el modelo ICA con datos YA filtrados (Notch + pasabanda) en el orden de CANALES_ICA.
 */
export function entrenarModeloIca(
  filtrados: Record<string, Float64Array>,
  fs: number,
  entrenadoCon: string,
  opciones: OpcionesFastIca & OpcionesParpadeo = {},
): ModeloIca {
  const canales = CANALES_ICA.filter((c) => c in filtrados);
  const datos = canales.map((c) => filtrados[c]);
  const ajuste = ajustarFastIca(datos, opciones);
  const fuentes = calcularFuentes(ajuste, datos);
  const frontales = ["Fp1", "Fp2"].filter((c) => c in filtrados).map((c) => filtrados[c]);
  const det = detectarParpadeos(fuentes, frontales, fs, opciones);
  return {
    version: 1,
    canales,
    fs,
    media: ajuste.media,
    desmezcla: ajuste.desmezcla,
    mezcla: ajuste.mezcla,
    componentesParpadeo: det.indices,
    correlacionFrontal: det.correlacion,
    curtosis: det.curtosis,
    fraccionAlfa: det.fraccionAlfa,
    iteraciones: ajuste.iteraciones,
    convergio: ajuste.convergio,
    entrenadoCon,
    nMuestras: datos[0].length,
    calculado: new Date().toISOString(),
  };
}

/**
 * Aplica el modelo: devuelve los canales `indicesSalida` sin la contribución de los
 * componentes de parpadeo:  x_limpio = x − Σ_c A[:,c]·s_c
 */
export function aplicarIca(
  modelo: ModeloIca,
  ventana: ArrayLike<number>[],
  indicesSalida: number[],
  componentes: number[] = modelo.componentesParpadeo,
): Float64Array[] {
  const T = ventana[0].length;
  const salida = indicesSalida.map((idx) => Float64Array.from(ventana[idx] as ArrayLike<number>));
  if (componentes.length === 0) return salida;
  for (const c of componentes) {
    const s = new Float64Array(T);
    for (let i = 0; i < ventana.length; i++) {
      const coef = modelo.desmezcla[c][i];
      const m = modelo.media[i];
      const x = ventana[i];
      for (let t = 0; t < T; t++) s[t] += coef * (x[t] - m);
    }
    indicesSalida.forEach((idx, o) => {
      const a = modelo.mezcla[idx][c];
      const y = salida[o];
      for (let t = 0; t < T; t++) y[t] -= a * s[t];
    });
  }
  return salida;
}
