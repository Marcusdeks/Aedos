/**
 * Worker de un solo uso para escribir un fichero en OPFS desde la página en
 * los navegadores sin `createWritable()` (Safari anterior a la 26). Dentro de
 * un Worker sí existe la escritura síncrona.
 *
 * Importa direct.ts y NO index.ts: index.ts crea este Worker, e importarlo
 * aquí sería un círculo (ver la cabecera de direct.ts).
 */
import { errorMessage } from "../errors";
import { writeOpfsDirect, type OpfsWriteRequest } from "./direct";

self.onmessage = async ({ data: { dir, name, data } }: MessageEvent<OpfsWriteRequest>) => {
  try {
    if (!(await writeOpfsDirect(dir, name, data))) throw new Error("Este navegador no permite guardar ficheros.");
    postMessage(null);
  } catch (err) {
    postMessage(errorMessage(err));
  }
};
