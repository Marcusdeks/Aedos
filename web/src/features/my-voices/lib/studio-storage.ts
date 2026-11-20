import { createZip } from "./zip";

/**
 * Grabaciones del Estudio, guardadas en OPFS (el disco privado de la web):
 * se puede grabar un rato, cerrar y seguir otro día. Nunca salen del
 * navegador salvo cuando el usuario descarga el .zip.
 *
 * Cada frase N se guarda como "000N.wav": el mismo nombre que llevará en el
 * dataset de Piper.
 */

const DIR_NAME = "aedos-estudio";

/** `keys()` (recorrer la carpeta) existe en los navegadores con OPFS, pero aún no está en los tipos de TypeScript. */
type IterableDirectory = FileSystemDirectoryHandle & { keys(): AsyncIterable<string> };

const dir = () => navigator.storage.getDirectory().then((root) => root.getDirectoryHandle(DIR_NAME, { create: true }));

/** "0007.wav" para la frase de índice 6 (las frases se numeran desde 1). */
export const wavName = (index: number) => `${String(index + 1).padStart(4, "0")}.wav`;

export async function saveRecording(index: number, wav: Blob): Promise<void> {
  const writable = await (await (await dir()).getFileHandle(wavName(index), { create: true })).createWritable();
  await writable.write(wav);
  await writable.close();
}

export async function readRecording(index: number): Promise<Blob> {
  return (await (await dir()).getFileHandle(wavName(index))).getFile();
}

/** Índices de las frases que ya están grabadas. */
export async function listRecorded(): Promise<Set<number>> {
  const recorded = new Set<number>();
  // `keys()` recorre los nombres de los ficheros de la carpeta.
  for await (const name of ((await dir()) as IterableDirectory).keys()) {
    const match = /^(\d{4})\.wav$/.exec(name);
    if (match) recorded.add(Number(match[1]) - 1);
  }
  return recorded;
}

export async function clearRecordings(): Promise<void> {
  await (await navigator.storage.getDirectory()).removeEntry(DIR_NAME, { recursive: true });
}

/**
 * El dataset en el formato que pide Piper (y el cuaderno de Colab):
 *   metadata.csv  →  0001.wav|Texto de la frase.
 *   wavs/0001.wav ...
 */
export async function exportDataset(sentences: string[], recorded: Set<number>): Promise<Blob> {
  const indices = [...recorded].sort((a, b) => a - b);
  const metadata = indices.map((i) => `${wavName(i)}|${sentences[i]}`).join("\n") + "\n";
  const wavs = await Promise.all(
    indices.map(async (i) => ({
      name: `wavs/${wavName(i)}`,
      data: new Uint8Array(await (await readRecording(i)).arrayBuffer()),
    })),
  );
  return createZip([{ name: "metadata.csv", data: new TextEncoder().encode(metadata) }, ...wavs]);
}
