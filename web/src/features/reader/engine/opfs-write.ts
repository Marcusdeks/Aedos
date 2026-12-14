/**
 * Escritura de ficheros en OPFS que funciona en todos los navegadores que
 * tienen OPFS, Safari de iPhone incluido. Es lo que usa el resto del código.
 *
 * Primero lo intenta en este mismo hilo (ver opfs-direct.ts). Si no se puede
 * (Safari anterior a la 26 solo escribe desde un Worker), le encarga la
 * escritura a un Worker mínimo, opfs-write.worker.ts.
 */
import { opfsDir, writeOpfsDirect, type OpfsData, type OpfsWriteRequest } from "./opfs-direct";

export { opfsDir, type OpfsData };

/** Crea (o sustituye entero) el fichero `dir/name` con `data`. */
export async function writeOpfsFile(dir: string, name: string, data: OpfsData): Promise<void> {
  if (await writeOpfsDirect(dir, name, data)) return;
  // Ya estamos en un Worker y tampoco hay escritura síncrona: no queda otra forma.
  if (typeof window === "undefined") throw new Error("Este navegador no permite guardar ficheros.");
  // Un Worker no recibe bien una descarga a medias: se le pasa ya completa.
  return writeInWorker({ dir, name, data: data instanceof Blob ? data : await new Response(data).blob() });
}

/** Encarga la escritura a un Worker de un solo uso. */
function writeInWorker(request: OpfsWriteRequest): Promise<void> {
  const worker = new Worker(new URL("./opfs-write.worker.ts", import.meta.url), { type: "module" });
  return new Promise<void>((resolve, reject) => {
    // El Worker contesta `null` si ha ido bien, o el texto del error.
    worker.onmessage = ({ data }: MessageEvent<string | null>) => (data === null ? resolve() : reject(new Error(data)));
    worker.onerror = () => reject(new Error("No se pudo guardar el fichero en el navegador."));
    worker.postMessage(request);
  }).finally(() => worker.terminate());
}
