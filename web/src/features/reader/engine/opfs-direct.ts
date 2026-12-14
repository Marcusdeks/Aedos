/**
 * Escritura DIRECTA de ficheros en OPFS (el disco privado de cada web), sin
 * crear nunca Workers. Es la mitad de opfs-write.ts, separada a propósito: el
 * Worker de escritura importa este fichero y no el otro. Si importara
 * opfs-write.ts, que crea ese mismo Worker, el empaquetador intentaría incluir
 * el Worker dentro de sí mismo sin fin y la compilación se quedaría colgada.
 *
 * Hay dos formas de escribir un fichero de OPFS:
 *   - `createWritable()`: asíncrona y en cualquier hilo. Safari no la tiene
 *     hasta la versión 26 (iOS 26).
 *   - `createSyncAccessHandle()`: síncrona y SOLO dentro de un Worker (en la
 *     página bloquearía la interfaz). Safari la tiene desde la 15.2.
 */

/**
 * Lo que usamos de FileSystemSyncAccessHandle (los tipos del DOM no lo traen:
 * solo existe en Workers). En Safari anterior a la 16.4 sus métodos devolvían
 * promesas; por eso se espera cada uno con `await`, que vale para los dos casos.
 */
interface SyncAccessHandle {
  write(data: Uint8Array, options: { at: number }): number | Promise<number>;
  truncate(size: number): void | Promise<void>;
  flush(): void | Promise<void>;
  close(): void | Promise<void>;
}
/** Un fichero de OPFS tal como es de verdad: cualquiera de los dos métodos puede faltar. */
type FileHandle = Omit<FileSystemFileHandle, "createWritable"> &
  Partial<Pick<FileSystemFileHandle, "createWritable">> & {
    createSyncAccessHandle?(): Promise<SyncAccessHandle>;
  };

/** Contenido que se puede escribir: un fichero, un texto o una descarga en curso. */
export type OpfsData = Blob | string | ReadableStream<Uint8Array>;

/** El mensaje que recibe el Worker de escritura. */
export interface OpfsWriteRequest {
  dir: string;
  name: string;
  data: Blob;
}

/** Una carpeta de primer nivel de OPFS (se crea la primera vez). */
export const opfsDir = (name: string): Promise<FileSystemDirectoryHandle> =>
  navigator.storage.getDirectory().then((root) => root.getDirectoryHandle(name, { create: true }));

/**
 * Crea (o sustituye entero) el fichero `dir/name` con `data`, en este mismo
 * hilo. Devuelve `false`, sin haber escrito nada, si desde aquí no hay forma
 * de hacerlo (Safari antiguo, en la página): entonces hace falta un Worker.
 */
export async function writeOpfsDirect(dir: string, name: string, data: OpfsData): Promise<boolean> {
  const handle: FileHandle = await (await opfsDir(dir)).getFileHandle(name, { create: true });

  if (handle.createWritable) {
    const writable = await handle.createWritable();
    // `pipeTo` copia la descarga en trozos (sin tenerla entera en memoria) y cierra el fichero al acabar.
    if (data instanceof ReadableStream) await data.pipeTo(writable);
    else {
      await writable.write(data);
      await writable.close();
    }
    return true;
  }
  if (handle.createSyncAccessHandle) {
    await writeSync(await handle.createSyncAccessHandle(), data);
    return true;
  }
  return false;
}

/** Escritura síncrona (solo en Workers), trozo a trozo para no duplicar en memoria los ficheros grandes. */
async function writeSync(access: SyncAccessHandle, data: OpfsData): Promise<void> {
  try {
    await access.truncate(0); // si el fichero ya existía, se sustituye entero
    // `new Blob([...])` acepta tanto un texto como otro Blob.
    const reader = (data instanceof ReadableStream ? data : new Blob([data]).stream()).getReader();
    let at = 0;
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      at += await access.write(chunk.value, { at });
    }
    await access.flush();
  } finally {
    await access.close(); // libera el fichero aunque algo falle: si no, quedaría bloqueado
  }
}
