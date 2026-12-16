/**
 * OPFS (Origin Private File System): un pequeño sistema de ficheros privado de
 * cada web, dentro del navegador. Aedos guarda ahí lo que pesa: los modelos de
 * voz, las voces propias y las grabaciones del Estudio.
 *
 * Este módulo es la ÚNICA puerta a OPFS del resto del código: carpetas de un
 * solo nivel y ficheros por nombre. Funciona igual en la página y en un Worker.
 *
 * Escribir es lo delicado (Safari anterior a la 26 no tiene `createWritable`):
 * primero se intenta en este mismo hilo (ver direct.ts) y, si no se puede, se
 * le encarga a un Worker mínimo (write.worker.ts).
 */
import { opfsDir, writeOpfsDirect, type OpfsData, type OpfsWriteRequest } from "./direct";

export { opfsDir, type OpfsData };

/** `move()` (renombrar) y `keys()` (listar) existen en los navegadores con OPFS, pero aún no en los tipos de TypeScript. */
type MovableFile = FileSystemFileHandle & { move(newName: string): Promise<void> };
type ListableDir = FileSystemDirectoryHandle & { keys(): AsyncIterable<string> };

/** Crea (o sustituye entero) el fichero `dir/name` con `data`. */
export async function writeOpfsFile(dir: string, name: string, data: OpfsData): Promise<void> {
  if (await writeOpfsDirect(dir, name, data)) return;
  // Ya estamos en un Worker y tampoco hay escritura síncrona: no queda otra forma.
  if (typeof window === "undefined") throw new Error("Este navegador no permite guardar ficheros.");
  // Un Worker no recibe bien una descarga a medias: se le pasa ya completa.
  return writeInWorker({ dir, name, data: data instanceof Blob ? data : await new Response(data).blob() });
}

/** El fichero `dir/name`. Lanza `NotFoundError` si no existe. */
export async function readOpfsFile(dir: string, name: string): Promise<File> {
  return (await (await opfsDir(dir)).getFileHandle(name)).getFile();
}

/** Los nombres de los ficheros de una carpeta. */
export async function listOpfsFiles(dir: string): Promise<string[]> {
  const names: string[] = [];
  for await (const name of ((await opfsDir(dir)) as ListableDir).keys()) names.push(name);
  return names;
}

/** Renombra `dir/from` a `dir/to` (si `to` existía, lo sustituye). */
export async function moveOpfsFile(dir: string, from: string, to: string): Promise<void> {
  await ((await (await opfsDir(dir)).getFileHandle(from)) as MovableFile).move(to);
}

/** Borra un fichero. Si no existe, no es un error: el resultado es el mismo. */
export async function removeOpfsFile(dir: string, name: string): Promise<void> {
  await (await opfsDir(dir)).removeEntry(name).catch(() => {});
}

/** Borra una carpeta entera con todo lo que tenga. */
export async function removeOpfsDir(dir: string): Promise<void> {
  await (await navigator.storage.getDirectory()).removeEntry(dir, { recursive: true }).catch(() => {});
}

/** Encarga la escritura a un Worker de un solo uso. */
function writeInWorker(request: OpfsWriteRequest): Promise<void> {
  const worker = new Worker(new URL("./write.worker.ts", import.meta.url), { type: "module" });
  return new Promise<void>((resolve, reject) => {
    // El Worker contesta `null` si ha ido bien, o el texto del error.
    worker.onmessage = ({ data }: MessageEvent<string | null>) => (data === null ? resolve() : reject(new Error(data)));
    worker.onerror = () => reject(new Error("No se pudo guardar el fichero en el navegador."));
    worker.postMessage(request);
  }).finally(() => worker.terminate());
}
