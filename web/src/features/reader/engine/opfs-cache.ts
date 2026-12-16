import { moveOpfsFile, readOpfsFile, writeOpfsFile } from "@/lib/opfs";

/**
 * Caché de descargas en OPFS (ver src/lib/opfs): los modelos de voz se bajan
 * de internet UNA vez y después se leen del disco, también sin conexión.
 *
 * POR QUÉ EXISTE: Transformers.js guarda el modelo (262 MB) con la Cache API
 * del navegador. En Brave esa API está rota: cualquier `cache.put()` falla con
 * "Entry already exists", así que el modelo se volvía a descargar EN CADA
 * VISITA (medido: 95-126 s cada vez). En OPFS sí funciona.
 *
 * Implementa los dos métodos de la Cache API que pide Transformers.js
 * (`match` y `put`), así que la librería la usa sin saber qué hay debajo.
 */

const DIR_NAME = "aedos-models";

/**
 * Las claves son URLs ("https://huggingface.co/.../model.onnx"), con barras y
 * dos puntos que no valen en un nombre de fichero: las codificamos.
 */
const fileName = (key: string) => encodeURIComponent(key);

export const opfsCache = {
  /** Devuelve el fichero guardado como un `Response`, o `undefined` si no está. */
  async match(key: string): Promise<Response | undefined> {
    try {
      const file = await readOpfsFile(DIR_NAME, fileName(key));
      // El tamaño en la cabecera permite a la librería mostrar el progreso.
      return new Response(file, { headers: { "content-length": String(file.size) } });
    } catch {
      return undefined; // NotFoundError: no está en la caché
    }
  },

  /**
   * Guarda una respuesta. Se escribe primero en un fichero temporal y se
   * renombra al final (ESCRITURA ATÓMICA): si se cierra la pestaña a mitad de
   * los 262 MB, no queda un fichero a medias que luego se leería como si fuera
   * el modelo bueno. El cuerpo se escribe en trozos, a medida que llega.
   */
  async put(key: string, response: Response): Promise<void> {
    const name = fileName(key);
    await writeOpfsFile(DIR_NAME, `${name}.part`, response.body ?? "");
    await moveOpfsFile(DIR_NAME, `${name}.part`, name);
  },
};

/** `fetch` con caché en OPFS: la primera vez descarga, las siguientes lee del disco. */
export async function cachedFetch(url: string): Promise<Response> {
  const hit = await opfsCache.match(url);
  if (hit) return hit;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo descargar ${url} (HTTP ${res.status})`);
  // `clone()`: un cuerpo solo se puede leer una vez; una copia va a disco y la
  // otra se devuelve. Sin `await`: las dos copias avanzan a la vez, así quien
  // llama puede ir mostrando el progreso de la descarga mientras se guarda.
  // Si no se puede guardar (disco lleno...), no es grave: se usa igual y se descargará otra vez.
  void opfsCache.put(url, res.clone()).catch(() => {});
  return res;
}
