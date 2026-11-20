import { encodeWav } from "@/features/reader/engine/wav";

/** La frecuencia de las voces "medium" de Piper: las grabaciones se guardan ya así. */
export const PIPER_SAMPLE_RATE = 22050;

/**
 * Quita el silencio del principio y del final (el clic del ratón, el
 * "respiro" antes de hablar), dejando un margen corto para no cortar sílabas.
 * Piper aprende mejor con grabaciones que empiezan y acaban en la voz.
 */
export function trimSilence(samples: Float32Array, sampleRate: number, threshold = 0.02): Float32Array {
  const margin = Math.round(sampleRate * 0.1); // 100 ms
  const first = samples.findIndex((s) => Math.abs(s) > threshold);
  if (first === -1) return new Float32Array(0); // todo silencio
  const last = samples.findLastIndex((s) => Math.abs(s) > threshold);
  return samples.slice(Math.max(0, first - margin), Math.min(samples.length, last + margin + 1));
}

/**
 * Convierte lo que graba el navegador (WebM/Opus, MP4... según cuál) en el WAV
 * que pide Piper: mono, 22 050 Hz, 16 bits, sin silencios en los extremos.
 *
 * `decodeAudioData` de un OfflineAudioContext a 22 050 Hz hace dos cosas a la
 * vez: descomprime el audio y lo REMUESTREA a la frecuencia del contexto.
 */
export async function toPiperWav(recording: Blob): Promise<{ wav: Blob; seconds: number }> {
  const context = new OfflineAudioContext(1, 1, PIPER_SAMPLE_RATE);
  const decoded = await context.decodeAudioData(await recording.arrayBuffer());
  // Mezcla a mono: la media de los canales (casi siempre ya es uno).
  const mono = new Float32Array(decoded.length);
  for (let c = 0; c < decoded.numberOfChannels; c++) {
    decoded.getChannelData(c).forEach((s, i) => (mono[i] += s / decoded.numberOfChannels));
  }
  const trimmed = trimSilence(mono, PIPER_SAMPLE_RATE);
  return { wav: encodeWav(trimmed, PIPER_SAMPLE_RATE), seconds: trimmed.length / PIPER_SAMPLE_RATE };
}
