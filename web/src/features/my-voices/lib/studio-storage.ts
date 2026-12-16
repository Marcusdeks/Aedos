import { listOpfsFiles, readOpfsFile, removeOpfsDir, writeOpfsFile } from "@/lib/opfs";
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

/** "0007.wav" para la frase de índice 6 (las frases se numeran desde 1). */
export const wavName = (index: number) => `${String(index + 1).padStart(4, "0")}.wav`;

export const saveRecording = (index: number, wav: Blob): Promise<void> => writeOpfsFile(DIR_NAME, wavName(index), wav);

export const readRecording = (index: number): Promise<Blob> => readOpfsFile(DIR_NAME, wavName(index));

/** Índices de las frases que ya están grabadas. */
export async function listRecorded(): Promise<Set<number>> {
  const recorded = new Set<number>();
  for (const name of await listOpfsFiles(DIR_NAME)) {
    const match = /^(\d{4})\.wav$/.exec(name);
    if (match) recorded.add(Number(match[1]) - 1);
  }
  return recorded;
}

export const clearRecordings = (): Promise<void> => removeOpfsDir(DIR_NAME);

/**
 * El dataset en el formato que pide Piper (y el creador de voces):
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
