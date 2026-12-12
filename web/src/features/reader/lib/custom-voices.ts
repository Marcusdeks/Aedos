import type { Voice } from "./voices";

/**
 * "Mis voces": voces de Piper que cada usuario crea (ver /voces) y sube.
 *
 * Se quedan SOLO en su navegador:
 *   - El modelo (.onnx, ~60 MB) y su configuración, en OPFS (ver custom-voice-files.ts).
 *   - La lista (id, nombre, género), aquí, en localStorage: es pequeña y se lee
 *     de forma SÍNCRONA, que es lo que necesitan el selector de voz y las
 *     preferencias para pintarse sin esperas.
 */

/**
 * TEMPLATE LITERAL TYPE: cualquier texto que empiece por "mia-". Así el tipo
 * distingue una voz propia de una del catálogo sin consultar nada.
 */
export type CustomVoiceId = `mia-${string}`;

export interface CustomVoiceEntry {
  id: CustomVoiceId;
  name: string;
  gender: Voice["gender"];
}

const STORAGE_KEY = "aedos:mis-voces";
/** Evento propio para avisar a la pestaña actual (el evento "storage" solo llega a las DEMÁS pestañas). */
const CHANGE_EVENT = "aedos:mis-voces";

export const NAME_MAX_LENGTH = 40;
/**
 * El id se usa como NOMBRE DE FICHERO en OPFS: solo letras, números y guiones.
 * Así un id manipulado (con "/" o "..") nunca apunta a otro fichero.
 */
const ID_PATTERN = /^mia-[a-z0-9-]{1,64}$/;

export const newCustomVoiceId = (): CustomVoiceId => `mia-${crypto.randomUUID()}`;

const isEntry = (value: unknown): value is CustomVoiceEntry => {
  const v = value as Partial<CustomVoiceEntry> | null;
  return (
    typeof v?.id === "string" &&
    ID_PATTERN.test(v.id) &&
    typeof v.name === "string" &&
    v.name.length > 0 &&
    v.name.length <= NAME_MAX_LENGTH &&
    (v.gender === "female" || v.gender === "male")
  );
};

/** Lo guardado puede estar corrupto o manipulado: solo pasan las entradas válidas. */
export function parseEntries(raw: string | null): CustomVoiceEntry[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? data.filter(isEntry) : [];
  } catch {
    return [];
  }
}

/** Una entrada de la lista convertida en voz de Piper, igual que las del catálogo. */
export const toVoice = ({ id, name, gender }: CustomVoiceEntry): Voice => ({
  id,
  engine: "piper",
  model: id,
  speaker: 0,
  custom: true,
  name,
  gender,
});

// ── Lectura con caché ─────────────────────────────────────────────────────────
// React (useSyncExternalStore) exige que leer dos veces sin cambios devuelva el
// MISMO objeto; si no, cree que algo cambió y vuelve a pintar sin fin. Por eso
// se guarda el texto leído y solo se vuelve a convertir cuando cambia.

let cache: { raw: string | null; voices: Voice[] } = { raw: null, voices: [] };

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // en el servidor no existe localStorage; o está bloqueado
  }
}

export function listCustomVoices(): Voice[] {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, voices: parseEntries(raw).map(toVoice) };
  return cache.voices;
}

/** Para useSyncExternalStore: avisa cuando la lista cambia (aquí o en otra pestaña). */
export function subscribeCustomVoices(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function writeEntries(entries: CustomVoiceEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addCustomVoiceEntry(entry: CustomVoiceEntry): void {
  writeEntries([...parseEntries(readRaw()), entry]);
}

export function removeCustomVoiceEntry(id: CustomVoiceId): void {
  writeEntries(parseEntries(readRaw()).filter((e) => e.id !== id));
}

// ── Validación de la configuración de Piper (.onnx.json) ─────────────────────

/** Los campos de la configuración de Piper que Aedos usa. */
export interface PiperConfig {
  audio: { sample_rate: number };
  inference: { noise_scale: number; length_scale: number; noise_w: number };
  /** El idioma. Se conserva para que una voz descargada (ver voice-pack.ts) pase la validación al volver a subirla. */
  espeak: { voice: "es" };
}

const isNumberIn = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && value >= min && value <= max;

/**
 * Comprueba el .onnx.json que sube el usuario y devuelve SOLO lo que usamos.
 * Lanza un error con un mensaje para el usuario si algo no cuadra.
 *
 * El fichero viene de fuera: no se guarda tal cual, se guarda la copia limpia.
 */
export function parsePiperConfig(json: unknown): PiperConfig {
  const config = json as {
    audio?: { sample_rate?: unknown };
    inference?: { noise_scale?: unknown; length_scale?: unknown; noise_w?: unknown };
    espeak?: { voice?: unknown };
  } | null;

  // Aedos solo ofrece castellano de España. En espeak, "es" es el de España;
  // el latinoamericano es "es-419".
  if (config?.espeak?.voice !== "es") throw new Error("La voz no es de castellano de España.");
  const sampleRate = config.audio?.sample_rate;
  if (!Number.isInteger(sampleRate) || !isNumberIn(sampleRate, 8000, 48000))
    throw new Error("La configuración de la voz no es válida (frecuencia de audio).");

  // Si faltan los ajustes de lectura, los valores por defecto de Piper.
  const { noise_scale = 0.667, length_scale = 1, noise_w = 0.8 } = config.inference ?? {};
  if (!isNumberIn(noise_scale, 0, 2) || !isNumberIn(length_scale, 0.1, 5) || !isNumberIn(noise_w, 0, 2))
    throw new Error("La configuración de la voz no es válida (ajustes de lectura).");

  return {
    audio: { sample_rate: sampleRate },
    inference: { noise_scale, length_scale, noise_w },
    espeak: { voice: "es" },
  };
}
