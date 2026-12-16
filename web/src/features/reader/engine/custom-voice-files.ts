import { readOpfsFile, removeOpfsFile, writeOpfsFile } from "@/lib/opfs";
import type { CustomVoiceId, PiperConfig } from "../lib/custom-voices";

/**
 * Ficheros de "Mis voces" en OPFS (ver src/lib/opfs). Por cada voz:
 *   - `<id>.onnx`: el modelo, tal como lo subió el usuario.
 *   - `<id>.json`: la configuración YA VALIDADA (ver parsePiperConfig).
 *
 * Lo usan dos lados: la página /voces (guarda y borra) y el Worker de Piper
 * (lee). OPFS funciona igual en el hilo principal y en un Worker.
 */

const DIR_NAME = "aedos-mis-voces";
const files = (id: CustomVoiceId) => ({ model: `${id}.onnx`, config: `${id}.json` });

export async function saveVoiceFiles(id: CustomVoiceId, onnx: Blob, config: PiperConfig): Promise<void> {
  const { model, config: configName } = files(id);
  // Primero la configuración y luego el modelo: si falla a mitad, `deleteVoiceFiles` limpia los restos.
  await writeOpfsFile(DIR_NAME, configName, JSON.stringify(config));
  await writeOpfsFile(DIR_NAME, model, onnx);
}

export async function readVoiceFiles(id: CustomVoiceId): Promise<{ onnx: Uint8Array; config: PiperConfig }> {
  const { model, config } = files(id);
  try {
    const [onnx, json] = await Promise.all([readOpfsFile(DIR_NAME, model), readOpfsFile(DIR_NAME, config)]);
    return { onnx: new Uint8Array(await onnx.arrayBuffer()), config: JSON.parse(await json.text()) as PiperConfig };
  } catch {
    // Se borró o el navegador vació el almacenamiento.
    throw new Error("No se encuentra esta voz en el navegador. Vuelve a subirla en «Mis voces».");
  }
}

export async function deleteVoiceFiles(id: CustomVoiceId): Promise<void> {
  await Promise.all(Object.values(files(id)).map((name) => removeOpfsFile(DIR_NAME, name)));
}
