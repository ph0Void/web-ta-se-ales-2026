
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model Sesion
 * Sesión experimental guardada explícitamente con «💾 Guardar experimento».
 */
export type Sesion = $Result.DefaultSelection<Prisma.$SesionPayload>
/**
 * Model EventoOcular
 * Cambios de estado ocular confirmados (cámara, imagen o teclado).
 */
export type EventoOcular = $Result.DefaultSelection<Prisma.$EventoOcularPayload>
/**
 * Model MetricaEspectral
 * Potencias por banda de cada ventana procesada.
 */
export type MetricaEspectral = $Result.DefaultSelection<Prisma.$MetricaEspectralPayload>
/**
 * Model Resultado
 * Veredicto e interpretación IA (1:1 con la sesión).
 */
export type Resultado = $Result.DefaultSelection<Prisma.$ResultadoPayload>
/**
 * Model Configuracion
 * Calibración en vivo (DSP y visión) persistida en JSON.
 */
export type Configuracion = $Result.DefaultSelection<Prisma.$ConfiguracionPayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Sesions
 * const sesions = await prisma.sesion.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Sesions
   * const sesions = await prisma.sesion.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.sesion`: Exposes CRUD operations for the **Sesion** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Sesions
    * const sesions = await prisma.sesion.findMany()
    * ```
    */
  get sesion(): Prisma.SesionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.eventoOcular`: Exposes CRUD operations for the **EventoOcular** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EventoOculars
    * const eventoOculars = await prisma.eventoOcular.findMany()
    * ```
    */
  get eventoOcular(): Prisma.EventoOcularDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.metricaEspectral`: Exposes CRUD operations for the **MetricaEspectral** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MetricaEspectrals
    * const metricaEspectrals = await prisma.metricaEspectral.findMany()
    * ```
    */
  get metricaEspectral(): Prisma.MetricaEspectralDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.resultado`: Exposes CRUD operations for the **Resultado** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Resultados
    * const resultados = await prisma.resultado.findMany()
    * ```
    */
  get resultado(): Prisma.ResultadoDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.configuracion`: Exposes CRUD operations for the **Configuracion** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Configuracions
    * const configuracions = await prisma.configuracion.findMany()
    * ```
    */
  get configuracion(): Prisma.ConfiguracionDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 6.16.3
   * Query Engine version: bb420e667c1820a8c05a38023385f6cc7ef8e83a
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    Sesion: 'Sesion',
    EventoOcular: 'EventoOcular',
    MetricaEspectral: 'MetricaEspectral',
    Resultado: 'Resultado',
    Configuracion: 'Configuracion'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "sesion" | "eventoOcular" | "metricaEspectral" | "resultado" | "configuracion"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      Sesion: {
        payload: Prisma.$SesionPayload<ExtArgs>
        fields: Prisma.SesionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SesionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SesionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          findFirst: {
            args: Prisma.SesionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SesionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          findMany: {
            args: Prisma.SesionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>[]
          }
          create: {
            args: Prisma.SesionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          createMany: {
            args: Prisma.SesionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SesionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>[]
          }
          delete: {
            args: Prisma.SesionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          update: {
            args: Prisma.SesionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          deleteMany: {
            args: Prisma.SesionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SesionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SesionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>[]
          }
          upsert: {
            args: Prisma.SesionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SesionPayload>
          }
          aggregate: {
            args: Prisma.SesionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSesion>
          }
          groupBy: {
            args: Prisma.SesionGroupByArgs<ExtArgs>
            result: $Utils.Optional<SesionGroupByOutputType>[]
          }
          count: {
            args: Prisma.SesionCountArgs<ExtArgs>
            result: $Utils.Optional<SesionCountAggregateOutputType> | number
          }
        }
      }
      EventoOcular: {
        payload: Prisma.$EventoOcularPayload<ExtArgs>
        fields: Prisma.EventoOcularFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EventoOcularFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EventoOcularFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          findFirst: {
            args: Prisma.EventoOcularFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EventoOcularFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          findMany: {
            args: Prisma.EventoOcularFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>[]
          }
          create: {
            args: Prisma.EventoOcularCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          createMany: {
            args: Prisma.EventoOcularCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EventoOcularCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>[]
          }
          delete: {
            args: Prisma.EventoOcularDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          update: {
            args: Prisma.EventoOcularUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          deleteMany: {
            args: Prisma.EventoOcularDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EventoOcularUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EventoOcularUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>[]
          }
          upsert: {
            args: Prisma.EventoOcularUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventoOcularPayload>
          }
          aggregate: {
            args: Prisma.EventoOcularAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEventoOcular>
          }
          groupBy: {
            args: Prisma.EventoOcularGroupByArgs<ExtArgs>
            result: $Utils.Optional<EventoOcularGroupByOutputType>[]
          }
          count: {
            args: Prisma.EventoOcularCountArgs<ExtArgs>
            result: $Utils.Optional<EventoOcularCountAggregateOutputType> | number
          }
        }
      }
      MetricaEspectral: {
        payload: Prisma.$MetricaEspectralPayload<ExtArgs>
        fields: Prisma.MetricaEspectralFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MetricaEspectralFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MetricaEspectralFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          findFirst: {
            args: Prisma.MetricaEspectralFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MetricaEspectralFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          findMany: {
            args: Prisma.MetricaEspectralFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>[]
          }
          create: {
            args: Prisma.MetricaEspectralCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          createMany: {
            args: Prisma.MetricaEspectralCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MetricaEspectralCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>[]
          }
          delete: {
            args: Prisma.MetricaEspectralDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          update: {
            args: Prisma.MetricaEspectralUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          deleteMany: {
            args: Prisma.MetricaEspectralDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MetricaEspectralUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.MetricaEspectralUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>[]
          }
          upsert: {
            args: Prisma.MetricaEspectralUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MetricaEspectralPayload>
          }
          aggregate: {
            args: Prisma.MetricaEspectralAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMetricaEspectral>
          }
          groupBy: {
            args: Prisma.MetricaEspectralGroupByArgs<ExtArgs>
            result: $Utils.Optional<MetricaEspectralGroupByOutputType>[]
          }
          count: {
            args: Prisma.MetricaEspectralCountArgs<ExtArgs>
            result: $Utils.Optional<MetricaEspectralCountAggregateOutputType> | number
          }
        }
      }
      Resultado: {
        payload: Prisma.$ResultadoPayload<ExtArgs>
        fields: Prisma.ResultadoFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ResultadoFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ResultadoFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          findFirst: {
            args: Prisma.ResultadoFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ResultadoFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          findMany: {
            args: Prisma.ResultadoFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>[]
          }
          create: {
            args: Prisma.ResultadoCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          createMany: {
            args: Prisma.ResultadoCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ResultadoCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>[]
          }
          delete: {
            args: Prisma.ResultadoDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          update: {
            args: Prisma.ResultadoUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          deleteMany: {
            args: Prisma.ResultadoDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ResultadoUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ResultadoUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>[]
          }
          upsert: {
            args: Prisma.ResultadoUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ResultadoPayload>
          }
          aggregate: {
            args: Prisma.ResultadoAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateResultado>
          }
          groupBy: {
            args: Prisma.ResultadoGroupByArgs<ExtArgs>
            result: $Utils.Optional<ResultadoGroupByOutputType>[]
          }
          count: {
            args: Prisma.ResultadoCountArgs<ExtArgs>
            result: $Utils.Optional<ResultadoCountAggregateOutputType> | number
          }
        }
      }
      Configuracion: {
        payload: Prisma.$ConfiguracionPayload<ExtArgs>
        fields: Prisma.ConfiguracionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ConfiguracionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ConfiguracionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          findFirst: {
            args: Prisma.ConfiguracionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ConfiguracionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          findMany: {
            args: Prisma.ConfiguracionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>[]
          }
          create: {
            args: Prisma.ConfiguracionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          createMany: {
            args: Prisma.ConfiguracionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ConfiguracionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>[]
          }
          delete: {
            args: Prisma.ConfiguracionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          update: {
            args: Prisma.ConfiguracionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          deleteMany: {
            args: Prisma.ConfiguracionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ConfiguracionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ConfiguracionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>[]
          }
          upsert: {
            args: Prisma.ConfiguracionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ConfiguracionPayload>
          }
          aggregate: {
            args: Prisma.ConfiguracionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateConfiguracion>
          }
          groupBy: {
            args: Prisma.ConfiguracionGroupByArgs<ExtArgs>
            result: $Utils.Optional<ConfiguracionGroupByOutputType>[]
          }
          count: {
            args: Prisma.ConfiguracionCountArgs<ExtArgs>
            result: $Utils.Optional<ConfiguracionCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory | null
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
  }
  export type GlobalOmitConfig = {
    sesion?: SesionOmit
    eventoOcular?: EventoOcularOmit
    metricaEspectral?: MetricaEspectralOmit
    resultado?: ResultadoOmit
    configuracion?: ConfiguracionOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type SesionCountOutputType
   */

  export type SesionCountOutputType = {
    eventos: number
    metricas: number
  }

  export type SesionCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    eventos?: boolean | SesionCountOutputTypeCountEventosArgs
    metricas?: boolean | SesionCountOutputTypeCountMetricasArgs
  }

  // Custom InputTypes
  /**
   * SesionCountOutputType without action
   */
  export type SesionCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SesionCountOutputType
     */
    select?: SesionCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * SesionCountOutputType without action
   */
  export type SesionCountOutputTypeCountEventosArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventoOcularWhereInput
  }

  /**
   * SesionCountOutputType without action
   */
  export type SesionCountOutputTypeCountMetricasArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MetricaEspectralWhereInput
  }


  /**
   * Models
   */

  /**
   * Model Sesion
   */

  export type AggregateSesion = {
    _count: SesionCountAggregateOutputType | null
    _avg: SesionAvgAggregateOutputType | null
    _sum: SesionSumAggregateOutputType | null
    _min: SesionMinAggregateOutputType | null
    _max: SesionMaxAggregateOutputType | null
  }

  export type SesionAvgAggregateOutputType = {
    id: number | null
    notchHz: number | null
    pasabandaMin: number | null
    pasabandaMax: number | null
    umbralConfianza: number | null
    retardoMs: number | null
  }

  export type SesionSumAggregateOutputType = {
    id: number | null
    notchHz: number | null
    pasabandaMin: number | null
    pasabandaMax: number | null
    umbralConfianza: number | null
    retardoMs: number | null
  }

  export type SesionMinAggregateOutputType = {
    id: number | null
    fechaInicio: Date | null
    fechaFin: Date | null
    sujeto: string | null
    modoEntrada: string | null
    notchHz: number | null
    pasabandaMin: number | null
    pasabandaMax: number | null
    umbralConfianza: number | null
    retardoMs: number | null
    nombre: string | null
    notas: string | null
    guardada: boolean | null
  }

  export type SesionMaxAggregateOutputType = {
    id: number | null
    fechaInicio: Date | null
    fechaFin: Date | null
    sujeto: string | null
    modoEntrada: string | null
    notchHz: number | null
    pasabandaMin: number | null
    pasabandaMax: number | null
    umbralConfianza: number | null
    retardoMs: number | null
    nombre: string | null
    notas: string | null
    guardada: boolean | null
  }

  export type SesionCountAggregateOutputType = {
    id: number
    fechaInicio: number
    fechaFin: number
    sujeto: number
    modoEntrada: number
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: number
    notas: number
    guardada: number
    _all: number
  }


  export type SesionAvgAggregateInputType = {
    id?: true
    notchHz?: true
    pasabandaMin?: true
    pasabandaMax?: true
    umbralConfianza?: true
    retardoMs?: true
  }

  export type SesionSumAggregateInputType = {
    id?: true
    notchHz?: true
    pasabandaMin?: true
    pasabandaMax?: true
    umbralConfianza?: true
    retardoMs?: true
  }

  export type SesionMinAggregateInputType = {
    id?: true
    fechaInicio?: true
    fechaFin?: true
    sujeto?: true
    modoEntrada?: true
    notchHz?: true
    pasabandaMin?: true
    pasabandaMax?: true
    umbralConfianza?: true
    retardoMs?: true
    nombre?: true
    notas?: true
    guardada?: true
  }

  export type SesionMaxAggregateInputType = {
    id?: true
    fechaInicio?: true
    fechaFin?: true
    sujeto?: true
    modoEntrada?: true
    notchHz?: true
    pasabandaMin?: true
    pasabandaMax?: true
    umbralConfianza?: true
    retardoMs?: true
    nombre?: true
    notas?: true
    guardada?: true
  }

  export type SesionCountAggregateInputType = {
    id?: true
    fechaInicio?: true
    fechaFin?: true
    sujeto?: true
    modoEntrada?: true
    notchHz?: true
    pasabandaMin?: true
    pasabandaMax?: true
    umbralConfianza?: true
    retardoMs?: true
    nombre?: true
    notas?: true
    guardada?: true
    _all?: true
  }

  export type SesionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Sesion to aggregate.
     */
    where?: SesionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sesions to fetch.
     */
    orderBy?: SesionOrderByWithRelationInput | SesionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SesionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sesions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sesions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Sesions
    **/
    _count?: true | SesionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SesionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SesionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SesionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SesionMaxAggregateInputType
  }

  export type GetSesionAggregateType<T extends SesionAggregateArgs> = {
        [P in keyof T & keyof AggregateSesion]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSesion[P]>
      : GetScalarType<T[P], AggregateSesion[P]>
  }




  export type SesionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SesionWhereInput
    orderBy?: SesionOrderByWithAggregationInput | SesionOrderByWithAggregationInput[]
    by: SesionScalarFieldEnum[] | SesionScalarFieldEnum
    having?: SesionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SesionCountAggregateInputType | true
    _avg?: SesionAvgAggregateInputType
    _sum?: SesionSumAggregateInputType
    _min?: SesionMinAggregateInputType
    _max?: SesionMaxAggregateInputType
  }

  export type SesionGroupByOutputType = {
    id: number
    fechaInicio: Date
    fechaFin: Date | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas: string | null
    guardada: boolean
    _count: SesionCountAggregateOutputType | null
    _avg: SesionAvgAggregateOutputType | null
    _sum: SesionSumAggregateOutputType | null
    _min: SesionMinAggregateOutputType | null
    _max: SesionMaxAggregateOutputType | null
  }

  type GetSesionGroupByPayload<T extends SesionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SesionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SesionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SesionGroupByOutputType[P]>
            : GetScalarType<T[P], SesionGroupByOutputType[P]>
        }
      >
    >


  export type SesionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    fechaInicio?: boolean
    fechaFin?: boolean
    sujeto?: boolean
    modoEntrada?: boolean
    notchHz?: boolean
    pasabandaMin?: boolean
    pasabandaMax?: boolean
    umbralConfianza?: boolean
    retardoMs?: boolean
    nombre?: boolean
    notas?: boolean
    guardada?: boolean
    eventos?: boolean | Sesion$eventosArgs<ExtArgs>
    metricas?: boolean | Sesion$metricasArgs<ExtArgs>
    resultado?: boolean | Sesion$resultadoArgs<ExtArgs>
    _count?: boolean | SesionCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["sesion"]>

  export type SesionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    fechaInicio?: boolean
    fechaFin?: boolean
    sujeto?: boolean
    modoEntrada?: boolean
    notchHz?: boolean
    pasabandaMin?: boolean
    pasabandaMax?: boolean
    umbralConfianza?: boolean
    retardoMs?: boolean
    nombre?: boolean
    notas?: boolean
    guardada?: boolean
  }, ExtArgs["result"]["sesion"]>

  export type SesionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    fechaInicio?: boolean
    fechaFin?: boolean
    sujeto?: boolean
    modoEntrada?: boolean
    notchHz?: boolean
    pasabandaMin?: boolean
    pasabandaMax?: boolean
    umbralConfianza?: boolean
    retardoMs?: boolean
    nombre?: boolean
    notas?: boolean
    guardada?: boolean
  }, ExtArgs["result"]["sesion"]>

  export type SesionSelectScalar = {
    id?: boolean
    fechaInicio?: boolean
    fechaFin?: boolean
    sujeto?: boolean
    modoEntrada?: boolean
    notchHz?: boolean
    pasabandaMin?: boolean
    pasabandaMax?: boolean
    umbralConfianza?: boolean
    retardoMs?: boolean
    nombre?: boolean
    notas?: boolean
    guardada?: boolean
  }

  export type SesionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "fechaInicio" | "fechaFin" | "sujeto" | "modoEntrada" | "notchHz" | "pasabandaMin" | "pasabandaMax" | "umbralConfianza" | "retardoMs" | "nombre" | "notas" | "guardada", ExtArgs["result"]["sesion"]>
  export type SesionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    eventos?: boolean | Sesion$eventosArgs<ExtArgs>
    metricas?: boolean | Sesion$metricasArgs<ExtArgs>
    resultado?: boolean | Sesion$resultadoArgs<ExtArgs>
    _count?: boolean | SesionCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type SesionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type SesionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $SesionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Sesion"
    objects: {
      eventos: Prisma.$EventoOcularPayload<ExtArgs>[]
      metricas: Prisma.$MetricaEspectralPayload<ExtArgs>[]
      resultado: Prisma.$ResultadoPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      fechaInicio: Date
      fechaFin: Date | null
      sujeto: string
      modoEntrada: string
      notchHz: number
      pasabandaMin: number
      pasabandaMax: number
      umbralConfianza: number
      retardoMs: number
      nombre: string
      notas: string | null
      guardada: boolean
    }, ExtArgs["result"]["sesion"]>
    composites: {}
  }

  type SesionGetPayload<S extends boolean | null | undefined | SesionDefaultArgs> = $Result.GetResult<Prisma.$SesionPayload, S>

  type SesionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SesionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SesionCountAggregateInputType | true
    }

  export interface SesionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Sesion'], meta: { name: 'Sesion' } }
    /**
     * Find zero or one Sesion that matches the filter.
     * @param {SesionFindUniqueArgs} args - Arguments to find a Sesion
     * @example
     * // Get one Sesion
     * const sesion = await prisma.sesion.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SesionFindUniqueArgs>(args: SelectSubset<T, SesionFindUniqueArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Sesion that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SesionFindUniqueOrThrowArgs} args - Arguments to find a Sesion
     * @example
     * // Get one Sesion
     * const sesion = await prisma.sesion.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SesionFindUniqueOrThrowArgs>(args: SelectSubset<T, SesionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Sesion that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionFindFirstArgs} args - Arguments to find a Sesion
     * @example
     * // Get one Sesion
     * const sesion = await prisma.sesion.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SesionFindFirstArgs>(args?: SelectSubset<T, SesionFindFirstArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Sesion that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionFindFirstOrThrowArgs} args - Arguments to find a Sesion
     * @example
     * // Get one Sesion
     * const sesion = await prisma.sesion.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SesionFindFirstOrThrowArgs>(args?: SelectSubset<T, SesionFindFirstOrThrowArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Sesions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Sesions
     * const sesions = await prisma.sesion.findMany()
     * 
     * // Get first 10 Sesions
     * const sesions = await prisma.sesion.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const sesionWithIdOnly = await prisma.sesion.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SesionFindManyArgs>(args?: SelectSubset<T, SesionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Sesion.
     * @param {SesionCreateArgs} args - Arguments to create a Sesion.
     * @example
     * // Create one Sesion
     * const Sesion = await prisma.sesion.create({
     *   data: {
     *     // ... data to create a Sesion
     *   }
     * })
     * 
     */
    create<T extends SesionCreateArgs>(args: SelectSubset<T, SesionCreateArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Sesions.
     * @param {SesionCreateManyArgs} args - Arguments to create many Sesions.
     * @example
     * // Create many Sesions
     * const sesion = await prisma.sesion.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SesionCreateManyArgs>(args?: SelectSubset<T, SesionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Sesions and returns the data saved in the database.
     * @param {SesionCreateManyAndReturnArgs} args - Arguments to create many Sesions.
     * @example
     * // Create many Sesions
     * const sesion = await prisma.sesion.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Sesions and only return the `id`
     * const sesionWithIdOnly = await prisma.sesion.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SesionCreateManyAndReturnArgs>(args?: SelectSubset<T, SesionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Sesion.
     * @param {SesionDeleteArgs} args - Arguments to delete one Sesion.
     * @example
     * // Delete one Sesion
     * const Sesion = await prisma.sesion.delete({
     *   where: {
     *     // ... filter to delete one Sesion
     *   }
     * })
     * 
     */
    delete<T extends SesionDeleteArgs>(args: SelectSubset<T, SesionDeleteArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Sesion.
     * @param {SesionUpdateArgs} args - Arguments to update one Sesion.
     * @example
     * // Update one Sesion
     * const sesion = await prisma.sesion.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SesionUpdateArgs>(args: SelectSubset<T, SesionUpdateArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Sesions.
     * @param {SesionDeleteManyArgs} args - Arguments to filter Sesions to delete.
     * @example
     * // Delete a few Sesions
     * const { count } = await prisma.sesion.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SesionDeleteManyArgs>(args?: SelectSubset<T, SesionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sesions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Sesions
     * const sesion = await prisma.sesion.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SesionUpdateManyArgs>(args: SelectSubset<T, SesionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sesions and returns the data updated in the database.
     * @param {SesionUpdateManyAndReturnArgs} args - Arguments to update many Sesions.
     * @example
     * // Update many Sesions
     * const sesion = await prisma.sesion.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Sesions and only return the `id`
     * const sesionWithIdOnly = await prisma.sesion.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends SesionUpdateManyAndReturnArgs>(args: SelectSubset<T, SesionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Sesion.
     * @param {SesionUpsertArgs} args - Arguments to update or create a Sesion.
     * @example
     * // Update or create a Sesion
     * const sesion = await prisma.sesion.upsert({
     *   create: {
     *     // ... data to create a Sesion
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Sesion we want to update
     *   }
     * })
     */
    upsert<T extends SesionUpsertArgs>(args: SelectSubset<T, SesionUpsertArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Sesions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionCountArgs} args - Arguments to filter Sesions to count.
     * @example
     * // Count the number of Sesions
     * const count = await prisma.sesion.count({
     *   where: {
     *     // ... the filter for the Sesions we want to count
     *   }
     * })
    **/
    count<T extends SesionCountArgs>(
      args?: Subset<T, SesionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SesionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Sesion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SesionAggregateArgs>(args: Subset<T, SesionAggregateArgs>): Prisma.PrismaPromise<GetSesionAggregateType<T>>

    /**
     * Group by Sesion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SesionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SesionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SesionGroupByArgs['orderBy'] }
        : { orderBy?: SesionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SesionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSesionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Sesion model
   */
  readonly fields: SesionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Sesion.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SesionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    eventos<T extends Sesion$eventosArgs<ExtArgs> = {}>(args?: Subset<T, Sesion$eventosArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    metricas<T extends Sesion$metricasArgs<ExtArgs> = {}>(args?: Subset<T, Sesion$metricasArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    resultado<T extends Sesion$resultadoArgs<ExtArgs> = {}>(args?: Subset<T, Sesion$resultadoArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Sesion model
   */
  interface SesionFieldRefs {
    readonly id: FieldRef<"Sesion", 'Int'>
    readonly fechaInicio: FieldRef<"Sesion", 'DateTime'>
    readonly fechaFin: FieldRef<"Sesion", 'DateTime'>
    readonly sujeto: FieldRef<"Sesion", 'String'>
    readonly modoEntrada: FieldRef<"Sesion", 'String'>
    readonly notchHz: FieldRef<"Sesion", 'Int'>
    readonly pasabandaMin: FieldRef<"Sesion", 'Float'>
    readonly pasabandaMax: FieldRef<"Sesion", 'Float'>
    readonly umbralConfianza: FieldRef<"Sesion", 'Float'>
    readonly retardoMs: FieldRef<"Sesion", 'Int'>
    readonly nombre: FieldRef<"Sesion", 'String'>
    readonly notas: FieldRef<"Sesion", 'String'>
    readonly guardada: FieldRef<"Sesion", 'Boolean'>
  }
    

  // Custom InputTypes
  /**
   * Sesion findUnique
   */
  export type SesionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter, which Sesion to fetch.
     */
    where: SesionWhereUniqueInput
  }

  /**
   * Sesion findUniqueOrThrow
   */
  export type SesionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter, which Sesion to fetch.
     */
    where: SesionWhereUniqueInput
  }

  /**
   * Sesion findFirst
   */
  export type SesionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter, which Sesion to fetch.
     */
    where?: SesionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sesions to fetch.
     */
    orderBy?: SesionOrderByWithRelationInput | SesionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sesions.
     */
    cursor?: SesionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sesions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sesions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sesions.
     */
    distinct?: SesionScalarFieldEnum | SesionScalarFieldEnum[]
  }

  /**
   * Sesion findFirstOrThrow
   */
  export type SesionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter, which Sesion to fetch.
     */
    where?: SesionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sesions to fetch.
     */
    orderBy?: SesionOrderByWithRelationInput | SesionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sesions.
     */
    cursor?: SesionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sesions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sesions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sesions.
     */
    distinct?: SesionScalarFieldEnum | SesionScalarFieldEnum[]
  }

  /**
   * Sesion findMany
   */
  export type SesionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter, which Sesions to fetch.
     */
    where?: SesionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sesions to fetch.
     */
    orderBy?: SesionOrderByWithRelationInput | SesionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Sesions.
     */
    cursor?: SesionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sesions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sesions.
     */
    skip?: number
    distinct?: SesionScalarFieldEnum | SesionScalarFieldEnum[]
  }

  /**
   * Sesion create
   */
  export type SesionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * The data needed to create a Sesion.
     */
    data: XOR<SesionCreateInput, SesionUncheckedCreateInput>
  }

  /**
   * Sesion createMany
   */
  export type SesionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Sesions.
     */
    data: SesionCreateManyInput | SesionCreateManyInput[]
  }

  /**
   * Sesion createManyAndReturn
   */
  export type SesionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * The data used to create many Sesions.
     */
    data: SesionCreateManyInput | SesionCreateManyInput[]
  }

  /**
   * Sesion update
   */
  export type SesionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * The data needed to update a Sesion.
     */
    data: XOR<SesionUpdateInput, SesionUncheckedUpdateInput>
    /**
     * Choose, which Sesion to update.
     */
    where: SesionWhereUniqueInput
  }

  /**
   * Sesion updateMany
   */
  export type SesionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Sesions.
     */
    data: XOR<SesionUpdateManyMutationInput, SesionUncheckedUpdateManyInput>
    /**
     * Filter which Sesions to update
     */
    where?: SesionWhereInput
    /**
     * Limit how many Sesions to update.
     */
    limit?: number
  }

  /**
   * Sesion updateManyAndReturn
   */
  export type SesionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * The data used to update Sesions.
     */
    data: XOR<SesionUpdateManyMutationInput, SesionUncheckedUpdateManyInput>
    /**
     * Filter which Sesions to update
     */
    where?: SesionWhereInput
    /**
     * Limit how many Sesions to update.
     */
    limit?: number
  }

  /**
   * Sesion upsert
   */
  export type SesionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * The filter to search for the Sesion to update in case it exists.
     */
    where: SesionWhereUniqueInput
    /**
     * In case the Sesion found by the `where` argument doesn't exist, create a new Sesion with this data.
     */
    create: XOR<SesionCreateInput, SesionUncheckedCreateInput>
    /**
     * In case the Sesion was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SesionUpdateInput, SesionUncheckedUpdateInput>
  }

  /**
   * Sesion delete
   */
  export type SesionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
    /**
     * Filter which Sesion to delete.
     */
    where: SesionWhereUniqueInput
  }

  /**
   * Sesion deleteMany
   */
  export type SesionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Sesions to delete
     */
    where?: SesionWhereInput
    /**
     * Limit how many Sesions to delete.
     */
    limit?: number
  }

  /**
   * Sesion.eventos
   */
  export type Sesion$eventosArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    where?: EventoOcularWhereInput
    orderBy?: EventoOcularOrderByWithRelationInput | EventoOcularOrderByWithRelationInput[]
    cursor?: EventoOcularWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EventoOcularScalarFieldEnum | EventoOcularScalarFieldEnum[]
  }

  /**
   * Sesion.metricas
   */
  export type Sesion$metricasArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    where?: MetricaEspectralWhereInput
    orderBy?: MetricaEspectralOrderByWithRelationInput | MetricaEspectralOrderByWithRelationInput[]
    cursor?: MetricaEspectralWhereUniqueInput
    take?: number
    skip?: number
    distinct?: MetricaEspectralScalarFieldEnum | MetricaEspectralScalarFieldEnum[]
  }

  /**
   * Sesion.resultado
   */
  export type Sesion$resultadoArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    where?: ResultadoWhereInput
  }

  /**
   * Sesion without action
   */
  export type SesionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Sesion
     */
    select?: SesionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Sesion
     */
    omit?: SesionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SesionInclude<ExtArgs> | null
  }


  /**
   * Model EventoOcular
   */

  export type AggregateEventoOcular = {
    _count: EventoOcularCountAggregateOutputType | null
    _avg: EventoOcularAvgAggregateOutputType | null
    _sum: EventoOcularSumAggregateOutputType | null
    _min: EventoOcularMinAggregateOutputType | null
    _max: EventoOcularMaxAggregateOutputType | null
  }

  export type EventoOcularAvgAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    confianza: number | null
    earValor: number | null
  }

  export type EventoOcularSumAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    confianza: number | null
    earValor: number | null
  }

  export type EventoOcularMinAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    estado: string | null
    confianza: number | null
    earValor: number | null
  }

  export type EventoOcularMaxAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    estado: string | null
    confianza: number | null
    earValor: number | null
  }

  export type EventoOcularCountAggregateOutputType = {
    id: number
    sesionId: number
    marcaTiempo: number
    estado: number
    confianza: number
    earValor: number
    _all: number
  }


  export type EventoOcularAvgAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    confianza?: true
    earValor?: true
  }

  export type EventoOcularSumAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    confianza?: true
    earValor?: true
  }

  export type EventoOcularMinAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    confianza?: true
    earValor?: true
  }

  export type EventoOcularMaxAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    confianza?: true
    earValor?: true
  }

  export type EventoOcularCountAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    confianza?: true
    earValor?: true
    _all?: true
  }

  export type EventoOcularAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventoOcular to aggregate.
     */
    where?: EventoOcularWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventoOculars to fetch.
     */
    orderBy?: EventoOcularOrderByWithRelationInput | EventoOcularOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EventoOcularWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventoOculars from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventoOculars.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EventoOculars
    **/
    _count?: true | EventoOcularCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: EventoOcularAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: EventoOcularSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EventoOcularMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EventoOcularMaxAggregateInputType
  }

  export type GetEventoOcularAggregateType<T extends EventoOcularAggregateArgs> = {
        [P in keyof T & keyof AggregateEventoOcular]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEventoOcular[P]>
      : GetScalarType<T[P], AggregateEventoOcular[P]>
  }




  export type EventoOcularGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventoOcularWhereInput
    orderBy?: EventoOcularOrderByWithAggregationInput | EventoOcularOrderByWithAggregationInput[]
    by: EventoOcularScalarFieldEnum[] | EventoOcularScalarFieldEnum
    having?: EventoOcularScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EventoOcularCountAggregateInputType | true
    _avg?: EventoOcularAvgAggregateInputType
    _sum?: EventoOcularSumAggregateInputType
    _min?: EventoOcularMinAggregateInputType
    _max?: EventoOcularMaxAggregateInputType
  }

  export type EventoOcularGroupByOutputType = {
    id: number
    sesionId: number
    marcaTiempo: number
    estado: string
    confianza: number | null
    earValor: number | null
    _count: EventoOcularCountAggregateOutputType | null
    _avg: EventoOcularAvgAggregateOutputType | null
    _sum: EventoOcularSumAggregateOutputType | null
    _min: EventoOcularMinAggregateOutputType | null
    _max: EventoOcularMaxAggregateOutputType | null
  }

  type GetEventoOcularGroupByPayload<T extends EventoOcularGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EventoOcularGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EventoOcularGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EventoOcularGroupByOutputType[P]>
            : GetScalarType<T[P], EventoOcularGroupByOutputType[P]>
        }
      >
    >


  export type EventoOcularSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    confianza?: boolean
    earValor?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventoOcular"]>

  export type EventoOcularSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    confianza?: boolean
    earValor?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventoOcular"]>

  export type EventoOcularSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    confianza?: boolean
    earValor?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventoOcular"]>

  export type EventoOcularSelectScalar = {
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    confianza?: boolean
    earValor?: boolean
  }

  export type EventoOcularOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "sesionId" | "marcaTiempo" | "estado" | "confianza" | "earValor", ExtArgs["result"]["eventoOcular"]>
  export type EventoOcularInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type EventoOcularIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type EventoOcularIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }

  export type $EventoOcularPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EventoOcular"
    objects: {
      sesion: Prisma.$SesionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      sesionId: number
      marcaTiempo: number
      estado: string
      confianza: number | null
      earValor: number | null
    }, ExtArgs["result"]["eventoOcular"]>
    composites: {}
  }

  type EventoOcularGetPayload<S extends boolean | null | undefined | EventoOcularDefaultArgs> = $Result.GetResult<Prisma.$EventoOcularPayload, S>

  type EventoOcularCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EventoOcularFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EventoOcularCountAggregateInputType | true
    }

  export interface EventoOcularDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EventoOcular'], meta: { name: 'EventoOcular' } }
    /**
     * Find zero or one EventoOcular that matches the filter.
     * @param {EventoOcularFindUniqueArgs} args - Arguments to find a EventoOcular
     * @example
     * // Get one EventoOcular
     * const eventoOcular = await prisma.eventoOcular.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EventoOcularFindUniqueArgs>(args: SelectSubset<T, EventoOcularFindUniqueArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EventoOcular that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EventoOcularFindUniqueOrThrowArgs} args - Arguments to find a EventoOcular
     * @example
     * // Get one EventoOcular
     * const eventoOcular = await prisma.eventoOcular.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EventoOcularFindUniqueOrThrowArgs>(args: SelectSubset<T, EventoOcularFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventoOcular that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularFindFirstArgs} args - Arguments to find a EventoOcular
     * @example
     * // Get one EventoOcular
     * const eventoOcular = await prisma.eventoOcular.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EventoOcularFindFirstArgs>(args?: SelectSubset<T, EventoOcularFindFirstArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventoOcular that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularFindFirstOrThrowArgs} args - Arguments to find a EventoOcular
     * @example
     * // Get one EventoOcular
     * const eventoOcular = await prisma.eventoOcular.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EventoOcularFindFirstOrThrowArgs>(args?: SelectSubset<T, EventoOcularFindFirstOrThrowArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EventoOculars that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EventoOculars
     * const eventoOculars = await prisma.eventoOcular.findMany()
     * 
     * // Get first 10 EventoOculars
     * const eventoOculars = await prisma.eventoOcular.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const eventoOcularWithIdOnly = await prisma.eventoOcular.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EventoOcularFindManyArgs>(args?: SelectSubset<T, EventoOcularFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EventoOcular.
     * @param {EventoOcularCreateArgs} args - Arguments to create a EventoOcular.
     * @example
     * // Create one EventoOcular
     * const EventoOcular = await prisma.eventoOcular.create({
     *   data: {
     *     // ... data to create a EventoOcular
     *   }
     * })
     * 
     */
    create<T extends EventoOcularCreateArgs>(args: SelectSubset<T, EventoOcularCreateArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EventoOculars.
     * @param {EventoOcularCreateManyArgs} args - Arguments to create many EventoOculars.
     * @example
     * // Create many EventoOculars
     * const eventoOcular = await prisma.eventoOcular.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EventoOcularCreateManyArgs>(args?: SelectSubset<T, EventoOcularCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EventoOculars and returns the data saved in the database.
     * @param {EventoOcularCreateManyAndReturnArgs} args - Arguments to create many EventoOculars.
     * @example
     * // Create many EventoOculars
     * const eventoOcular = await prisma.eventoOcular.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EventoOculars and only return the `id`
     * const eventoOcularWithIdOnly = await prisma.eventoOcular.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EventoOcularCreateManyAndReturnArgs>(args?: SelectSubset<T, EventoOcularCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EventoOcular.
     * @param {EventoOcularDeleteArgs} args - Arguments to delete one EventoOcular.
     * @example
     * // Delete one EventoOcular
     * const EventoOcular = await prisma.eventoOcular.delete({
     *   where: {
     *     // ... filter to delete one EventoOcular
     *   }
     * })
     * 
     */
    delete<T extends EventoOcularDeleteArgs>(args: SelectSubset<T, EventoOcularDeleteArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EventoOcular.
     * @param {EventoOcularUpdateArgs} args - Arguments to update one EventoOcular.
     * @example
     * // Update one EventoOcular
     * const eventoOcular = await prisma.eventoOcular.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EventoOcularUpdateArgs>(args: SelectSubset<T, EventoOcularUpdateArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EventoOculars.
     * @param {EventoOcularDeleteManyArgs} args - Arguments to filter EventoOculars to delete.
     * @example
     * // Delete a few EventoOculars
     * const { count } = await prisma.eventoOcular.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EventoOcularDeleteManyArgs>(args?: SelectSubset<T, EventoOcularDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventoOculars.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EventoOculars
     * const eventoOcular = await prisma.eventoOcular.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EventoOcularUpdateManyArgs>(args: SelectSubset<T, EventoOcularUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventoOculars and returns the data updated in the database.
     * @param {EventoOcularUpdateManyAndReturnArgs} args - Arguments to update many EventoOculars.
     * @example
     * // Update many EventoOculars
     * const eventoOcular = await prisma.eventoOcular.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EventoOculars and only return the `id`
     * const eventoOcularWithIdOnly = await prisma.eventoOcular.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends EventoOcularUpdateManyAndReturnArgs>(args: SelectSubset<T, EventoOcularUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EventoOcular.
     * @param {EventoOcularUpsertArgs} args - Arguments to update or create a EventoOcular.
     * @example
     * // Update or create a EventoOcular
     * const eventoOcular = await prisma.eventoOcular.upsert({
     *   create: {
     *     // ... data to create a EventoOcular
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EventoOcular we want to update
     *   }
     * })
     */
    upsert<T extends EventoOcularUpsertArgs>(args: SelectSubset<T, EventoOcularUpsertArgs<ExtArgs>>): Prisma__EventoOcularClient<$Result.GetResult<Prisma.$EventoOcularPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EventoOculars.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularCountArgs} args - Arguments to filter EventoOculars to count.
     * @example
     * // Count the number of EventoOculars
     * const count = await prisma.eventoOcular.count({
     *   where: {
     *     // ... the filter for the EventoOculars we want to count
     *   }
     * })
    **/
    count<T extends EventoOcularCountArgs>(
      args?: Subset<T, EventoOcularCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EventoOcularCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EventoOcular.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends EventoOcularAggregateArgs>(args: Subset<T, EventoOcularAggregateArgs>): Prisma.PrismaPromise<GetEventoOcularAggregateType<T>>

    /**
     * Group by EventoOcular.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventoOcularGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends EventoOcularGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EventoOcularGroupByArgs['orderBy'] }
        : { orderBy?: EventoOcularGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, EventoOcularGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEventoOcularGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EventoOcular model
   */
  readonly fields: EventoOcularFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EventoOcular.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EventoOcularClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    sesion<T extends SesionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SesionDefaultArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the EventoOcular model
   */
  interface EventoOcularFieldRefs {
    readonly id: FieldRef<"EventoOcular", 'Int'>
    readonly sesionId: FieldRef<"EventoOcular", 'Int'>
    readonly marcaTiempo: FieldRef<"EventoOcular", 'Float'>
    readonly estado: FieldRef<"EventoOcular", 'String'>
    readonly confianza: FieldRef<"EventoOcular", 'Float'>
    readonly earValor: FieldRef<"EventoOcular", 'Float'>
  }
    

  // Custom InputTypes
  /**
   * EventoOcular findUnique
   */
  export type EventoOcularFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter, which EventoOcular to fetch.
     */
    where: EventoOcularWhereUniqueInput
  }

  /**
   * EventoOcular findUniqueOrThrow
   */
  export type EventoOcularFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter, which EventoOcular to fetch.
     */
    where: EventoOcularWhereUniqueInput
  }

  /**
   * EventoOcular findFirst
   */
  export type EventoOcularFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter, which EventoOcular to fetch.
     */
    where?: EventoOcularWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventoOculars to fetch.
     */
    orderBy?: EventoOcularOrderByWithRelationInput | EventoOcularOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventoOculars.
     */
    cursor?: EventoOcularWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventoOculars from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventoOculars.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventoOculars.
     */
    distinct?: EventoOcularScalarFieldEnum | EventoOcularScalarFieldEnum[]
  }

  /**
   * EventoOcular findFirstOrThrow
   */
  export type EventoOcularFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter, which EventoOcular to fetch.
     */
    where?: EventoOcularWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventoOculars to fetch.
     */
    orderBy?: EventoOcularOrderByWithRelationInput | EventoOcularOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventoOculars.
     */
    cursor?: EventoOcularWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventoOculars from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventoOculars.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventoOculars.
     */
    distinct?: EventoOcularScalarFieldEnum | EventoOcularScalarFieldEnum[]
  }

  /**
   * EventoOcular findMany
   */
  export type EventoOcularFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter, which EventoOculars to fetch.
     */
    where?: EventoOcularWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventoOculars to fetch.
     */
    orderBy?: EventoOcularOrderByWithRelationInput | EventoOcularOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EventoOculars.
     */
    cursor?: EventoOcularWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventoOculars from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventoOculars.
     */
    skip?: number
    distinct?: EventoOcularScalarFieldEnum | EventoOcularScalarFieldEnum[]
  }

  /**
   * EventoOcular create
   */
  export type EventoOcularCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * The data needed to create a EventoOcular.
     */
    data: XOR<EventoOcularCreateInput, EventoOcularUncheckedCreateInput>
  }

  /**
   * EventoOcular createMany
   */
  export type EventoOcularCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EventoOculars.
     */
    data: EventoOcularCreateManyInput | EventoOcularCreateManyInput[]
  }

  /**
   * EventoOcular createManyAndReturn
   */
  export type EventoOcularCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * The data used to create many EventoOculars.
     */
    data: EventoOcularCreateManyInput | EventoOcularCreateManyInput[]
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventoOcular update
   */
  export type EventoOcularUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * The data needed to update a EventoOcular.
     */
    data: XOR<EventoOcularUpdateInput, EventoOcularUncheckedUpdateInput>
    /**
     * Choose, which EventoOcular to update.
     */
    where: EventoOcularWhereUniqueInput
  }

  /**
   * EventoOcular updateMany
   */
  export type EventoOcularUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EventoOculars.
     */
    data: XOR<EventoOcularUpdateManyMutationInput, EventoOcularUncheckedUpdateManyInput>
    /**
     * Filter which EventoOculars to update
     */
    where?: EventoOcularWhereInput
    /**
     * Limit how many EventoOculars to update.
     */
    limit?: number
  }

  /**
   * EventoOcular updateManyAndReturn
   */
  export type EventoOcularUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * The data used to update EventoOculars.
     */
    data: XOR<EventoOcularUpdateManyMutationInput, EventoOcularUncheckedUpdateManyInput>
    /**
     * Filter which EventoOculars to update
     */
    where?: EventoOcularWhereInput
    /**
     * Limit how many EventoOculars to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventoOcular upsert
   */
  export type EventoOcularUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * The filter to search for the EventoOcular to update in case it exists.
     */
    where: EventoOcularWhereUniqueInput
    /**
     * In case the EventoOcular found by the `where` argument doesn't exist, create a new EventoOcular with this data.
     */
    create: XOR<EventoOcularCreateInput, EventoOcularUncheckedCreateInput>
    /**
     * In case the EventoOcular was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EventoOcularUpdateInput, EventoOcularUncheckedUpdateInput>
  }

  /**
   * EventoOcular delete
   */
  export type EventoOcularDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
    /**
     * Filter which EventoOcular to delete.
     */
    where: EventoOcularWhereUniqueInput
  }

  /**
   * EventoOcular deleteMany
   */
  export type EventoOcularDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventoOculars to delete
     */
    where?: EventoOcularWhereInput
    /**
     * Limit how many EventoOculars to delete.
     */
    limit?: number
  }

  /**
   * EventoOcular without action
   */
  export type EventoOcularDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventoOcular
     */
    select?: EventoOcularSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventoOcular
     */
    omit?: EventoOcularOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventoOcularInclude<ExtArgs> | null
  }


  /**
   * Model MetricaEspectral
   */

  export type AggregateMetricaEspectral = {
    _count: MetricaEspectralCountAggregateOutputType | null
    _avg: MetricaEspectralAvgAggregateOutputType | null
    _sum: MetricaEspectralSumAggregateOutputType | null
    _min: MetricaEspectralMinAggregateOutputType | null
    _max: MetricaEspectralMaxAggregateOutputType | null
  }

  export type MetricaEspectralAvgAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    delta: number | null
    theta: number | null
    alfa: number | null
    beta: number | null
    gamma: number | null
    razonAlfaBeta: number | null
  }

  export type MetricaEspectralSumAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    delta: number | null
    theta: number | null
    alfa: number | null
    beta: number | null
    gamma: number | null
    razonAlfaBeta: number | null
  }

  export type MetricaEspectralMinAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    estado: string | null
    delta: number | null
    theta: number | null
    alfa: number | null
    beta: number | null
    gamma: number | null
    razonAlfaBeta: number | null
  }

  export type MetricaEspectralMaxAggregateOutputType = {
    id: number | null
    sesionId: number | null
    marcaTiempo: number | null
    estado: string | null
    delta: number | null
    theta: number | null
    alfa: number | null
    beta: number | null
    gamma: number | null
    razonAlfaBeta: number | null
  }

  export type MetricaEspectralCountAggregateOutputType = {
    id: number
    sesionId: number
    marcaTiempo: number
    estado: number
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
    _all: number
  }


  export type MetricaEspectralAvgAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    delta?: true
    theta?: true
    alfa?: true
    beta?: true
    gamma?: true
    razonAlfaBeta?: true
  }

  export type MetricaEspectralSumAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    delta?: true
    theta?: true
    alfa?: true
    beta?: true
    gamma?: true
    razonAlfaBeta?: true
  }

  export type MetricaEspectralMinAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    delta?: true
    theta?: true
    alfa?: true
    beta?: true
    gamma?: true
    razonAlfaBeta?: true
  }

  export type MetricaEspectralMaxAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    delta?: true
    theta?: true
    alfa?: true
    beta?: true
    gamma?: true
    razonAlfaBeta?: true
  }

  export type MetricaEspectralCountAggregateInputType = {
    id?: true
    sesionId?: true
    marcaTiempo?: true
    estado?: true
    delta?: true
    theta?: true
    alfa?: true
    beta?: true
    gamma?: true
    razonAlfaBeta?: true
    _all?: true
  }

  export type MetricaEspectralAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MetricaEspectral to aggregate.
     */
    where?: MetricaEspectralWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MetricaEspectrals to fetch.
     */
    orderBy?: MetricaEspectralOrderByWithRelationInput | MetricaEspectralOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MetricaEspectralWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MetricaEspectrals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MetricaEspectrals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MetricaEspectrals
    **/
    _count?: true | MetricaEspectralCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: MetricaEspectralAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: MetricaEspectralSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MetricaEspectralMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MetricaEspectralMaxAggregateInputType
  }

  export type GetMetricaEspectralAggregateType<T extends MetricaEspectralAggregateArgs> = {
        [P in keyof T & keyof AggregateMetricaEspectral]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMetricaEspectral[P]>
      : GetScalarType<T[P], AggregateMetricaEspectral[P]>
  }




  export type MetricaEspectralGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MetricaEspectralWhereInput
    orderBy?: MetricaEspectralOrderByWithAggregationInput | MetricaEspectralOrderByWithAggregationInput[]
    by: MetricaEspectralScalarFieldEnum[] | MetricaEspectralScalarFieldEnum
    having?: MetricaEspectralScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MetricaEspectralCountAggregateInputType | true
    _avg?: MetricaEspectralAvgAggregateInputType
    _sum?: MetricaEspectralSumAggregateInputType
    _min?: MetricaEspectralMinAggregateInputType
    _max?: MetricaEspectralMaxAggregateInputType
  }

  export type MetricaEspectralGroupByOutputType = {
    id: number
    sesionId: number
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
    _count: MetricaEspectralCountAggregateOutputType | null
    _avg: MetricaEspectralAvgAggregateOutputType | null
    _sum: MetricaEspectralSumAggregateOutputType | null
    _min: MetricaEspectralMinAggregateOutputType | null
    _max: MetricaEspectralMaxAggregateOutputType | null
  }

  type GetMetricaEspectralGroupByPayload<T extends MetricaEspectralGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MetricaEspectralGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MetricaEspectralGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MetricaEspectralGroupByOutputType[P]>
            : GetScalarType<T[P], MetricaEspectralGroupByOutputType[P]>
        }
      >
    >


  export type MetricaEspectralSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    delta?: boolean
    theta?: boolean
    alfa?: boolean
    beta?: boolean
    gamma?: boolean
    razonAlfaBeta?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["metricaEspectral"]>

  export type MetricaEspectralSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    delta?: boolean
    theta?: boolean
    alfa?: boolean
    beta?: boolean
    gamma?: boolean
    razonAlfaBeta?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["metricaEspectral"]>

  export type MetricaEspectralSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    delta?: boolean
    theta?: boolean
    alfa?: boolean
    beta?: boolean
    gamma?: boolean
    razonAlfaBeta?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["metricaEspectral"]>

  export type MetricaEspectralSelectScalar = {
    id?: boolean
    sesionId?: boolean
    marcaTiempo?: boolean
    estado?: boolean
    delta?: boolean
    theta?: boolean
    alfa?: boolean
    beta?: boolean
    gamma?: boolean
    razonAlfaBeta?: boolean
  }

  export type MetricaEspectralOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "sesionId" | "marcaTiempo" | "estado" | "delta" | "theta" | "alfa" | "beta" | "gamma" | "razonAlfaBeta", ExtArgs["result"]["metricaEspectral"]>
  export type MetricaEspectralInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type MetricaEspectralIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type MetricaEspectralIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }

  export type $MetricaEspectralPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MetricaEspectral"
    objects: {
      sesion: Prisma.$SesionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      sesionId: number
      marcaTiempo: number
      estado: string
      delta: number
      theta: number
      alfa: number
      beta: number
      gamma: number
      razonAlfaBeta: number
    }, ExtArgs["result"]["metricaEspectral"]>
    composites: {}
  }

  type MetricaEspectralGetPayload<S extends boolean | null | undefined | MetricaEspectralDefaultArgs> = $Result.GetResult<Prisma.$MetricaEspectralPayload, S>

  type MetricaEspectralCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<MetricaEspectralFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: MetricaEspectralCountAggregateInputType | true
    }

  export interface MetricaEspectralDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MetricaEspectral'], meta: { name: 'MetricaEspectral' } }
    /**
     * Find zero or one MetricaEspectral that matches the filter.
     * @param {MetricaEspectralFindUniqueArgs} args - Arguments to find a MetricaEspectral
     * @example
     * // Get one MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MetricaEspectralFindUniqueArgs>(args: SelectSubset<T, MetricaEspectralFindUniqueArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one MetricaEspectral that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {MetricaEspectralFindUniqueOrThrowArgs} args - Arguments to find a MetricaEspectral
     * @example
     * // Get one MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MetricaEspectralFindUniqueOrThrowArgs>(args: SelectSubset<T, MetricaEspectralFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MetricaEspectral that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralFindFirstArgs} args - Arguments to find a MetricaEspectral
     * @example
     * // Get one MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MetricaEspectralFindFirstArgs>(args?: SelectSubset<T, MetricaEspectralFindFirstArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MetricaEspectral that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralFindFirstOrThrowArgs} args - Arguments to find a MetricaEspectral
     * @example
     * // Get one MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MetricaEspectralFindFirstOrThrowArgs>(args?: SelectSubset<T, MetricaEspectralFindFirstOrThrowArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more MetricaEspectrals that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MetricaEspectrals
     * const metricaEspectrals = await prisma.metricaEspectral.findMany()
     * 
     * // Get first 10 MetricaEspectrals
     * const metricaEspectrals = await prisma.metricaEspectral.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const metricaEspectralWithIdOnly = await prisma.metricaEspectral.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends MetricaEspectralFindManyArgs>(args?: SelectSubset<T, MetricaEspectralFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a MetricaEspectral.
     * @param {MetricaEspectralCreateArgs} args - Arguments to create a MetricaEspectral.
     * @example
     * // Create one MetricaEspectral
     * const MetricaEspectral = await prisma.metricaEspectral.create({
     *   data: {
     *     // ... data to create a MetricaEspectral
     *   }
     * })
     * 
     */
    create<T extends MetricaEspectralCreateArgs>(args: SelectSubset<T, MetricaEspectralCreateArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many MetricaEspectrals.
     * @param {MetricaEspectralCreateManyArgs} args - Arguments to create many MetricaEspectrals.
     * @example
     * // Create many MetricaEspectrals
     * const metricaEspectral = await prisma.metricaEspectral.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MetricaEspectralCreateManyArgs>(args?: SelectSubset<T, MetricaEspectralCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MetricaEspectrals and returns the data saved in the database.
     * @param {MetricaEspectralCreateManyAndReturnArgs} args - Arguments to create many MetricaEspectrals.
     * @example
     * // Create many MetricaEspectrals
     * const metricaEspectral = await prisma.metricaEspectral.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MetricaEspectrals and only return the `id`
     * const metricaEspectralWithIdOnly = await prisma.metricaEspectral.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MetricaEspectralCreateManyAndReturnArgs>(args?: SelectSubset<T, MetricaEspectralCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a MetricaEspectral.
     * @param {MetricaEspectralDeleteArgs} args - Arguments to delete one MetricaEspectral.
     * @example
     * // Delete one MetricaEspectral
     * const MetricaEspectral = await prisma.metricaEspectral.delete({
     *   where: {
     *     // ... filter to delete one MetricaEspectral
     *   }
     * })
     * 
     */
    delete<T extends MetricaEspectralDeleteArgs>(args: SelectSubset<T, MetricaEspectralDeleteArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one MetricaEspectral.
     * @param {MetricaEspectralUpdateArgs} args - Arguments to update one MetricaEspectral.
     * @example
     * // Update one MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MetricaEspectralUpdateArgs>(args: SelectSubset<T, MetricaEspectralUpdateArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more MetricaEspectrals.
     * @param {MetricaEspectralDeleteManyArgs} args - Arguments to filter MetricaEspectrals to delete.
     * @example
     * // Delete a few MetricaEspectrals
     * const { count } = await prisma.metricaEspectral.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MetricaEspectralDeleteManyArgs>(args?: SelectSubset<T, MetricaEspectralDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MetricaEspectrals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MetricaEspectrals
     * const metricaEspectral = await prisma.metricaEspectral.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MetricaEspectralUpdateManyArgs>(args: SelectSubset<T, MetricaEspectralUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MetricaEspectrals and returns the data updated in the database.
     * @param {MetricaEspectralUpdateManyAndReturnArgs} args - Arguments to update many MetricaEspectrals.
     * @example
     * // Update many MetricaEspectrals
     * const metricaEspectral = await prisma.metricaEspectral.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more MetricaEspectrals and only return the `id`
     * const metricaEspectralWithIdOnly = await prisma.metricaEspectral.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends MetricaEspectralUpdateManyAndReturnArgs>(args: SelectSubset<T, MetricaEspectralUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one MetricaEspectral.
     * @param {MetricaEspectralUpsertArgs} args - Arguments to update or create a MetricaEspectral.
     * @example
     * // Update or create a MetricaEspectral
     * const metricaEspectral = await prisma.metricaEspectral.upsert({
     *   create: {
     *     // ... data to create a MetricaEspectral
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MetricaEspectral we want to update
     *   }
     * })
     */
    upsert<T extends MetricaEspectralUpsertArgs>(args: SelectSubset<T, MetricaEspectralUpsertArgs<ExtArgs>>): Prisma__MetricaEspectralClient<$Result.GetResult<Prisma.$MetricaEspectralPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of MetricaEspectrals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralCountArgs} args - Arguments to filter MetricaEspectrals to count.
     * @example
     * // Count the number of MetricaEspectrals
     * const count = await prisma.metricaEspectral.count({
     *   where: {
     *     // ... the filter for the MetricaEspectrals we want to count
     *   }
     * })
    **/
    count<T extends MetricaEspectralCountArgs>(
      args?: Subset<T, MetricaEspectralCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MetricaEspectralCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MetricaEspectral.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends MetricaEspectralAggregateArgs>(args: Subset<T, MetricaEspectralAggregateArgs>): Prisma.PrismaPromise<GetMetricaEspectralAggregateType<T>>

    /**
     * Group by MetricaEspectral.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MetricaEspectralGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends MetricaEspectralGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MetricaEspectralGroupByArgs['orderBy'] }
        : { orderBy?: MetricaEspectralGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, MetricaEspectralGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMetricaEspectralGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MetricaEspectral model
   */
  readonly fields: MetricaEspectralFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MetricaEspectral.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MetricaEspectralClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    sesion<T extends SesionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SesionDefaultArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the MetricaEspectral model
   */
  interface MetricaEspectralFieldRefs {
    readonly id: FieldRef<"MetricaEspectral", 'Int'>
    readonly sesionId: FieldRef<"MetricaEspectral", 'Int'>
    readonly marcaTiempo: FieldRef<"MetricaEspectral", 'Float'>
    readonly estado: FieldRef<"MetricaEspectral", 'String'>
    readonly delta: FieldRef<"MetricaEspectral", 'Float'>
    readonly theta: FieldRef<"MetricaEspectral", 'Float'>
    readonly alfa: FieldRef<"MetricaEspectral", 'Float'>
    readonly beta: FieldRef<"MetricaEspectral", 'Float'>
    readonly gamma: FieldRef<"MetricaEspectral", 'Float'>
    readonly razonAlfaBeta: FieldRef<"MetricaEspectral", 'Float'>
  }
    

  // Custom InputTypes
  /**
   * MetricaEspectral findUnique
   */
  export type MetricaEspectralFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter, which MetricaEspectral to fetch.
     */
    where: MetricaEspectralWhereUniqueInput
  }

  /**
   * MetricaEspectral findUniqueOrThrow
   */
  export type MetricaEspectralFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter, which MetricaEspectral to fetch.
     */
    where: MetricaEspectralWhereUniqueInput
  }

  /**
   * MetricaEspectral findFirst
   */
  export type MetricaEspectralFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter, which MetricaEspectral to fetch.
     */
    where?: MetricaEspectralWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MetricaEspectrals to fetch.
     */
    orderBy?: MetricaEspectralOrderByWithRelationInput | MetricaEspectralOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MetricaEspectrals.
     */
    cursor?: MetricaEspectralWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MetricaEspectrals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MetricaEspectrals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MetricaEspectrals.
     */
    distinct?: MetricaEspectralScalarFieldEnum | MetricaEspectralScalarFieldEnum[]
  }

  /**
   * MetricaEspectral findFirstOrThrow
   */
  export type MetricaEspectralFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter, which MetricaEspectral to fetch.
     */
    where?: MetricaEspectralWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MetricaEspectrals to fetch.
     */
    orderBy?: MetricaEspectralOrderByWithRelationInput | MetricaEspectralOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MetricaEspectrals.
     */
    cursor?: MetricaEspectralWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MetricaEspectrals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MetricaEspectrals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MetricaEspectrals.
     */
    distinct?: MetricaEspectralScalarFieldEnum | MetricaEspectralScalarFieldEnum[]
  }

  /**
   * MetricaEspectral findMany
   */
  export type MetricaEspectralFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter, which MetricaEspectrals to fetch.
     */
    where?: MetricaEspectralWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MetricaEspectrals to fetch.
     */
    orderBy?: MetricaEspectralOrderByWithRelationInput | MetricaEspectralOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MetricaEspectrals.
     */
    cursor?: MetricaEspectralWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MetricaEspectrals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MetricaEspectrals.
     */
    skip?: number
    distinct?: MetricaEspectralScalarFieldEnum | MetricaEspectralScalarFieldEnum[]
  }

  /**
   * MetricaEspectral create
   */
  export type MetricaEspectralCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * The data needed to create a MetricaEspectral.
     */
    data: XOR<MetricaEspectralCreateInput, MetricaEspectralUncheckedCreateInput>
  }

  /**
   * MetricaEspectral createMany
   */
  export type MetricaEspectralCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MetricaEspectrals.
     */
    data: MetricaEspectralCreateManyInput | MetricaEspectralCreateManyInput[]
  }

  /**
   * MetricaEspectral createManyAndReturn
   */
  export type MetricaEspectralCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * The data used to create many MetricaEspectrals.
     */
    data: MetricaEspectralCreateManyInput | MetricaEspectralCreateManyInput[]
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * MetricaEspectral update
   */
  export type MetricaEspectralUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * The data needed to update a MetricaEspectral.
     */
    data: XOR<MetricaEspectralUpdateInput, MetricaEspectralUncheckedUpdateInput>
    /**
     * Choose, which MetricaEspectral to update.
     */
    where: MetricaEspectralWhereUniqueInput
  }

  /**
   * MetricaEspectral updateMany
   */
  export type MetricaEspectralUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MetricaEspectrals.
     */
    data: XOR<MetricaEspectralUpdateManyMutationInput, MetricaEspectralUncheckedUpdateManyInput>
    /**
     * Filter which MetricaEspectrals to update
     */
    where?: MetricaEspectralWhereInput
    /**
     * Limit how many MetricaEspectrals to update.
     */
    limit?: number
  }

  /**
   * MetricaEspectral updateManyAndReturn
   */
  export type MetricaEspectralUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * The data used to update MetricaEspectrals.
     */
    data: XOR<MetricaEspectralUpdateManyMutationInput, MetricaEspectralUncheckedUpdateManyInput>
    /**
     * Filter which MetricaEspectrals to update
     */
    where?: MetricaEspectralWhereInput
    /**
     * Limit how many MetricaEspectrals to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * MetricaEspectral upsert
   */
  export type MetricaEspectralUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * The filter to search for the MetricaEspectral to update in case it exists.
     */
    where: MetricaEspectralWhereUniqueInput
    /**
     * In case the MetricaEspectral found by the `where` argument doesn't exist, create a new MetricaEspectral with this data.
     */
    create: XOR<MetricaEspectralCreateInput, MetricaEspectralUncheckedCreateInput>
    /**
     * In case the MetricaEspectral was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MetricaEspectralUpdateInput, MetricaEspectralUncheckedUpdateInput>
  }

  /**
   * MetricaEspectral delete
   */
  export type MetricaEspectralDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
    /**
     * Filter which MetricaEspectral to delete.
     */
    where: MetricaEspectralWhereUniqueInput
  }

  /**
   * MetricaEspectral deleteMany
   */
  export type MetricaEspectralDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MetricaEspectrals to delete
     */
    where?: MetricaEspectralWhereInput
    /**
     * Limit how many MetricaEspectrals to delete.
     */
    limit?: number
  }

  /**
   * MetricaEspectral without action
   */
  export type MetricaEspectralDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MetricaEspectral
     */
    select?: MetricaEspectralSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MetricaEspectral
     */
    omit?: MetricaEspectralOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MetricaEspectralInclude<ExtArgs> | null
  }


  /**
   * Model Resultado
   */

  export type AggregateResultado = {
    _count: ResultadoCountAggregateOutputType | null
    _avg: ResultadoAvgAggregateOutputType | null
    _sum: ResultadoSumAggregateOutputType | null
    _min: ResultadoMinAggregateOutputType | null
    _max: ResultadoMaxAggregateOutputType | null
  }

  export type ResultadoAvgAggregateOutputType = {
    sesionId: number | null
    incrementoAlfaPct: number | null
    similitudCsvPct: number | null
  }

  export type ResultadoSumAggregateOutputType = {
    sesionId: number | null
    incrementoAlfaPct: number | null
    similitudCsvPct: number | null
  }

  export type ResultadoMinAggregateOutputType = {
    sesionId: number | null
    incrementoAlfaPct: number | null
    similitudCsvPct: number | null
    veredicto: string | null
    interpretacionIa: string | null
  }

  export type ResultadoMaxAggregateOutputType = {
    sesionId: number | null
    incrementoAlfaPct: number | null
    similitudCsvPct: number | null
    veredicto: string | null
    interpretacionIa: string | null
  }

  export type ResultadoCountAggregateOutputType = {
    sesionId: number
    incrementoAlfaPct: number
    similitudCsvPct: number
    veredicto: number
    interpretacionIa: number
    _all: number
  }


  export type ResultadoAvgAggregateInputType = {
    sesionId?: true
    incrementoAlfaPct?: true
    similitudCsvPct?: true
  }

  export type ResultadoSumAggregateInputType = {
    sesionId?: true
    incrementoAlfaPct?: true
    similitudCsvPct?: true
  }

  export type ResultadoMinAggregateInputType = {
    sesionId?: true
    incrementoAlfaPct?: true
    similitudCsvPct?: true
    veredicto?: true
    interpretacionIa?: true
  }

  export type ResultadoMaxAggregateInputType = {
    sesionId?: true
    incrementoAlfaPct?: true
    similitudCsvPct?: true
    veredicto?: true
    interpretacionIa?: true
  }

  export type ResultadoCountAggregateInputType = {
    sesionId?: true
    incrementoAlfaPct?: true
    similitudCsvPct?: true
    veredicto?: true
    interpretacionIa?: true
    _all?: true
  }

  export type ResultadoAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Resultado to aggregate.
     */
    where?: ResultadoWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Resultados to fetch.
     */
    orderBy?: ResultadoOrderByWithRelationInput | ResultadoOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ResultadoWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Resultados from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Resultados.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Resultados
    **/
    _count?: true | ResultadoCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ResultadoAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ResultadoSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ResultadoMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ResultadoMaxAggregateInputType
  }

  export type GetResultadoAggregateType<T extends ResultadoAggregateArgs> = {
        [P in keyof T & keyof AggregateResultado]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateResultado[P]>
      : GetScalarType<T[P], AggregateResultado[P]>
  }




  export type ResultadoGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ResultadoWhereInput
    orderBy?: ResultadoOrderByWithAggregationInput | ResultadoOrderByWithAggregationInput[]
    by: ResultadoScalarFieldEnum[] | ResultadoScalarFieldEnum
    having?: ResultadoScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ResultadoCountAggregateInputType | true
    _avg?: ResultadoAvgAggregateInputType
    _sum?: ResultadoSumAggregateInputType
    _min?: ResultadoMinAggregateInputType
    _max?: ResultadoMaxAggregateInputType
  }

  export type ResultadoGroupByOutputType = {
    sesionId: number
    incrementoAlfaPct: number | null
    similitudCsvPct: number | null
    veredicto: string | null
    interpretacionIa: string | null
    _count: ResultadoCountAggregateOutputType | null
    _avg: ResultadoAvgAggregateOutputType | null
    _sum: ResultadoSumAggregateOutputType | null
    _min: ResultadoMinAggregateOutputType | null
    _max: ResultadoMaxAggregateOutputType | null
  }

  type GetResultadoGroupByPayload<T extends ResultadoGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ResultadoGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ResultadoGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ResultadoGroupByOutputType[P]>
            : GetScalarType<T[P], ResultadoGroupByOutputType[P]>
        }
      >
    >


  export type ResultadoSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sesionId?: boolean
    incrementoAlfaPct?: boolean
    similitudCsvPct?: boolean
    veredicto?: boolean
    interpretacionIa?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["resultado"]>

  export type ResultadoSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sesionId?: boolean
    incrementoAlfaPct?: boolean
    similitudCsvPct?: boolean
    veredicto?: boolean
    interpretacionIa?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["resultado"]>

  export type ResultadoSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sesionId?: boolean
    incrementoAlfaPct?: boolean
    similitudCsvPct?: boolean
    veredicto?: boolean
    interpretacionIa?: boolean
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["resultado"]>

  export type ResultadoSelectScalar = {
    sesionId?: boolean
    incrementoAlfaPct?: boolean
    similitudCsvPct?: boolean
    veredicto?: boolean
    interpretacionIa?: boolean
  }

  export type ResultadoOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"sesionId" | "incrementoAlfaPct" | "similitudCsvPct" | "veredicto" | "interpretacionIa", ExtArgs["result"]["resultado"]>
  export type ResultadoInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type ResultadoIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }
  export type ResultadoIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sesion?: boolean | SesionDefaultArgs<ExtArgs>
  }

  export type $ResultadoPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Resultado"
    objects: {
      sesion: Prisma.$SesionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      sesionId: number
      incrementoAlfaPct: number | null
      similitudCsvPct: number | null
      veredicto: string | null
      interpretacionIa: string | null
    }, ExtArgs["result"]["resultado"]>
    composites: {}
  }

  type ResultadoGetPayload<S extends boolean | null | undefined | ResultadoDefaultArgs> = $Result.GetResult<Prisma.$ResultadoPayload, S>

  type ResultadoCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ResultadoFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ResultadoCountAggregateInputType | true
    }

  export interface ResultadoDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Resultado'], meta: { name: 'Resultado' } }
    /**
     * Find zero or one Resultado that matches the filter.
     * @param {ResultadoFindUniqueArgs} args - Arguments to find a Resultado
     * @example
     * // Get one Resultado
     * const resultado = await prisma.resultado.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ResultadoFindUniqueArgs>(args: SelectSubset<T, ResultadoFindUniqueArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Resultado that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ResultadoFindUniqueOrThrowArgs} args - Arguments to find a Resultado
     * @example
     * // Get one Resultado
     * const resultado = await prisma.resultado.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ResultadoFindUniqueOrThrowArgs>(args: SelectSubset<T, ResultadoFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Resultado that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoFindFirstArgs} args - Arguments to find a Resultado
     * @example
     * // Get one Resultado
     * const resultado = await prisma.resultado.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ResultadoFindFirstArgs>(args?: SelectSubset<T, ResultadoFindFirstArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Resultado that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoFindFirstOrThrowArgs} args - Arguments to find a Resultado
     * @example
     * // Get one Resultado
     * const resultado = await prisma.resultado.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ResultadoFindFirstOrThrowArgs>(args?: SelectSubset<T, ResultadoFindFirstOrThrowArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Resultados that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Resultados
     * const resultados = await prisma.resultado.findMany()
     * 
     * // Get first 10 Resultados
     * const resultados = await prisma.resultado.findMany({ take: 10 })
     * 
     * // Only select the `sesionId`
     * const resultadoWithSesionIdOnly = await prisma.resultado.findMany({ select: { sesionId: true } })
     * 
     */
    findMany<T extends ResultadoFindManyArgs>(args?: SelectSubset<T, ResultadoFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Resultado.
     * @param {ResultadoCreateArgs} args - Arguments to create a Resultado.
     * @example
     * // Create one Resultado
     * const Resultado = await prisma.resultado.create({
     *   data: {
     *     // ... data to create a Resultado
     *   }
     * })
     * 
     */
    create<T extends ResultadoCreateArgs>(args: SelectSubset<T, ResultadoCreateArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Resultados.
     * @param {ResultadoCreateManyArgs} args - Arguments to create many Resultados.
     * @example
     * // Create many Resultados
     * const resultado = await prisma.resultado.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ResultadoCreateManyArgs>(args?: SelectSubset<T, ResultadoCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Resultados and returns the data saved in the database.
     * @param {ResultadoCreateManyAndReturnArgs} args - Arguments to create many Resultados.
     * @example
     * // Create many Resultados
     * const resultado = await prisma.resultado.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Resultados and only return the `sesionId`
     * const resultadoWithSesionIdOnly = await prisma.resultado.createManyAndReturn({
     *   select: { sesionId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ResultadoCreateManyAndReturnArgs>(args?: SelectSubset<T, ResultadoCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Resultado.
     * @param {ResultadoDeleteArgs} args - Arguments to delete one Resultado.
     * @example
     * // Delete one Resultado
     * const Resultado = await prisma.resultado.delete({
     *   where: {
     *     // ... filter to delete one Resultado
     *   }
     * })
     * 
     */
    delete<T extends ResultadoDeleteArgs>(args: SelectSubset<T, ResultadoDeleteArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Resultado.
     * @param {ResultadoUpdateArgs} args - Arguments to update one Resultado.
     * @example
     * // Update one Resultado
     * const resultado = await prisma.resultado.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ResultadoUpdateArgs>(args: SelectSubset<T, ResultadoUpdateArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Resultados.
     * @param {ResultadoDeleteManyArgs} args - Arguments to filter Resultados to delete.
     * @example
     * // Delete a few Resultados
     * const { count } = await prisma.resultado.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ResultadoDeleteManyArgs>(args?: SelectSubset<T, ResultadoDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Resultados.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Resultados
     * const resultado = await prisma.resultado.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ResultadoUpdateManyArgs>(args: SelectSubset<T, ResultadoUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Resultados and returns the data updated in the database.
     * @param {ResultadoUpdateManyAndReturnArgs} args - Arguments to update many Resultados.
     * @example
     * // Update many Resultados
     * const resultado = await prisma.resultado.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Resultados and only return the `sesionId`
     * const resultadoWithSesionIdOnly = await prisma.resultado.updateManyAndReturn({
     *   select: { sesionId: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ResultadoUpdateManyAndReturnArgs>(args: SelectSubset<T, ResultadoUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Resultado.
     * @param {ResultadoUpsertArgs} args - Arguments to update or create a Resultado.
     * @example
     * // Update or create a Resultado
     * const resultado = await prisma.resultado.upsert({
     *   create: {
     *     // ... data to create a Resultado
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Resultado we want to update
     *   }
     * })
     */
    upsert<T extends ResultadoUpsertArgs>(args: SelectSubset<T, ResultadoUpsertArgs<ExtArgs>>): Prisma__ResultadoClient<$Result.GetResult<Prisma.$ResultadoPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Resultados.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoCountArgs} args - Arguments to filter Resultados to count.
     * @example
     * // Count the number of Resultados
     * const count = await prisma.resultado.count({
     *   where: {
     *     // ... the filter for the Resultados we want to count
     *   }
     * })
    **/
    count<T extends ResultadoCountArgs>(
      args?: Subset<T, ResultadoCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ResultadoCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Resultado.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ResultadoAggregateArgs>(args: Subset<T, ResultadoAggregateArgs>): Prisma.PrismaPromise<GetResultadoAggregateType<T>>

    /**
     * Group by Resultado.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ResultadoGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ResultadoGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ResultadoGroupByArgs['orderBy'] }
        : { orderBy?: ResultadoGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ResultadoGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetResultadoGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Resultado model
   */
  readonly fields: ResultadoFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Resultado.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ResultadoClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    sesion<T extends SesionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SesionDefaultArgs<ExtArgs>>): Prisma__SesionClient<$Result.GetResult<Prisma.$SesionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Resultado model
   */
  interface ResultadoFieldRefs {
    readonly sesionId: FieldRef<"Resultado", 'Int'>
    readonly incrementoAlfaPct: FieldRef<"Resultado", 'Float'>
    readonly similitudCsvPct: FieldRef<"Resultado", 'Float'>
    readonly veredicto: FieldRef<"Resultado", 'String'>
    readonly interpretacionIa: FieldRef<"Resultado", 'String'>
  }
    

  // Custom InputTypes
  /**
   * Resultado findUnique
   */
  export type ResultadoFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter, which Resultado to fetch.
     */
    where: ResultadoWhereUniqueInput
  }

  /**
   * Resultado findUniqueOrThrow
   */
  export type ResultadoFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter, which Resultado to fetch.
     */
    where: ResultadoWhereUniqueInput
  }

  /**
   * Resultado findFirst
   */
  export type ResultadoFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter, which Resultado to fetch.
     */
    where?: ResultadoWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Resultados to fetch.
     */
    orderBy?: ResultadoOrderByWithRelationInput | ResultadoOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Resultados.
     */
    cursor?: ResultadoWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Resultados from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Resultados.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Resultados.
     */
    distinct?: ResultadoScalarFieldEnum | ResultadoScalarFieldEnum[]
  }

  /**
   * Resultado findFirstOrThrow
   */
  export type ResultadoFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter, which Resultado to fetch.
     */
    where?: ResultadoWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Resultados to fetch.
     */
    orderBy?: ResultadoOrderByWithRelationInput | ResultadoOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Resultados.
     */
    cursor?: ResultadoWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Resultados from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Resultados.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Resultados.
     */
    distinct?: ResultadoScalarFieldEnum | ResultadoScalarFieldEnum[]
  }

  /**
   * Resultado findMany
   */
  export type ResultadoFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter, which Resultados to fetch.
     */
    where?: ResultadoWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Resultados to fetch.
     */
    orderBy?: ResultadoOrderByWithRelationInput | ResultadoOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Resultados.
     */
    cursor?: ResultadoWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Resultados from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Resultados.
     */
    skip?: number
    distinct?: ResultadoScalarFieldEnum | ResultadoScalarFieldEnum[]
  }

  /**
   * Resultado create
   */
  export type ResultadoCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * The data needed to create a Resultado.
     */
    data: XOR<ResultadoCreateInput, ResultadoUncheckedCreateInput>
  }

  /**
   * Resultado createMany
   */
  export type ResultadoCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Resultados.
     */
    data: ResultadoCreateManyInput | ResultadoCreateManyInput[]
  }

  /**
   * Resultado createManyAndReturn
   */
  export type ResultadoCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * The data used to create many Resultados.
     */
    data: ResultadoCreateManyInput | ResultadoCreateManyInput[]
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Resultado update
   */
  export type ResultadoUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * The data needed to update a Resultado.
     */
    data: XOR<ResultadoUpdateInput, ResultadoUncheckedUpdateInput>
    /**
     * Choose, which Resultado to update.
     */
    where: ResultadoWhereUniqueInput
  }

  /**
   * Resultado updateMany
   */
  export type ResultadoUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Resultados.
     */
    data: XOR<ResultadoUpdateManyMutationInput, ResultadoUncheckedUpdateManyInput>
    /**
     * Filter which Resultados to update
     */
    where?: ResultadoWhereInput
    /**
     * Limit how many Resultados to update.
     */
    limit?: number
  }

  /**
   * Resultado updateManyAndReturn
   */
  export type ResultadoUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * The data used to update Resultados.
     */
    data: XOR<ResultadoUpdateManyMutationInput, ResultadoUncheckedUpdateManyInput>
    /**
     * Filter which Resultados to update
     */
    where?: ResultadoWhereInput
    /**
     * Limit how many Resultados to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Resultado upsert
   */
  export type ResultadoUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * The filter to search for the Resultado to update in case it exists.
     */
    where: ResultadoWhereUniqueInput
    /**
     * In case the Resultado found by the `where` argument doesn't exist, create a new Resultado with this data.
     */
    create: XOR<ResultadoCreateInput, ResultadoUncheckedCreateInput>
    /**
     * In case the Resultado was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ResultadoUpdateInput, ResultadoUncheckedUpdateInput>
  }

  /**
   * Resultado delete
   */
  export type ResultadoDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
    /**
     * Filter which Resultado to delete.
     */
    where: ResultadoWhereUniqueInput
  }

  /**
   * Resultado deleteMany
   */
  export type ResultadoDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Resultados to delete
     */
    where?: ResultadoWhereInput
    /**
     * Limit how many Resultados to delete.
     */
    limit?: number
  }

  /**
   * Resultado without action
   */
  export type ResultadoDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Resultado
     */
    select?: ResultadoSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Resultado
     */
    omit?: ResultadoOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ResultadoInclude<ExtArgs> | null
  }


  /**
   * Model Configuracion
   */

  export type AggregateConfiguracion = {
    _count: ConfiguracionCountAggregateOutputType | null
    _min: ConfiguracionMinAggregateOutputType | null
    _max: ConfiguracionMaxAggregateOutputType | null
  }

  export type ConfiguracionMinAggregateOutputType = {
    clave: string | null
    valor: string | null
  }

  export type ConfiguracionMaxAggregateOutputType = {
    clave: string | null
    valor: string | null
  }

  export type ConfiguracionCountAggregateOutputType = {
    clave: number
    valor: number
    _all: number
  }


  export type ConfiguracionMinAggregateInputType = {
    clave?: true
    valor?: true
  }

  export type ConfiguracionMaxAggregateInputType = {
    clave?: true
    valor?: true
  }

  export type ConfiguracionCountAggregateInputType = {
    clave?: true
    valor?: true
    _all?: true
  }

  export type ConfiguracionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Configuracion to aggregate.
     */
    where?: ConfiguracionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Configuracions to fetch.
     */
    orderBy?: ConfiguracionOrderByWithRelationInput | ConfiguracionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ConfiguracionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Configuracions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Configuracions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Configuracions
    **/
    _count?: true | ConfiguracionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ConfiguracionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ConfiguracionMaxAggregateInputType
  }

  export type GetConfiguracionAggregateType<T extends ConfiguracionAggregateArgs> = {
        [P in keyof T & keyof AggregateConfiguracion]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateConfiguracion[P]>
      : GetScalarType<T[P], AggregateConfiguracion[P]>
  }




  export type ConfiguracionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ConfiguracionWhereInput
    orderBy?: ConfiguracionOrderByWithAggregationInput | ConfiguracionOrderByWithAggregationInput[]
    by: ConfiguracionScalarFieldEnum[] | ConfiguracionScalarFieldEnum
    having?: ConfiguracionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ConfiguracionCountAggregateInputType | true
    _min?: ConfiguracionMinAggregateInputType
    _max?: ConfiguracionMaxAggregateInputType
  }

  export type ConfiguracionGroupByOutputType = {
    clave: string
    valor: string
    _count: ConfiguracionCountAggregateOutputType | null
    _min: ConfiguracionMinAggregateOutputType | null
    _max: ConfiguracionMaxAggregateOutputType | null
  }

  type GetConfiguracionGroupByPayload<T extends ConfiguracionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ConfiguracionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ConfiguracionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ConfiguracionGroupByOutputType[P]>
            : GetScalarType<T[P], ConfiguracionGroupByOutputType[P]>
        }
      >
    >


  export type ConfiguracionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    clave?: boolean
    valor?: boolean
  }, ExtArgs["result"]["configuracion"]>

  export type ConfiguracionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    clave?: boolean
    valor?: boolean
  }, ExtArgs["result"]["configuracion"]>

  export type ConfiguracionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    clave?: boolean
    valor?: boolean
  }, ExtArgs["result"]["configuracion"]>

  export type ConfiguracionSelectScalar = {
    clave?: boolean
    valor?: boolean
  }

  export type ConfiguracionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"clave" | "valor", ExtArgs["result"]["configuracion"]>

  export type $ConfiguracionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Configuracion"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      clave: string
      valor: string
    }, ExtArgs["result"]["configuracion"]>
    composites: {}
  }

  type ConfiguracionGetPayload<S extends boolean | null | undefined | ConfiguracionDefaultArgs> = $Result.GetResult<Prisma.$ConfiguracionPayload, S>

  type ConfiguracionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ConfiguracionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ConfiguracionCountAggregateInputType | true
    }

  export interface ConfiguracionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Configuracion'], meta: { name: 'Configuracion' } }
    /**
     * Find zero or one Configuracion that matches the filter.
     * @param {ConfiguracionFindUniqueArgs} args - Arguments to find a Configuracion
     * @example
     * // Get one Configuracion
     * const configuracion = await prisma.configuracion.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ConfiguracionFindUniqueArgs>(args: SelectSubset<T, ConfiguracionFindUniqueArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Configuracion that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ConfiguracionFindUniqueOrThrowArgs} args - Arguments to find a Configuracion
     * @example
     * // Get one Configuracion
     * const configuracion = await prisma.configuracion.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ConfiguracionFindUniqueOrThrowArgs>(args: SelectSubset<T, ConfiguracionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Configuracion that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionFindFirstArgs} args - Arguments to find a Configuracion
     * @example
     * // Get one Configuracion
     * const configuracion = await prisma.configuracion.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ConfiguracionFindFirstArgs>(args?: SelectSubset<T, ConfiguracionFindFirstArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Configuracion that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionFindFirstOrThrowArgs} args - Arguments to find a Configuracion
     * @example
     * // Get one Configuracion
     * const configuracion = await prisma.configuracion.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ConfiguracionFindFirstOrThrowArgs>(args?: SelectSubset<T, ConfiguracionFindFirstOrThrowArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Configuracions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Configuracions
     * const configuracions = await prisma.configuracion.findMany()
     * 
     * // Get first 10 Configuracions
     * const configuracions = await prisma.configuracion.findMany({ take: 10 })
     * 
     * // Only select the `clave`
     * const configuracionWithClaveOnly = await prisma.configuracion.findMany({ select: { clave: true } })
     * 
     */
    findMany<T extends ConfiguracionFindManyArgs>(args?: SelectSubset<T, ConfiguracionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Configuracion.
     * @param {ConfiguracionCreateArgs} args - Arguments to create a Configuracion.
     * @example
     * // Create one Configuracion
     * const Configuracion = await prisma.configuracion.create({
     *   data: {
     *     // ... data to create a Configuracion
     *   }
     * })
     * 
     */
    create<T extends ConfiguracionCreateArgs>(args: SelectSubset<T, ConfiguracionCreateArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Configuracions.
     * @param {ConfiguracionCreateManyArgs} args - Arguments to create many Configuracions.
     * @example
     * // Create many Configuracions
     * const configuracion = await prisma.configuracion.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ConfiguracionCreateManyArgs>(args?: SelectSubset<T, ConfiguracionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Configuracions and returns the data saved in the database.
     * @param {ConfiguracionCreateManyAndReturnArgs} args - Arguments to create many Configuracions.
     * @example
     * // Create many Configuracions
     * const configuracion = await prisma.configuracion.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Configuracions and only return the `clave`
     * const configuracionWithClaveOnly = await prisma.configuracion.createManyAndReturn({
     *   select: { clave: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ConfiguracionCreateManyAndReturnArgs>(args?: SelectSubset<T, ConfiguracionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Configuracion.
     * @param {ConfiguracionDeleteArgs} args - Arguments to delete one Configuracion.
     * @example
     * // Delete one Configuracion
     * const Configuracion = await prisma.configuracion.delete({
     *   where: {
     *     // ... filter to delete one Configuracion
     *   }
     * })
     * 
     */
    delete<T extends ConfiguracionDeleteArgs>(args: SelectSubset<T, ConfiguracionDeleteArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Configuracion.
     * @param {ConfiguracionUpdateArgs} args - Arguments to update one Configuracion.
     * @example
     * // Update one Configuracion
     * const configuracion = await prisma.configuracion.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ConfiguracionUpdateArgs>(args: SelectSubset<T, ConfiguracionUpdateArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Configuracions.
     * @param {ConfiguracionDeleteManyArgs} args - Arguments to filter Configuracions to delete.
     * @example
     * // Delete a few Configuracions
     * const { count } = await prisma.configuracion.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ConfiguracionDeleteManyArgs>(args?: SelectSubset<T, ConfiguracionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Configuracions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Configuracions
     * const configuracion = await prisma.configuracion.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ConfiguracionUpdateManyArgs>(args: SelectSubset<T, ConfiguracionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Configuracions and returns the data updated in the database.
     * @param {ConfiguracionUpdateManyAndReturnArgs} args - Arguments to update many Configuracions.
     * @example
     * // Update many Configuracions
     * const configuracion = await prisma.configuracion.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Configuracions and only return the `clave`
     * const configuracionWithClaveOnly = await prisma.configuracion.updateManyAndReturn({
     *   select: { clave: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ConfiguracionUpdateManyAndReturnArgs>(args: SelectSubset<T, ConfiguracionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Configuracion.
     * @param {ConfiguracionUpsertArgs} args - Arguments to update or create a Configuracion.
     * @example
     * // Update or create a Configuracion
     * const configuracion = await prisma.configuracion.upsert({
     *   create: {
     *     // ... data to create a Configuracion
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Configuracion we want to update
     *   }
     * })
     */
    upsert<T extends ConfiguracionUpsertArgs>(args: SelectSubset<T, ConfiguracionUpsertArgs<ExtArgs>>): Prisma__ConfiguracionClient<$Result.GetResult<Prisma.$ConfiguracionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Configuracions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionCountArgs} args - Arguments to filter Configuracions to count.
     * @example
     * // Count the number of Configuracions
     * const count = await prisma.configuracion.count({
     *   where: {
     *     // ... the filter for the Configuracions we want to count
     *   }
     * })
    **/
    count<T extends ConfiguracionCountArgs>(
      args?: Subset<T, ConfiguracionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ConfiguracionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Configuracion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ConfiguracionAggregateArgs>(args: Subset<T, ConfiguracionAggregateArgs>): Prisma.PrismaPromise<GetConfiguracionAggregateType<T>>

    /**
     * Group by Configuracion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ConfiguracionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ConfiguracionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ConfiguracionGroupByArgs['orderBy'] }
        : { orderBy?: ConfiguracionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ConfiguracionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetConfiguracionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Configuracion model
   */
  readonly fields: ConfiguracionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Configuracion.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ConfiguracionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Configuracion model
   */
  interface ConfiguracionFieldRefs {
    readonly clave: FieldRef<"Configuracion", 'String'>
    readonly valor: FieldRef<"Configuracion", 'String'>
  }
    

  // Custom InputTypes
  /**
   * Configuracion findUnique
   */
  export type ConfiguracionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter, which Configuracion to fetch.
     */
    where: ConfiguracionWhereUniqueInput
  }

  /**
   * Configuracion findUniqueOrThrow
   */
  export type ConfiguracionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter, which Configuracion to fetch.
     */
    where: ConfiguracionWhereUniqueInput
  }

  /**
   * Configuracion findFirst
   */
  export type ConfiguracionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter, which Configuracion to fetch.
     */
    where?: ConfiguracionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Configuracions to fetch.
     */
    orderBy?: ConfiguracionOrderByWithRelationInput | ConfiguracionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Configuracions.
     */
    cursor?: ConfiguracionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Configuracions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Configuracions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Configuracions.
     */
    distinct?: ConfiguracionScalarFieldEnum | ConfiguracionScalarFieldEnum[]
  }

  /**
   * Configuracion findFirstOrThrow
   */
  export type ConfiguracionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter, which Configuracion to fetch.
     */
    where?: ConfiguracionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Configuracions to fetch.
     */
    orderBy?: ConfiguracionOrderByWithRelationInput | ConfiguracionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Configuracions.
     */
    cursor?: ConfiguracionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Configuracions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Configuracions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Configuracions.
     */
    distinct?: ConfiguracionScalarFieldEnum | ConfiguracionScalarFieldEnum[]
  }

  /**
   * Configuracion findMany
   */
  export type ConfiguracionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter, which Configuracions to fetch.
     */
    where?: ConfiguracionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Configuracions to fetch.
     */
    orderBy?: ConfiguracionOrderByWithRelationInput | ConfiguracionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Configuracions.
     */
    cursor?: ConfiguracionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Configuracions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Configuracions.
     */
    skip?: number
    distinct?: ConfiguracionScalarFieldEnum | ConfiguracionScalarFieldEnum[]
  }

  /**
   * Configuracion create
   */
  export type ConfiguracionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * The data needed to create a Configuracion.
     */
    data: XOR<ConfiguracionCreateInput, ConfiguracionUncheckedCreateInput>
  }

  /**
   * Configuracion createMany
   */
  export type ConfiguracionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Configuracions.
     */
    data: ConfiguracionCreateManyInput | ConfiguracionCreateManyInput[]
  }

  /**
   * Configuracion createManyAndReturn
   */
  export type ConfiguracionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * The data used to create many Configuracions.
     */
    data: ConfiguracionCreateManyInput | ConfiguracionCreateManyInput[]
  }

  /**
   * Configuracion update
   */
  export type ConfiguracionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * The data needed to update a Configuracion.
     */
    data: XOR<ConfiguracionUpdateInput, ConfiguracionUncheckedUpdateInput>
    /**
     * Choose, which Configuracion to update.
     */
    where: ConfiguracionWhereUniqueInput
  }

  /**
   * Configuracion updateMany
   */
  export type ConfiguracionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Configuracions.
     */
    data: XOR<ConfiguracionUpdateManyMutationInput, ConfiguracionUncheckedUpdateManyInput>
    /**
     * Filter which Configuracions to update
     */
    where?: ConfiguracionWhereInput
    /**
     * Limit how many Configuracions to update.
     */
    limit?: number
  }

  /**
   * Configuracion updateManyAndReturn
   */
  export type ConfiguracionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * The data used to update Configuracions.
     */
    data: XOR<ConfiguracionUpdateManyMutationInput, ConfiguracionUncheckedUpdateManyInput>
    /**
     * Filter which Configuracions to update
     */
    where?: ConfiguracionWhereInput
    /**
     * Limit how many Configuracions to update.
     */
    limit?: number
  }

  /**
   * Configuracion upsert
   */
  export type ConfiguracionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * The filter to search for the Configuracion to update in case it exists.
     */
    where: ConfiguracionWhereUniqueInput
    /**
     * In case the Configuracion found by the `where` argument doesn't exist, create a new Configuracion with this data.
     */
    create: XOR<ConfiguracionCreateInput, ConfiguracionUncheckedCreateInput>
    /**
     * In case the Configuracion was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ConfiguracionUpdateInput, ConfiguracionUncheckedUpdateInput>
  }

  /**
   * Configuracion delete
   */
  export type ConfiguracionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
    /**
     * Filter which Configuracion to delete.
     */
    where: ConfiguracionWhereUniqueInput
  }

  /**
   * Configuracion deleteMany
   */
  export type ConfiguracionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Configuracions to delete
     */
    where?: ConfiguracionWhereInput
    /**
     * Limit how many Configuracions to delete.
     */
    limit?: number
  }

  /**
   * Configuracion without action
   */
  export type ConfiguracionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Configuracion
     */
    select?: ConfiguracionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Configuracion
     */
    omit?: ConfiguracionOmit<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const SesionScalarFieldEnum: {
    id: 'id',
    fechaInicio: 'fechaInicio',
    fechaFin: 'fechaFin',
    sujeto: 'sujeto',
    modoEntrada: 'modoEntrada',
    notchHz: 'notchHz',
    pasabandaMin: 'pasabandaMin',
    pasabandaMax: 'pasabandaMax',
    umbralConfianza: 'umbralConfianza',
    retardoMs: 'retardoMs',
    nombre: 'nombre',
    notas: 'notas',
    guardada: 'guardada'
  };

  export type SesionScalarFieldEnum = (typeof SesionScalarFieldEnum)[keyof typeof SesionScalarFieldEnum]


  export const EventoOcularScalarFieldEnum: {
    id: 'id',
    sesionId: 'sesionId',
    marcaTiempo: 'marcaTiempo',
    estado: 'estado',
    confianza: 'confianza',
    earValor: 'earValor'
  };

  export type EventoOcularScalarFieldEnum = (typeof EventoOcularScalarFieldEnum)[keyof typeof EventoOcularScalarFieldEnum]


  export const MetricaEspectralScalarFieldEnum: {
    id: 'id',
    sesionId: 'sesionId',
    marcaTiempo: 'marcaTiempo',
    estado: 'estado',
    delta: 'delta',
    theta: 'theta',
    alfa: 'alfa',
    beta: 'beta',
    gamma: 'gamma',
    razonAlfaBeta: 'razonAlfaBeta'
  };

  export type MetricaEspectralScalarFieldEnum = (typeof MetricaEspectralScalarFieldEnum)[keyof typeof MetricaEspectralScalarFieldEnum]


  export const ResultadoScalarFieldEnum: {
    sesionId: 'sesionId',
    incrementoAlfaPct: 'incrementoAlfaPct',
    similitudCsvPct: 'similitudCsvPct',
    veredicto: 'veredicto',
    interpretacionIa: 'interpretacionIa'
  };

  export type ResultadoScalarFieldEnum = (typeof ResultadoScalarFieldEnum)[keyof typeof ResultadoScalarFieldEnum]


  export const ConfiguracionScalarFieldEnum: {
    clave: 'clave',
    valor: 'valor'
  };

  export type ConfiguracionScalarFieldEnum = (typeof ConfiguracionScalarFieldEnum)[keyof typeof ConfiguracionScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    
  /**
   * Deep Input Types
   */


  export type SesionWhereInput = {
    AND?: SesionWhereInput | SesionWhereInput[]
    OR?: SesionWhereInput[]
    NOT?: SesionWhereInput | SesionWhereInput[]
    id?: IntFilter<"Sesion"> | number
    fechaInicio?: DateTimeFilter<"Sesion"> | Date | string
    fechaFin?: DateTimeNullableFilter<"Sesion"> | Date | string | null
    sujeto?: StringFilter<"Sesion"> | string
    modoEntrada?: StringFilter<"Sesion"> | string
    notchHz?: IntFilter<"Sesion"> | number
    pasabandaMin?: FloatFilter<"Sesion"> | number
    pasabandaMax?: FloatFilter<"Sesion"> | number
    umbralConfianza?: FloatFilter<"Sesion"> | number
    retardoMs?: IntFilter<"Sesion"> | number
    nombre?: StringFilter<"Sesion"> | string
    notas?: StringNullableFilter<"Sesion"> | string | null
    guardada?: BoolFilter<"Sesion"> | boolean
    eventos?: EventoOcularListRelationFilter
    metricas?: MetricaEspectralListRelationFilter
    resultado?: XOR<ResultadoNullableScalarRelationFilter, ResultadoWhereInput> | null
  }

  export type SesionOrderByWithRelationInput = {
    id?: SortOrder
    fechaInicio?: SortOrder
    fechaFin?: SortOrderInput | SortOrder
    sujeto?: SortOrder
    modoEntrada?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
    nombre?: SortOrder
    notas?: SortOrderInput | SortOrder
    guardada?: SortOrder
    eventos?: EventoOcularOrderByRelationAggregateInput
    metricas?: MetricaEspectralOrderByRelationAggregateInput
    resultado?: ResultadoOrderByWithRelationInput
  }

  export type SesionWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: SesionWhereInput | SesionWhereInput[]
    OR?: SesionWhereInput[]
    NOT?: SesionWhereInput | SesionWhereInput[]
    fechaInicio?: DateTimeFilter<"Sesion"> | Date | string
    fechaFin?: DateTimeNullableFilter<"Sesion"> | Date | string | null
    sujeto?: StringFilter<"Sesion"> | string
    modoEntrada?: StringFilter<"Sesion"> | string
    notchHz?: IntFilter<"Sesion"> | number
    pasabandaMin?: FloatFilter<"Sesion"> | number
    pasabandaMax?: FloatFilter<"Sesion"> | number
    umbralConfianza?: FloatFilter<"Sesion"> | number
    retardoMs?: IntFilter<"Sesion"> | number
    nombre?: StringFilter<"Sesion"> | string
    notas?: StringNullableFilter<"Sesion"> | string | null
    guardada?: BoolFilter<"Sesion"> | boolean
    eventos?: EventoOcularListRelationFilter
    metricas?: MetricaEspectralListRelationFilter
    resultado?: XOR<ResultadoNullableScalarRelationFilter, ResultadoWhereInput> | null
  }, "id">

  export type SesionOrderByWithAggregationInput = {
    id?: SortOrder
    fechaInicio?: SortOrder
    fechaFin?: SortOrderInput | SortOrder
    sujeto?: SortOrder
    modoEntrada?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
    nombre?: SortOrder
    notas?: SortOrderInput | SortOrder
    guardada?: SortOrder
    _count?: SesionCountOrderByAggregateInput
    _avg?: SesionAvgOrderByAggregateInput
    _max?: SesionMaxOrderByAggregateInput
    _min?: SesionMinOrderByAggregateInput
    _sum?: SesionSumOrderByAggregateInput
  }

  export type SesionScalarWhereWithAggregatesInput = {
    AND?: SesionScalarWhereWithAggregatesInput | SesionScalarWhereWithAggregatesInput[]
    OR?: SesionScalarWhereWithAggregatesInput[]
    NOT?: SesionScalarWhereWithAggregatesInput | SesionScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"Sesion"> | number
    fechaInicio?: DateTimeWithAggregatesFilter<"Sesion"> | Date | string
    fechaFin?: DateTimeNullableWithAggregatesFilter<"Sesion"> | Date | string | null
    sujeto?: StringWithAggregatesFilter<"Sesion"> | string
    modoEntrada?: StringWithAggregatesFilter<"Sesion"> | string
    notchHz?: IntWithAggregatesFilter<"Sesion"> | number
    pasabandaMin?: FloatWithAggregatesFilter<"Sesion"> | number
    pasabandaMax?: FloatWithAggregatesFilter<"Sesion"> | number
    umbralConfianza?: FloatWithAggregatesFilter<"Sesion"> | number
    retardoMs?: IntWithAggregatesFilter<"Sesion"> | number
    nombre?: StringWithAggregatesFilter<"Sesion"> | string
    notas?: StringNullableWithAggregatesFilter<"Sesion"> | string | null
    guardada?: BoolWithAggregatesFilter<"Sesion"> | boolean
  }

  export type EventoOcularWhereInput = {
    AND?: EventoOcularWhereInput | EventoOcularWhereInput[]
    OR?: EventoOcularWhereInput[]
    NOT?: EventoOcularWhereInput | EventoOcularWhereInput[]
    id?: IntFilter<"EventoOcular"> | number
    sesionId?: IntFilter<"EventoOcular"> | number
    marcaTiempo?: FloatFilter<"EventoOcular"> | number
    estado?: StringFilter<"EventoOcular"> | string
    confianza?: FloatNullableFilter<"EventoOcular"> | number | null
    earValor?: FloatNullableFilter<"EventoOcular"> | number | null
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }

  export type EventoOcularOrderByWithRelationInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    confianza?: SortOrderInput | SortOrder
    earValor?: SortOrderInput | SortOrder
    sesion?: SesionOrderByWithRelationInput
  }

  export type EventoOcularWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: EventoOcularWhereInput | EventoOcularWhereInput[]
    OR?: EventoOcularWhereInput[]
    NOT?: EventoOcularWhereInput | EventoOcularWhereInput[]
    sesionId?: IntFilter<"EventoOcular"> | number
    marcaTiempo?: FloatFilter<"EventoOcular"> | number
    estado?: StringFilter<"EventoOcular"> | string
    confianza?: FloatNullableFilter<"EventoOcular"> | number | null
    earValor?: FloatNullableFilter<"EventoOcular"> | number | null
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }, "id">

  export type EventoOcularOrderByWithAggregationInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    confianza?: SortOrderInput | SortOrder
    earValor?: SortOrderInput | SortOrder
    _count?: EventoOcularCountOrderByAggregateInput
    _avg?: EventoOcularAvgOrderByAggregateInput
    _max?: EventoOcularMaxOrderByAggregateInput
    _min?: EventoOcularMinOrderByAggregateInput
    _sum?: EventoOcularSumOrderByAggregateInput
  }

  export type EventoOcularScalarWhereWithAggregatesInput = {
    AND?: EventoOcularScalarWhereWithAggregatesInput | EventoOcularScalarWhereWithAggregatesInput[]
    OR?: EventoOcularScalarWhereWithAggregatesInput[]
    NOT?: EventoOcularScalarWhereWithAggregatesInput | EventoOcularScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"EventoOcular"> | number
    sesionId?: IntWithAggregatesFilter<"EventoOcular"> | number
    marcaTiempo?: FloatWithAggregatesFilter<"EventoOcular"> | number
    estado?: StringWithAggregatesFilter<"EventoOcular"> | string
    confianza?: FloatNullableWithAggregatesFilter<"EventoOcular"> | number | null
    earValor?: FloatNullableWithAggregatesFilter<"EventoOcular"> | number | null
  }

  export type MetricaEspectralWhereInput = {
    AND?: MetricaEspectralWhereInput | MetricaEspectralWhereInput[]
    OR?: MetricaEspectralWhereInput[]
    NOT?: MetricaEspectralWhereInput | MetricaEspectralWhereInput[]
    id?: IntFilter<"MetricaEspectral"> | number
    sesionId?: IntFilter<"MetricaEspectral"> | number
    marcaTiempo?: FloatFilter<"MetricaEspectral"> | number
    estado?: StringFilter<"MetricaEspectral"> | string
    delta?: FloatFilter<"MetricaEspectral"> | number
    theta?: FloatFilter<"MetricaEspectral"> | number
    alfa?: FloatFilter<"MetricaEspectral"> | number
    beta?: FloatFilter<"MetricaEspectral"> | number
    gamma?: FloatFilter<"MetricaEspectral"> | number
    razonAlfaBeta?: FloatFilter<"MetricaEspectral"> | number
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }

  export type MetricaEspectralOrderByWithRelationInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
    sesion?: SesionOrderByWithRelationInput
  }

  export type MetricaEspectralWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: MetricaEspectralWhereInput | MetricaEspectralWhereInput[]
    OR?: MetricaEspectralWhereInput[]
    NOT?: MetricaEspectralWhereInput | MetricaEspectralWhereInput[]
    sesionId?: IntFilter<"MetricaEspectral"> | number
    marcaTiempo?: FloatFilter<"MetricaEspectral"> | number
    estado?: StringFilter<"MetricaEspectral"> | string
    delta?: FloatFilter<"MetricaEspectral"> | number
    theta?: FloatFilter<"MetricaEspectral"> | number
    alfa?: FloatFilter<"MetricaEspectral"> | number
    beta?: FloatFilter<"MetricaEspectral"> | number
    gamma?: FloatFilter<"MetricaEspectral"> | number
    razonAlfaBeta?: FloatFilter<"MetricaEspectral"> | number
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }, "id">

  export type MetricaEspectralOrderByWithAggregationInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
    _count?: MetricaEspectralCountOrderByAggregateInput
    _avg?: MetricaEspectralAvgOrderByAggregateInput
    _max?: MetricaEspectralMaxOrderByAggregateInput
    _min?: MetricaEspectralMinOrderByAggregateInput
    _sum?: MetricaEspectralSumOrderByAggregateInput
  }

  export type MetricaEspectralScalarWhereWithAggregatesInput = {
    AND?: MetricaEspectralScalarWhereWithAggregatesInput | MetricaEspectralScalarWhereWithAggregatesInput[]
    OR?: MetricaEspectralScalarWhereWithAggregatesInput[]
    NOT?: MetricaEspectralScalarWhereWithAggregatesInput | MetricaEspectralScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"MetricaEspectral"> | number
    sesionId?: IntWithAggregatesFilter<"MetricaEspectral"> | number
    marcaTiempo?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    estado?: StringWithAggregatesFilter<"MetricaEspectral"> | string
    delta?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    theta?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    alfa?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    beta?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    gamma?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
    razonAlfaBeta?: FloatWithAggregatesFilter<"MetricaEspectral"> | number
  }

  export type ResultadoWhereInput = {
    AND?: ResultadoWhereInput | ResultadoWhereInput[]
    OR?: ResultadoWhereInput[]
    NOT?: ResultadoWhereInput | ResultadoWhereInput[]
    sesionId?: IntFilter<"Resultado"> | number
    incrementoAlfaPct?: FloatNullableFilter<"Resultado"> | number | null
    similitudCsvPct?: FloatNullableFilter<"Resultado"> | number | null
    veredicto?: StringNullableFilter<"Resultado"> | string | null
    interpretacionIa?: StringNullableFilter<"Resultado"> | string | null
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }

  export type ResultadoOrderByWithRelationInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrderInput | SortOrder
    similitudCsvPct?: SortOrderInput | SortOrder
    veredicto?: SortOrderInput | SortOrder
    interpretacionIa?: SortOrderInput | SortOrder
    sesion?: SesionOrderByWithRelationInput
  }

  export type ResultadoWhereUniqueInput = Prisma.AtLeast<{
    sesionId?: number
    AND?: ResultadoWhereInput | ResultadoWhereInput[]
    OR?: ResultadoWhereInput[]
    NOT?: ResultadoWhereInput | ResultadoWhereInput[]
    incrementoAlfaPct?: FloatNullableFilter<"Resultado"> | number | null
    similitudCsvPct?: FloatNullableFilter<"Resultado"> | number | null
    veredicto?: StringNullableFilter<"Resultado"> | string | null
    interpretacionIa?: StringNullableFilter<"Resultado"> | string | null
    sesion?: XOR<SesionScalarRelationFilter, SesionWhereInput>
  }, "sesionId">

  export type ResultadoOrderByWithAggregationInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrderInput | SortOrder
    similitudCsvPct?: SortOrderInput | SortOrder
    veredicto?: SortOrderInput | SortOrder
    interpretacionIa?: SortOrderInput | SortOrder
    _count?: ResultadoCountOrderByAggregateInput
    _avg?: ResultadoAvgOrderByAggregateInput
    _max?: ResultadoMaxOrderByAggregateInput
    _min?: ResultadoMinOrderByAggregateInput
    _sum?: ResultadoSumOrderByAggregateInput
  }

  export type ResultadoScalarWhereWithAggregatesInput = {
    AND?: ResultadoScalarWhereWithAggregatesInput | ResultadoScalarWhereWithAggregatesInput[]
    OR?: ResultadoScalarWhereWithAggregatesInput[]
    NOT?: ResultadoScalarWhereWithAggregatesInput | ResultadoScalarWhereWithAggregatesInput[]
    sesionId?: IntWithAggregatesFilter<"Resultado"> | number
    incrementoAlfaPct?: FloatNullableWithAggregatesFilter<"Resultado"> | number | null
    similitudCsvPct?: FloatNullableWithAggregatesFilter<"Resultado"> | number | null
    veredicto?: StringNullableWithAggregatesFilter<"Resultado"> | string | null
    interpretacionIa?: StringNullableWithAggregatesFilter<"Resultado"> | string | null
  }

  export type ConfiguracionWhereInput = {
    AND?: ConfiguracionWhereInput | ConfiguracionWhereInput[]
    OR?: ConfiguracionWhereInput[]
    NOT?: ConfiguracionWhereInput | ConfiguracionWhereInput[]
    clave?: StringFilter<"Configuracion"> | string
    valor?: StringFilter<"Configuracion"> | string
  }

  export type ConfiguracionOrderByWithRelationInput = {
    clave?: SortOrder
    valor?: SortOrder
  }

  export type ConfiguracionWhereUniqueInput = Prisma.AtLeast<{
    clave?: string
    AND?: ConfiguracionWhereInput | ConfiguracionWhereInput[]
    OR?: ConfiguracionWhereInput[]
    NOT?: ConfiguracionWhereInput | ConfiguracionWhereInput[]
    valor?: StringFilter<"Configuracion"> | string
  }, "clave">

  export type ConfiguracionOrderByWithAggregationInput = {
    clave?: SortOrder
    valor?: SortOrder
    _count?: ConfiguracionCountOrderByAggregateInput
    _max?: ConfiguracionMaxOrderByAggregateInput
    _min?: ConfiguracionMinOrderByAggregateInput
  }

  export type ConfiguracionScalarWhereWithAggregatesInput = {
    AND?: ConfiguracionScalarWhereWithAggregatesInput | ConfiguracionScalarWhereWithAggregatesInput[]
    OR?: ConfiguracionScalarWhereWithAggregatesInput[]
    NOT?: ConfiguracionScalarWhereWithAggregatesInput | ConfiguracionScalarWhereWithAggregatesInput[]
    clave?: StringWithAggregatesFilter<"Configuracion"> | string
    valor?: StringWithAggregatesFilter<"Configuracion"> | string
  }

  export type SesionCreateInput = {
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularCreateNestedManyWithoutSesionInput
    metricas?: MetricaEspectralCreateNestedManyWithoutSesionInput
    resultado?: ResultadoCreateNestedOneWithoutSesionInput
  }

  export type SesionUncheckedCreateInput = {
    id?: number
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularUncheckedCreateNestedManyWithoutSesionInput
    metricas?: MetricaEspectralUncheckedCreateNestedManyWithoutSesionInput
    resultado?: ResultadoUncheckedCreateNestedOneWithoutSesionInput
  }

  export type SesionUpdateInput = {
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUpdateManyWithoutSesionNestedInput
    metricas?: MetricaEspectralUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUpdateOneWithoutSesionNestedInput
  }

  export type SesionUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUncheckedUpdateManyWithoutSesionNestedInput
    metricas?: MetricaEspectralUncheckedUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUncheckedUpdateOneWithoutSesionNestedInput
  }

  export type SesionCreateManyInput = {
    id?: number
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
  }

  export type SesionUpdateManyMutationInput = {
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
  }

  export type SesionUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
  }

  export type EventoOcularCreateInput = {
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
    sesion: SesionCreateNestedOneWithoutEventosInput
  }

  export type EventoOcularUncheckedCreateInput = {
    id?: number
    sesionId: number
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
  }

  export type EventoOcularUpdateInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
    sesion?: SesionUpdateOneRequiredWithoutEventosNestedInput
  }

  export type EventoOcularUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    sesionId?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type EventoOcularCreateManyInput = {
    id?: number
    sesionId: number
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
  }

  export type EventoOcularUpdateManyMutationInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type EventoOcularUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    sesionId?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type MetricaEspectralCreateInput = {
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
    sesion: SesionCreateNestedOneWithoutMetricasInput
  }

  export type MetricaEspectralUncheckedCreateInput = {
    id?: number
    sesionId: number
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
  }

  export type MetricaEspectralUpdateInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
    sesion?: SesionUpdateOneRequiredWithoutMetricasNestedInput
  }

  export type MetricaEspectralUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    sesionId?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }

  export type MetricaEspectralCreateManyInput = {
    id?: number
    sesionId: number
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
  }

  export type MetricaEspectralUpdateManyMutationInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }

  export type MetricaEspectralUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    sesionId?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }

  export type ResultadoCreateInput = {
    incrementoAlfaPct?: number | null
    similitudCsvPct?: number | null
    veredicto?: string | null
    interpretacionIa?: string | null
    sesion: SesionCreateNestedOneWithoutResultadoInput
  }

  export type ResultadoUncheckedCreateInput = {
    sesionId: number
    incrementoAlfaPct?: number | null
    similitudCsvPct?: number | null
    veredicto?: string | null
    interpretacionIa?: string | null
  }

  export type ResultadoUpdateInput = {
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
    sesion?: SesionUpdateOneRequiredWithoutResultadoNestedInput
  }

  export type ResultadoUncheckedUpdateInput = {
    sesionId?: IntFieldUpdateOperationsInput | number
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ResultadoCreateManyInput = {
    sesionId: number
    incrementoAlfaPct?: number | null
    similitudCsvPct?: number | null
    veredicto?: string | null
    interpretacionIa?: string | null
  }

  export type ResultadoUpdateManyMutationInput = {
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ResultadoUncheckedUpdateManyInput = {
    sesionId?: IntFieldUpdateOperationsInput | number
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ConfiguracionCreateInput = {
    clave: string
    valor: string
  }

  export type ConfiguracionUncheckedCreateInput = {
    clave: string
    valor: string
  }

  export type ConfiguracionUpdateInput = {
    clave?: StringFieldUpdateOperationsInput | string
    valor?: StringFieldUpdateOperationsInput | string
  }

  export type ConfiguracionUncheckedUpdateInput = {
    clave?: StringFieldUpdateOperationsInput | string
    valor?: StringFieldUpdateOperationsInput | string
  }

  export type ConfiguracionCreateManyInput = {
    clave: string
    valor: string
  }

  export type ConfiguracionUpdateManyMutationInput = {
    clave?: StringFieldUpdateOperationsInput | string
    valor?: StringFieldUpdateOperationsInput | string
  }

  export type ConfiguracionUncheckedUpdateManyInput = {
    clave?: StringFieldUpdateOperationsInput | string
    valor?: StringFieldUpdateOperationsInput | string
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type FloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type EventoOcularListRelationFilter = {
    every?: EventoOcularWhereInput
    some?: EventoOcularWhereInput
    none?: EventoOcularWhereInput
  }

  export type MetricaEspectralListRelationFilter = {
    every?: MetricaEspectralWhereInput
    some?: MetricaEspectralWhereInput
    none?: MetricaEspectralWhereInput
  }

  export type ResultadoNullableScalarRelationFilter = {
    is?: ResultadoWhereInput | null
    isNot?: ResultadoWhereInput | null
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type EventoOcularOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type MetricaEspectralOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type SesionCountOrderByAggregateInput = {
    id?: SortOrder
    fechaInicio?: SortOrder
    fechaFin?: SortOrder
    sujeto?: SortOrder
    modoEntrada?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
    nombre?: SortOrder
    notas?: SortOrder
    guardada?: SortOrder
  }

  export type SesionAvgOrderByAggregateInput = {
    id?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
  }

  export type SesionMaxOrderByAggregateInput = {
    id?: SortOrder
    fechaInicio?: SortOrder
    fechaFin?: SortOrder
    sujeto?: SortOrder
    modoEntrada?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
    nombre?: SortOrder
    notas?: SortOrder
    guardada?: SortOrder
  }

  export type SesionMinOrderByAggregateInput = {
    id?: SortOrder
    fechaInicio?: SortOrder
    fechaFin?: SortOrder
    sujeto?: SortOrder
    modoEntrada?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
    nombre?: SortOrder
    notas?: SortOrder
    guardada?: SortOrder
  }

  export type SesionSumOrderByAggregateInput = {
    id?: SortOrder
    notchHz?: SortOrder
    pasabandaMin?: SortOrder
    pasabandaMax?: SortOrder
    umbralConfianza?: SortOrder
    retardoMs?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type FloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type SesionScalarRelationFilter = {
    is?: SesionWhereInput
    isNot?: SesionWhereInput
  }

  export type EventoOcularCountOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    confianza?: SortOrder
    earValor?: SortOrder
  }

  export type EventoOcularAvgOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    confianza?: SortOrder
    earValor?: SortOrder
  }

  export type EventoOcularMaxOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    confianza?: SortOrder
    earValor?: SortOrder
  }

  export type EventoOcularMinOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    confianza?: SortOrder
    earValor?: SortOrder
  }

  export type EventoOcularSumOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    confianza?: SortOrder
    earValor?: SortOrder
  }

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type MetricaEspectralCountOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
  }

  export type MetricaEspectralAvgOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
  }

  export type MetricaEspectralMaxOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
  }

  export type MetricaEspectralMinOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    estado?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
  }

  export type MetricaEspectralSumOrderByAggregateInput = {
    id?: SortOrder
    sesionId?: SortOrder
    marcaTiempo?: SortOrder
    delta?: SortOrder
    theta?: SortOrder
    alfa?: SortOrder
    beta?: SortOrder
    gamma?: SortOrder
    razonAlfaBeta?: SortOrder
  }

  export type ResultadoCountOrderByAggregateInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrder
    similitudCsvPct?: SortOrder
    veredicto?: SortOrder
    interpretacionIa?: SortOrder
  }

  export type ResultadoAvgOrderByAggregateInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrder
    similitudCsvPct?: SortOrder
  }

  export type ResultadoMaxOrderByAggregateInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrder
    similitudCsvPct?: SortOrder
    veredicto?: SortOrder
    interpretacionIa?: SortOrder
  }

  export type ResultadoMinOrderByAggregateInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrder
    similitudCsvPct?: SortOrder
    veredicto?: SortOrder
    interpretacionIa?: SortOrder
  }

  export type ResultadoSumOrderByAggregateInput = {
    sesionId?: SortOrder
    incrementoAlfaPct?: SortOrder
    similitudCsvPct?: SortOrder
  }

  export type ConfiguracionCountOrderByAggregateInput = {
    clave?: SortOrder
    valor?: SortOrder
  }

  export type ConfiguracionMaxOrderByAggregateInput = {
    clave?: SortOrder
    valor?: SortOrder
  }

  export type ConfiguracionMinOrderByAggregateInput = {
    clave?: SortOrder
    valor?: SortOrder
  }

  export type EventoOcularCreateNestedManyWithoutSesionInput = {
    create?: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput> | EventoOcularCreateWithoutSesionInput[] | EventoOcularUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: EventoOcularCreateOrConnectWithoutSesionInput | EventoOcularCreateOrConnectWithoutSesionInput[]
    createMany?: EventoOcularCreateManySesionInputEnvelope
    connect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
  }

  export type MetricaEspectralCreateNestedManyWithoutSesionInput = {
    create?: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput> | MetricaEspectralCreateWithoutSesionInput[] | MetricaEspectralUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: MetricaEspectralCreateOrConnectWithoutSesionInput | MetricaEspectralCreateOrConnectWithoutSesionInput[]
    createMany?: MetricaEspectralCreateManySesionInputEnvelope
    connect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
  }

  export type ResultadoCreateNestedOneWithoutSesionInput = {
    create?: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
    connectOrCreate?: ResultadoCreateOrConnectWithoutSesionInput
    connect?: ResultadoWhereUniqueInput
  }

  export type EventoOcularUncheckedCreateNestedManyWithoutSesionInput = {
    create?: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput> | EventoOcularCreateWithoutSesionInput[] | EventoOcularUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: EventoOcularCreateOrConnectWithoutSesionInput | EventoOcularCreateOrConnectWithoutSesionInput[]
    createMany?: EventoOcularCreateManySesionInputEnvelope
    connect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
  }

  export type MetricaEspectralUncheckedCreateNestedManyWithoutSesionInput = {
    create?: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput> | MetricaEspectralCreateWithoutSesionInput[] | MetricaEspectralUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: MetricaEspectralCreateOrConnectWithoutSesionInput | MetricaEspectralCreateOrConnectWithoutSesionInput[]
    createMany?: MetricaEspectralCreateManySesionInputEnvelope
    connect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
  }

  export type ResultadoUncheckedCreateNestedOneWithoutSesionInput = {
    create?: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
    connectOrCreate?: ResultadoCreateOrConnectWithoutSesionInput
    connect?: ResultadoWhereUniqueInput
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type EventoOcularUpdateManyWithoutSesionNestedInput = {
    create?: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput> | EventoOcularCreateWithoutSesionInput[] | EventoOcularUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: EventoOcularCreateOrConnectWithoutSesionInput | EventoOcularCreateOrConnectWithoutSesionInput[]
    upsert?: EventoOcularUpsertWithWhereUniqueWithoutSesionInput | EventoOcularUpsertWithWhereUniqueWithoutSesionInput[]
    createMany?: EventoOcularCreateManySesionInputEnvelope
    set?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    disconnect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    delete?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    connect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    update?: EventoOcularUpdateWithWhereUniqueWithoutSesionInput | EventoOcularUpdateWithWhereUniqueWithoutSesionInput[]
    updateMany?: EventoOcularUpdateManyWithWhereWithoutSesionInput | EventoOcularUpdateManyWithWhereWithoutSesionInput[]
    deleteMany?: EventoOcularScalarWhereInput | EventoOcularScalarWhereInput[]
  }

  export type MetricaEspectralUpdateManyWithoutSesionNestedInput = {
    create?: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput> | MetricaEspectralCreateWithoutSesionInput[] | MetricaEspectralUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: MetricaEspectralCreateOrConnectWithoutSesionInput | MetricaEspectralCreateOrConnectWithoutSesionInput[]
    upsert?: MetricaEspectralUpsertWithWhereUniqueWithoutSesionInput | MetricaEspectralUpsertWithWhereUniqueWithoutSesionInput[]
    createMany?: MetricaEspectralCreateManySesionInputEnvelope
    set?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    disconnect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    delete?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    connect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    update?: MetricaEspectralUpdateWithWhereUniqueWithoutSesionInput | MetricaEspectralUpdateWithWhereUniqueWithoutSesionInput[]
    updateMany?: MetricaEspectralUpdateManyWithWhereWithoutSesionInput | MetricaEspectralUpdateManyWithWhereWithoutSesionInput[]
    deleteMany?: MetricaEspectralScalarWhereInput | MetricaEspectralScalarWhereInput[]
  }

  export type ResultadoUpdateOneWithoutSesionNestedInput = {
    create?: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
    connectOrCreate?: ResultadoCreateOrConnectWithoutSesionInput
    upsert?: ResultadoUpsertWithoutSesionInput
    disconnect?: ResultadoWhereInput | boolean
    delete?: ResultadoWhereInput | boolean
    connect?: ResultadoWhereUniqueInput
    update?: XOR<XOR<ResultadoUpdateToOneWithWhereWithoutSesionInput, ResultadoUpdateWithoutSesionInput>, ResultadoUncheckedUpdateWithoutSesionInput>
  }

  export type EventoOcularUncheckedUpdateManyWithoutSesionNestedInput = {
    create?: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput> | EventoOcularCreateWithoutSesionInput[] | EventoOcularUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: EventoOcularCreateOrConnectWithoutSesionInput | EventoOcularCreateOrConnectWithoutSesionInput[]
    upsert?: EventoOcularUpsertWithWhereUniqueWithoutSesionInput | EventoOcularUpsertWithWhereUniqueWithoutSesionInput[]
    createMany?: EventoOcularCreateManySesionInputEnvelope
    set?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    disconnect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    delete?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    connect?: EventoOcularWhereUniqueInput | EventoOcularWhereUniqueInput[]
    update?: EventoOcularUpdateWithWhereUniqueWithoutSesionInput | EventoOcularUpdateWithWhereUniqueWithoutSesionInput[]
    updateMany?: EventoOcularUpdateManyWithWhereWithoutSesionInput | EventoOcularUpdateManyWithWhereWithoutSesionInput[]
    deleteMany?: EventoOcularScalarWhereInput | EventoOcularScalarWhereInput[]
  }

  export type MetricaEspectralUncheckedUpdateManyWithoutSesionNestedInput = {
    create?: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput> | MetricaEspectralCreateWithoutSesionInput[] | MetricaEspectralUncheckedCreateWithoutSesionInput[]
    connectOrCreate?: MetricaEspectralCreateOrConnectWithoutSesionInput | MetricaEspectralCreateOrConnectWithoutSesionInput[]
    upsert?: MetricaEspectralUpsertWithWhereUniqueWithoutSesionInput | MetricaEspectralUpsertWithWhereUniqueWithoutSesionInput[]
    createMany?: MetricaEspectralCreateManySesionInputEnvelope
    set?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    disconnect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    delete?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    connect?: MetricaEspectralWhereUniqueInput | MetricaEspectralWhereUniqueInput[]
    update?: MetricaEspectralUpdateWithWhereUniqueWithoutSesionInput | MetricaEspectralUpdateWithWhereUniqueWithoutSesionInput[]
    updateMany?: MetricaEspectralUpdateManyWithWhereWithoutSesionInput | MetricaEspectralUpdateManyWithWhereWithoutSesionInput[]
    deleteMany?: MetricaEspectralScalarWhereInput | MetricaEspectralScalarWhereInput[]
  }

  export type ResultadoUncheckedUpdateOneWithoutSesionNestedInput = {
    create?: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
    connectOrCreate?: ResultadoCreateOrConnectWithoutSesionInput
    upsert?: ResultadoUpsertWithoutSesionInput
    disconnect?: ResultadoWhereInput | boolean
    delete?: ResultadoWhereInput | boolean
    connect?: ResultadoWhereUniqueInput
    update?: XOR<XOR<ResultadoUpdateToOneWithWhereWithoutSesionInput, ResultadoUpdateWithoutSesionInput>, ResultadoUncheckedUpdateWithoutSesionInput>
  }

  export type SesionCreateNestedOneWithoutEventosInput = {
    create?: XOR<SesionCreateWithoutEventosInput, SesionUncheckedCreateWithoutEventosInput>
    connectOrCreate?: SesionCreateOrConnectWithoutEventosInput
    connect?: SesionWhereUniqueInput
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type SesionUpdateOneRequiredWithoutEventosNestedInput = {
    create?: XOR<SesionCreateWithoutEventosInput, SesionUncheckedCreateWithoutEventosInput>
    connectOrCreate?: SesionCreateOrConnectWithoutEventosInput
    upsert?: SesionUpsertWithoutEventosInput
    connect?: SesionWhereUniqueInput
    update?: XOR<XOR<SesionUpdateToOneWithWhereWithoutEventosInput, SesionUpdateWithoutEventosInput>, SesionUncheckedUpdateWithoutEventosInput>
  }

  export type SesionCreateNestedOneWithoutMetricasInput = {
    create?: XOR<SesionCreateWithoutMetricasInput, SesionUncheckedCreateWithoutMetricasInput>
    connectOrCreate?: SesionCreateOrConnectWithoutMetricasInput
    connect?: SesionWhereUniqueInput
  }

  export type SesionUpdateOneRequiredWithoutMetricasNestedInput = {
    create?: XOR<SesionCreateWithoutMetricasInput, SesionUncheckedCreateWithoutMetricasInput>
    connectOrCreate?: SesionCreateOrConnectWithoutMetricasInput
    upsert?: SesionUpsertWithoutMetricasInput
    connect?: SesionWhereUniqueInput
    update?: XOR<XOR<SesionUpdateToOneWithWhereWithoutMetricasInput, SesionUpdateWithoutMetricasInput>, SesionUncheckedUpdateWithoutMetricasInput>
  }

  export type SesionCreateNestedOneWithoutResultadoInput = {
    create?: XOR<SesionCreateWithoutResultadoInput, SesionUncheckedCreateWithoutResultadoInput>
    connectOrCreate?: SesionCreateOrConnectWithoutResultadoInput
    connect?: SesionWhereUniqueInput
  }

  export type SesionUpdateOneRequiredWithoutResultadoNestedInput = {
    create?: XOR<SesionCreateWithoutResultadoInput, SesionUncheckedCreateWithoutResultadoInput>
    connectOrCreate?: SesionCreateOrConnectWithoutResultadoInput
    upsert?: SesionUpsertWithoutResultadoInput
    connect?: SesionWhereUniqueInput
    update?: XOR<XOR<SesionUpdateToOneWithWhereWithoutResultadoInput, SesionUpdateWithoutResultadoInput>, SesionUncheckedUpdateWithoutResultadoInput>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[]
    notIn?: Date[] | string[]
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | null
    notIn?: Date[] | string[] | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[]
    notIn?: string[]
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedFloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[]
    notIn?: number[]
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | null
    notIn?: string[] | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | null
    notIn?: number[] | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type EventoOcularCreateWithoutSesionInput = {
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
  }

  export type EventoOcularUncheckedCreateWithoutSesionInput = {
    id?: number
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
  }

  export type EventoOcularCreateOrConnectWithoutSesionInput = {
    where: EventoOcularWhereUniqueInput
    create: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput>
  }

  export type EventoOcularCreateManySesionInputEnvelope = {
    data: EventoOcularCreateManySesionInput | EventoOcularCreateManySesionInput[]
  }

  export type MetricaEspectralCreateWithoutSesionInput = {
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
  }

  export type MetricaEspectralUncheckedCreateWithoutSesionInput = {
    id?: number
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
  }

  export type MetricaEspectralCreateOrConnectWithoutSesionInput = {
    where: MetricaEspectralWhereUniqueInput
    create: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput>
  }

  export type MetricaEspectralCreateManySesionInputEnvelope = {
    data: MetricaEspectralCreateManySesionInput | MetricaEspectralCreateManySesionInput[]
  }

  export type ResultadoCreateWithoutSesionInput = {
    incrementoAlfaPct?: number | null
    similitudCsvPct?: number | null
    veredicto?: string | null
    interpretacionIa?: string | null
  }

  export type ResultadoUncheckedCreateWithoutSesionInput = {
    incrementoAlfaPct?: number | null
    similitudCsvPct?: number | null
    veredicto?: string | null
    interpretacionIa?: string | null
  }

  export type ResultadoCreateOrConnectWithoutSesionInput = {
    where: ResultadoWhereUniqueInput
    create: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
  }

  export type EventoOcularUpsertWithWhereUniqueWithoutSesionInput = {
    where: EventoOcularWhereUniqueInput
    update: XOR<EventoOcularUpdateWithoutSesionInput, EventoOcularUncheckedUpdateWithoutSesionInput>
    create: XOR<EventoOcularCreateWithoutSesionInput, EventoOcularUncheckedCreateWithoutSesionInput>
  }

  export type EventoOcularUpdateWithWhereUniqueWithoutSesionInput = {
    where: EventoOcularWhereUniqueInput
    data: XOR<EventoOcularUpdateWithoutSesionInput, EventoOcularUncheckedUpdateWithoutSesionInput>
  }

  export type EventoOcularUpdateManyWithWhereWithoutSesionInput = {
    where: EventoOcularScalarWhereInput
    data: XOR<EventoOcularUpdateManyMutationInput, EventoOcularUncheckedUpdateManyWithoutSesionInput>
  }

  export type EventoOcularScalarWhereInput = {
    AND?: EventoOcularScalarWhereInput | EventoOcularScalarWhereInput[]
    OR?: EventoOcularScalarWhereInput[]
    NOT?: EventoOcularScalarWhereInput | EventoOcularScalarWhereInput[]
    id?: IntFilter<"EventoOcular"> | number
    sesionId?: IntFilter<"EventoOcular"> | number
    marcaTiempo?: FloatFilter<"EventoOcular"> | number
    estado?: StringFilter<"EventoOcular"> | string
    confianza?: FloatNullableFilter<"EventoOcular"> | number | null
    earValor?: FloatNullableFilter<"EventoOcular"> | number | null
  }

  export type MetricaEspectralUpsertWithWhereUniqueWithoutSesionInput = {
    where: MetricaEspectralWhereUniqueInput
    update: XOR<MetricaEspectralUpdateWithoutSesionInput, MetricaEspectralUncheckedUpdateWithoutSesionInput>
    create: XOR<MetricaEspectralCreateWithoutSesionInput, MetricaEspectralUncheckedCreateWithoutSesionInput>
  }

  export type MetricaEspectralUpdateWithWhereUniqueWithoutSesionInput = {
    where: MetricaEspectralWhereUniqueInput
    data: XOR<MetricaEspectralUpdateWithoutSesionInput, MetricaEspectralUncheckedUpdateWithoutSesionInput>
  }

  export type MetricaEspectralUpdateManyWithWhereWithoutSesionInput = {
    where: MetricaEspectralScalarWhereInput
    data: XOR<MetricaEspectralUpdateManyMutationInput, MetricaEspectralUncheckedUpdateManyWithoutSesionInput>
  }

  export type MetricaEspectralScalarWhereInput = {
    AND?: MetricaEspectralScalarWhereInput | MetricaEspectralScalarWhereInput[]
    OR?: MetricaEspectralScalarWhereInput[]
    NOT?: MetricaEspectralScalarWhereInput | MetricaEspectralScalarWhereInput[]
    id?: IntFilter<"MetricaEspectral"> | number
    sesionId?: IntFilter<"MetricaEspectral"> | number
    marcaTiempo?: FloatFilter<"MetricaEspectral"> | number
    estado?: StringFilter<"MetricaEspectral"> | string
    delta?: FloatFilter<"MetricaEspectral"> | number
    theta?: FloatFilter<"MetricaEspectral"> | number
    alfa?: FloatFilter<"MetricaEspectral"> | number
    beta?: FloatFilter<"MetricaEspectral"> | number
    gamma?: FloatFilter<"MetricaEspectral"> | number
    razonAlfaBeta?: FloatFilter<"MetricaEspectral"> | number
  }

  export type ResultadoUpsertWithoutSesionInput = {
    update: XOR<ResultadoUpdateWithoutSesionInput, ResultadoUncheckedUpdateWithoutSesionInput>
    create: XOR<ResultadoCreateWithoutSesionInput, ResultadoUncheckedCreateWithoutSesionInput>
    where?: ResultadoWhereInput
  }

  export type ResultadoUpdateToOneWithWhereWithoutSesionInput = {
    where?: ResultadoWhereInput
    data: XOR<ResultadoUpdateWithoutSesionInput, ResultadoUncheckedUpdateWithoutSesionInput>
  }

  export type ResultadoUpdateWithoutSesionInput = {
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ResultadoUncheckedUpdateWithoutSesionInput = {
    incrementoAlfaPct?: NullableFloatFieldUpdateOperationsInput | number | null
    similitudCsvPct?: NullableFloatFieldUpdateOperationsInput | number | null
    veredicto?: NullableStringFieldUpdateOperationsInput | string | null
    interpretacionIa?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type SesionCreateWithoutEventosInput = {
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    metricas?: MetricaEspectralCreateNestedManyWithoutSesionInput
    resultado?: ResultadoCreateNestedOneWithoutSesionInput
  }

  export type SesionUncheckedCreateWithoutEventosInput = {
    id?: number
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    metricas?: MetricaEspectralUncheckedCreateNestedManyWithoutSesionInput
    resultado?: ResultadoUncheckedCreateNestedOneWithoutSesionInput
  }

  export type SesionCreateOrConnectWithoutEventosInput = {
    where: SesionWhereUniqueInput
    create: XOR<SesionCreateWithoutEventosInput, SesionUncheckedCreateWithoutEventosInput>
  }

  export type SesionUpsertWithoutEventosInput = {
    update: XOR<SesionUpdateWithoutEventosInput, SesionUncheckedUpdateWithoutEventosInput>
    create: XOR<SesionCreateWithoutEventosInput, SesionUncheckedCreateWithoutEventosInput>
    where?: SesionWhereInput
  }

  export type SesionUpdateToOneWithWhereWithoutEventosInput = {
    where?: SesionWhereInput
    data: XOR<SesionUpdateWithoutEventosInput, SesionUncheckedUpdateWithoutEventosInput>
  }

  export type SesionUpdateWithoutEventosInput = {
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    metricas?: MetricaEspectralUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUpdateOneWithoutSesionNestedInput
  }

  export type SesionUncheckedUpdateWithoutEventosInput = {
    id?: IntFieldUpdateOperationsInput | number
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    metricas?: MetricaEspectralUncheckedUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUncheckedUpdateOneWithoutSesionNestedInput
  }

  export type SesionCreateWithoutMetricasInput = {
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularCreateNestedManyWithoutSesionInput
    resultado?: ResultadoCreateNestedOneWithoutSesionInput
  }

  export type SesionUncheckedCreateWithoutMetricasInput = {
    id?: number
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularUncheckedCreateNestedManyWithoutSesionInput
    resultado?: ResultadoUncheckedCreateNestedOneWithoutSesionInput
  }

  export type SesionCreateOrConnectWithoutMetricasInput = {
    where: SesionWhereUniqueInput
    create: XOR<SesionCreateWithoutMetricasInput, SesionUncheckedCreateWithoutMetricasInput>
  }

  export type SesionUpsertWithoutMetricasInput = {
    update: XOR<SesionUpdateWithoutMetricasInput, SesionUncheckedUpdateWithoutMetricasInput>
    create: XOR<SesionCreateWithoutMetricasInput, SesionUncheckedCreateWithoutMetricasInput>
    where?: SesionWhereInput
  }

  export type SesionUpdateToOneWithWhereWithoutMetricasInput = {
    where?: SesionWhereInput
    data: XOR<SesionUpdateWithoutMetricasInput, SesionUncheckedUpdateWithoutMetricasInput>
  }

  export type SesionUpdateWithoutMetricasInput = {
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUpdateOneWithoutSesionNestedInput
  }

  export type SesionUncheckedUpdateWithoutMetricasInput = {
    id?: IntFieldUpdateOperationsInput | number
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUncheckedUpdateManyWithoutSesionNestedInput
    resultado?: ResultadoUncheckedUpdateOneWithoutSesionNestedInput
  }

  export type SesionCreateWithoutResultadoInput = {
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularCreateNestedManyWithoutSesionInput
    metricas?: MetricaEspectralCreateNestedManyWithoutSesionInput
  }

  export type SesionUncheckedCreateWithoutResultadoInput = {
    id?: number
    fechaInicio?: Date | string
    fechaFin?: Date | string | null
    sujeto: string
    modoEntrada: string
    notchHz: number
    pasabandaMin: number
    pasabandaMax: number
    umbralConfianza: number
    retardoMs: number
    nombre: string
    notas?: string | null
    guardada?: boolean
    eventos?: EventoOcularUncheckedCreateNestedManyWithoutSesionInput
    metricas?: MetricaEspectralUncheckedCreateNestedManyWithoutSesionInput
  }

  export type SesionCreateOrConnectWithoutResultadoInput = {
    where: SesionWhereUniqueInput
    create: XOR<SesionCreateWithoutResultadoInput, SesionUncheckedCreateWithoutResultadoInput>
  }

  export type SesionUpsertWithoutResultadoInput = {
    update: XOR<SesionUpdateWithoutResultadoInput, SesionUncheckedUpdateWithoutResultadoInput>
    create: XOR<SesionCreateWithoutResultadoInput, SesionUncheckedCreateWithoutResultadoInput>
    where?: SesionWhereInput
  }

  export type SesionUpdateToOneWithWhereWithoutResultadoInput = {
    where?: SesionWhereInput
    data: XOR<SesionUpdateWithoutResultadoInput, SesionUncheckedUpdateWithoutResultadoInput>
  }

  export type SesionUpdateWithoutResultadoInput = {
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUpdateManyWithoutSesionNestedInput
    metricas?: MetricaEspectralUpdateManyWithoutSesionNestedInput
  }

  export type SesionUncheckedUpdateWithoutResultadoInput = {
    id?: IntFieldUpdateOperationsInput | number
    fechaInicio?: DateTimeFieldUpdateOperationsInput | Date | string
    fechaFin?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    sujeto?: StringFieldUpdateOperationsInput | string
    modoEntrada?: StringFieldUpdateOperationsInput | string
    notchHz?: IntFieldUpdateOperationsInput | number
    pasabandaMin?: FloatFieldUpdateOperationsInput | number
    pasabandaMax?: FloatFieldUpdateOperationsInput | number
    umbralConfianza?: FloatFieldUpdateOperationsInput | number
    retardoMs?: IntFieldUpdateOperationsInput | number
    nombre?: StringFieldUpdateOperationsInput | string
    notas?: NullableStringFieldUpdateOperationsInput | string | null
    guardada?: BoolFieldUpdateOperationsInput | boolean
    eventos?: EventoOcularUncheckedUpdateManyWithoutSesionNestedInput
    metricas?: MetricaEspectralUncheckedUpdateManyWithoutSesionNestedInput
  }

  export type EventoOcularCreateManySesionInput = {
    id?: number
    marcaTiempo: number
    estado: string
    confianza?: number | null
    earValor?: number | null
  }

  export type MetricaEspectralCreateManySesionInput = {
    id?: number
    marcaTiempo: number
    estado: string
    delta: number
    theta: number
    alfa: number
    beta: number
    gamma: number
    razonAlfaBeta: number
  }

  export type EventoOcularUpdateWithoutSesionInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type EventoOcularUncheckedUpdateWithoutSesionInput = {
    id?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type EventoOcularUncheckedUpdateManyWithoutSesionInput = {
    id?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    confianza?: NullableFloatFieldUpdateOperationsInput | number | null
    earValor?: NullableFloatFieldUpdateOperationsInput | number | null
  }

  export type MetricaEspectralUpdateWithoutSesionInput = {
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }

  export type MetricaEspectralUncheckedUpdateWithoutSesionInput = {
    id?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }

  export type MetricaEspectralUncheckedUpdateManyWithoutSesionInput = {
    id?: IntFieldUpdateOperationsInput | number
    marcaTiempo?: FloatFieldUpdateOperationsInput | number
    estado?: StringFieldUpdateOperationsInput | string
    delta?: FloatFieldUpdateOperationsInput | number
    theta?: FloatFieldUpdateOperationsInput | number
    alfa?: FloatFieldUpdateOperationsInput | number
    beta?: FloatFieldUpdateOperationsInput | number
    gamma?: FloatFieldUpdateOperationsInput | number
    razonAlfaBeta?: FloatFieldUpdateOperationsInput | number
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}