/** Una dirección inventada, solo para que el navegador interprete la ruta. */
const BASE = "https://aedos.invalid";

/**
 * Convierte el `?next=` de una URL (adónde volver tras iniciar sesión) en una
 * ruta SEGURA de esta misma web. Si no lo es, devuelve "/".
 *
 * Evita una REDIRECCIÓN ABIERTA (open redirect): sin esta comprobación, un
 * enlace como `/entrar?next=https://web-falsa.com` mandaría al usuario, recién
 * identificado y confiado, a una página de un atacante. También bloquea los
 * trucos `//web-falsa.com` y `/\web-falsa.com`, que el navegador entiende
 * como "otra web".
 */
export function safePath(next: string | null | undefined): string {
  if (!next?.startsWith("/")) return "/";
  try {
    const url = new URL(next, BASE);
    return url.origin === BASE ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}
