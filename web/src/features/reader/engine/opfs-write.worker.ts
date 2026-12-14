/**
 * Worker de un solo uso para escribir un fichero en OPFS desde la página en
 * los navegadores sin `createWritable()` (Safari anterior a la 26). Dentro de
 * un Worker sí existe la escritura síncrona.
 *
 * Importa opfs-direct.ts y NO opfs-write.ts: ese crea este Worker, y
 * importarlo aquí sería un círculo (ver la cabecera de opfs-direct.ts).
 */
import { writeOpfsDirect, type OpfsWriteRequest } from "./opfs-direct";

self.onmessage = async ({ data: { dir, name, data } }: MessageEvent<OpfsWriteRequest>) => {
  try {
    if (!(await writeOpfsDirect(dir, name, data))) throw new Error("Este navegador no permite guardar ficheros.");
    postMessage(null);
  } catch (err) {
    postMessage(err instanceof Error ? err.message : String(err));
  }
};
