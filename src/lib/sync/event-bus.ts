/**
 * Reloj lógico común y bus de eventos con marcas de tiempo sincronizadas cliente ↔ servidor.
 *  - Cliente: performance.now()
 *  - Servidor: process.hrtime.bigint() (enviado en el evento SSE «hola»)
 * Al abrir el SSE se calcula el desfase; así cualquier marca del cliente se expresa en el reloj del servidor.
 */
type Manejador<T> = (datos: T, marcaMs: number) => void;

class BusEventos {
  private manejadores = new Map<string, Set<Manejador<never>>>();

  suscribir<T>(evento: string, fn: Manejador<T>): () => void {
    if (!this.manejadores.has(evento)) this.manejadores.set(evento, new Set());
    this.manejadores.get(evento)?.add(fn as Manejador<never>);
    return () => this.manejadores.get(evento)?.delete(fn as Manejador<never>);
  }

  emitir<T>(evento: string, datos: T): void {
    const marca = relojCliente.ahora();
    this.manejadores.get(evento)?.forEach((fn) => (fn as Manejador<T>)(datos, marca));
  }
}

export const relojCliente = {
  /** Desfase = reloj_servidor − performance.now() (ms). */
  desfaseMs: 0,
  sincronizado: false,
  ahora(): number {
    return typeof performance !== "undefined" ? performance.now() : Date.now();
  },
  sincronizar(relojServidorMs: number): void {
    this.desfaseMs = relojServidorMs - this.ahora();
    this.sincronizado = true;
  },
  /** Convierte una marca del cliente al reloj del servidor. */
  aServidor(marcaClienteMs: number): number {
    return marcaClienteMs + this.desfaseMs;
  },
};

export const bus = new BusEventos();
