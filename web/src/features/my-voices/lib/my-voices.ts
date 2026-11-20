import { deleteVoiceFiles, saveVoiceFiles } from "@/features/reader/engine/custom-voice-files";
import {
  addCustomVoiceEntry,
  NAME_MAX_LENGTH,
  newCustomVoiceId,
  parsePiperConfig,
  removeCustomVoiceEntry,
  type CustomVoiceId,
} from "@/features/reader/lib/custom-voices";
import type { Voice } from "@/features/reader/lib/voices";

/** Una voz "medium" de Piper pesa ~60 MB y una "high" ~110 MB. Más de esto no es una voz de Piper. */
const MAX_MODEL_BYTES = 200 * 1_048_576;
const MAX_CONFIG_BYTES = 1_048_576;

export interface NewVoice {
  name: string;
  gender: Voice["gender"];
  /** Los ficheros que eligió el usuario: deben ser el .onnx y su .onnx.json. */
  files: File[];
}

/**
 * Separa el modelo y la configuración de los ficheros elegidos. Piper los
 * entrega como `voz.onnx` y `voz.onnx.json`; da igual el orden en que lleguen.
 */
export function pickVoiceFiles(files: File[]): { model: File; config: File } {
  const model = files.find((f) => /\.onnx$/i.test(f.name));
  const config = files.find((f) => /\.json$/i.test(f.name));
  if (files.length !== 2 || !model || !config)
    throw new Error("Elige los DOS ficheros de la voz: el modelo (.onnx) y su configuración (.onnx.json).");
  if (model.size > MAX_MODEL_BYTES) throw new Error("El modelo pesa demasiado para ser una voz de Piper.");
  if (config.size > MAX_CONFIG_BYTES) throw new Error("La configuración pesa demasiado para ser de Piper.");
  return { model, config };
}

/**
 * Comprobación rápida de que el .onnx es un modelo ONNX: el formato es
 * "protobuf" y su primer byte es siempre 0x08 (el campo `ir_version`).
 * No garantiza que sea una voz válida (eso se ve al probarla), pero descarta
 * enseguida haber elegido otro fichero por error.
 */
async function looksLikeOnnx(model: File): Promise<boolean> {
  const [first] = new Uint8Array(await model.slice(0, 1).arrayBuffer());
  return first === 0x08;
}

/** Valida y guarda una voz en el navegador. Devuelve su id. */
export async function importVoice({ name, gender, files }: NewVoice): Promise<CustomVoiceId> {
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > NAME_MAX_LENGTH)
    throw new Error(`Ponle a la voz un nombre de 1 a ${NAME_MAX_LENGTH} caracteres.`);

  const { model, config } = pickVoiceFiles(files);
  if (!(await looksLikeOnnx(model))) throw new Error(`«${model.name}» no es un modelo ONNX.`);
  let json: unknown;
  try {
    json = JSON.parse(await config.text());
  } catch {
    throw new Error(`«${config.name}» no es un JSON válido.`);
  }
  const piperConfig = parsePiperConfig(json);

  const id = newCustomVoiceId();
  try {
    await saveVoiceFiles(id, model, piperConfig);
  } catch (err) {
    await deleteVoiceFiles(id); // no dejar restos de una copia a medias (p. ej. disco lleno)
    throw err;
  }
  addCustomVoiceEntry({ id, name: cleanName, gender });
  // Pedir al navegador que NO borre estos datos aunque le falte espacio. Si se
  // niega, la voz se guarda igual; solo que podría borrarla en un apuro.
  void navigator.storage.persist?.().catch(() => {});
  return id;
}

/** Borra una voz: primero de la lista (desaparece del selector) y luego sus ficheros. */
export async function removeVoice(id: CustomVoiceId): Promise<void> {
  removeCustomVoiceEntry(id);
  await deleteVoiceFiles(id);
}
