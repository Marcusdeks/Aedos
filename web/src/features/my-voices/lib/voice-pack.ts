import { readVoiceFiles } from "@/features/reader/engine/custom-voice-files";
import type { CustomVoiceId } from "@/features/reader/lib/custom-voices";
import type { Voice } from "@/features/reader/lib/voices";
import { createZip, readZip } from "./zip";

/**
 * El fichero de una voz de Aedos: UN fichero que se puede pasar a otra
 * persona (AirDrop, WhatsApp, un pendrive…) para que la suba en su navegador.
 *
 * Por dentro es un .zip sin comprimir con tres ficheros:
 *   - aedos-voz.json  →  nombre, género y versión del formato.
 *   - voz.onnx        →  el modelo.
 *   - voz.onnx.json   →  su configuración.
 * La extensión propia evita que alguien lo descomprima pensando que es otra cosa.
 */
export const PACK_EXTENSION = ".aedosvoz";

const META_FILE = "aedos-voz.json";
const MODEL_FILE = "voz.onnx";
const CONFIG_FILE = "voz.onnx.json";

interface PackMeta {
  formato: "aedos-voz";
  version: 1;
  nombre: string;
  genero: Voice["gender"];
}

export const isVoicePack = (file: File) => file.name.toLowerCase().endsWith(PACK_EXTENSION);

/** Crea el fichero de una voz guardada en este navegador, para descargarlo. */
export async function createVoicePack(voice: Voice): Promise<Blob> {
  const { onnx, config } = await readVoiceFiles(voice.id as CustomVoiceId);
  const meta: PackMeta = { formato: "aedos-voz", version: 1, nombre: voice.name, genero: voice.gender };
  const json = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
  return createZip([
    { name: META_FILE, data: json(meta) },
    { name: MODEL_FILE, data: onnx },
    // Todas las voces guardadas pasaron la comprobación de castellano de España
    // al subirse; las guardadas antes de conservar el idioma no lo tienen escrito.
    { name: CONFIG_FILE, data: json({ ...config, espeak: { voice: "es" } }) },
  ]);
}

/**
 * Abre un fichero de voz. Devuelve el modelo y la configuración SIN validar
 * (eso lo hace quien importa, igual que con los ficheros sueltos) y los datos
 * que trae, para rellenar el formulario.
 */
export async function readVoicePack(file: Blob): Promise<{
  name: string;
  gender: Voice["gender"];
  model: Blob;
  config: Blob;
}> {
  const files = await readZip(file).catch(() => new Map<string, Blob>());
  const [metaBlob, model, config] = [META_FILE, MODEL_FILE, CONFIG_FILE].map((name) => files.get(name));
  if (!metaBlob || !model || !config) throw new Error("Este fichero no es una voz de Aedos.");

  let meta: Partial<PackMeta>;
  try {
    meta = JSON.parse(await metaBlob.text());
  } catch {
    throw new Error("Este fichero de voz está dañado.");
  }
  if (meta.formato !== "aedos-voz") throw new Error("Este fichero no es una voz de Aedos.");
  return {
    // El nombre viene de fuera: se recorta aquí y se valida al importar.
    name: typeof meta.nombre === "string" ? meta.nombre.slice(0, 40) : "",
    gender: meta.genero === "male" ? "male" : "female",
    model,
    config,
  };
}
