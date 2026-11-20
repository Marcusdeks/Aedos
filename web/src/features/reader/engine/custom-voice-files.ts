import type { CustomVoiceId, PiperConfig } from "../lib/custom-voices";

/**
 * Ficheros de "Mis voces" en OPFS (el sistema de ficheros privado de cada web,
 * ver opfs-cache.ts). Por cada voz:
 *   - `<id>.onnx`: el modelo, tal como lo subió el usuario.
 *   - `<id>.json`: la configuración YA VALIDADA (ver parsePiperConfig).
 *
 * Lo usan dos lados: la página /voces (guarda y borra) y el Worker de Piper
 * (lee). OPFS funciona igual en el hilo principal y en un Worker.
 */

const DIR_NAME = "aedos-mis-voces";

const dir = () => navigator.storage.getDirectory().then((root) => root.getDirectoryHandle(DIR_NAME, { create: true }));

async function writeFile(folder: FileSystemDirectoryHandle, name: string, data: Blob | string): Promise<void> {
  const writable = await (await folder.getFileHandle(name, { create: true })).createWritable();
  await writable.write(data);
  await writable.close();
}

export async function saveVoiceFiles(id: CustomVoiceId, onnx: Blob, config: PiperConfig): Promise<void> {
  const folder = await dir();
  // Primero la configuración y luego el modelo: si falla a mitad, `deleteVoiceFiles` limpia los restos.
  await writeFile(folder, `${id}.json`, JSON.stringify(config));
  await writeFile(folder, `${id}.onnx`, onnx);
}

export async function readVoiceFiles(id: CustomVoiceId): Promise<{ onnx: Uint8Array; config: PiperConfig }> {
  const folder = await dir();
  const read = async (name: string) => (await folder.getFileHandle(name)).getFile();
  try {
    const [onnx, config] = await Promise.all([read(`${id}.onnx`), read(`${id}.json`)]);
    return { onnx: new Uint8Array(await onnx.arrayBuffer()), config: JSON.parse(await config.text()) as PiperConfig };
  } catch {
    // Se borró o el navegador vació el almacenamiento.
    throw new Error("No se encuentra esta voz en el navegador. Vuelve a subirla en «Mis voces».");
  }
}

export async function deleteVoiceFiles(id: CustomVoiceId): Promise<void> {
  const folder = await dir();
  // Puede que alguno no exista (subida a medias): no es un error.
  await Promise.all([`${id}.onnx`, `${id}.json`].map((name) => folder.removeEntry(name).catch(() => {})));
}
