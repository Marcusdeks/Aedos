import type { ClipVoiceModel, SynthesizeOptions, TtsEngine } from "../lib/engine";
import { AzureTtsEngine } from "./azure-engine";
import { WasmTtsEngine } from "./wasm-engine";

/**
 * Motor de la versión web: decide QUIÉN genera cada frase según la voz.
 *   - Voces locales (Supertonic, Piper) → modelos en Web Workers.
 *   - Voces de Azure → la nube de Microsoft, con la clave del usuario.
 * (Las de Edge no pasan por aquí: no producen audio que podamos guardar; las
 * reproduce el propio navegador, ver edge-speech.ts.)
 *
 * Es el patrón FACHADA: el reproductor ve un único `TtsEngine` y no sabe que
 * por detrás hay dos implementaciones muy distintas.
 */
export class WebTtsEngine implements TtsEngine {
  readonly #local = new WasmTtsEngine();
  readonly #azure = new AzureTtsEngine();

  synthesize(text: string, voice: ClipVoiceModel, options?: SynthesizeOptions): Promise<Blob> {
    return voice.engine === "azure"
      ? this.#azure.synthesize(text, voice, options?.signal)
      : this.#local.synthesize(text, voice, options);
  }
}

/**
 * UN motor para toda la pestaña, compartido por el lector y "Mis voces":
 * sobrevive al cambiar de libro o de página, así el modelo de voz no se
 * prepara otra vez. (Crearlo es barato: los Workers no se crean hasta la
 * primera frase.)
 */
export const engine = new WebTtsEngine();
