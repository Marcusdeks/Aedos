/**
 * Pide al navegador que NO borre los datos de Aedos (libros, voces) aunque se
 * quede sin espacio: por defecto el almacenamiento es "best effort" y se puede
 * vaciar. Si se niega, los datos se guardan igual; solo que podría borrarlos
 * en un apuro. Por eso no se espera la respuesta ni importa si falla.
 */
export function persistStorage(): void {
  void navigator.storage?.persist?.().catch(() => {});
}
