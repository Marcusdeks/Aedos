/**
 * Web Worker de síntesis con Piper (voces ligeras).
 *
 * La inferencia de la red neuronal (ONNX) es puro cálculo y tarda cientos de
 * milisegundos por frase. En el hilo principal congelaría la interfaz (botones
 * que no responden, scroll a tirones). En un Worker corre en otro hilo.
 *
 * Antes se usaba la librería @mintplex-labs/piper-tts-web, pero medida en un
 * portátil de 2 núcleos llegaba a tardar 40 s en una frase de 3 s. Hacía dos
 * cosas caras: volvía a crear el fonetizador (18 MB de diccionarios) en CADA
 * frase, y usaba tantos hilos como núcleos lógicos, que en una CPU con
 * HyperThreading es el doble de los reales. Este Worker hace lo mismo con las
 * piezas de base y sin esos dos problemas:
 *   1. TEXTO → FONEMAS: espeak-ng compilado a WebAssembly (piper_phonemize),
 *      creado UNA vez y reutilizado.
 *   2. FONEMAS → AUDIO: el modelo de la voz con ONNX Runtime.
 *   3. AUDIO → WAV: ver src/lib/wav.ts.
 */
import createPiperPhonemize from "@diffusionstudio/piper-wasm/build/piper_phonemize.js";
import * as ort from "onnxruntime-web/wasm";
import { retryable } from "@/lib/retryable";
import { encodeWav } from "@/lib/wav";
import type { CustomVoiceId, PiperConfig } from "../lib/custom-voices";
import type { DownloadProgress, PiperVoiceModel } from "../lib/engine";
import { readVoiceFiles } from "./custom-voice-files";
import { cachedFetch } from "./opfs-cache";
import { serveSynthesis } from "./protocol";

/** Voces oficiales de Piper: https://huggingface.co/rhasspy/piper-voices */
const VOICES_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main";
/** El fonetizador: un programa de ~0,6 MB y sus diccionarios, ~18 MB. */
const ESPEAK_URL = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize";

// ONNX Runtime descarga sus .wasm de una CDN: construimos la URL con la versión
// REALMENTE instalada, así el JavaScript y el WebAssembly nunca se desfasan.
ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.env.versions.web}/dist/`;
// Hilos = la MITAD de los núcleos lógicos (los reales en una CPU con
// HyperThreading). Medido en un i3 de 2 núcleos/4 lógicos, 5,6 s de audio:
// 1 hilo ~3,7 s; 2 hilos ~3,2 s; 4 hilos de 3,6 a 6,8 s (se estorban entre sí
// y con la propia página).
ort.env.wasm.numThreads = Math.max(1, Math.floor(navigator.hardwareConcurrency / 2));

// ── 1. Fonetizador ───────────────────────────────────────────────────────────

/** Lo que imprime piper_phonemize por cada texto (solo los campos que usamos). */
interface PhonemizeOutput {
  phoneme_ids: number[];
}

/**
 * El fonetizador es un PROGRAMA de línea de comandos compilado a WebAssembly
 * (Emscripten): se ejecuta con `callMain(argumentos)` y escribe el resultado
 * (un JSON) por su "salida estándar", que recogemos con `print`.
 * Con `noExitRuntime` el programa no se "cierra" al terminar y se puede volver
 * a ejecutar: crearlo cuesta ~300 ms y reutilizarlo ~70 ms por frase.
 * Sus ficheros se guardan en OPFS como el modelo: también funciona sin conexión.
 */
const getPhonemizer = retryable(async () => {
  const [wasm, data] = await Promise.all(
    [".wasm", ".data"].map((ext) => cachedFetch(ESPEAK_URL + ext).then((res) => res.arrayBuffer())),
  );
  // Cada llamada deja aquí su `resolve`: la salida estándar es una sola para todas.
  let onOutput: (line: string) => void = () => {};
  const espeak = await createPiperPhonemize({
    noExitRuntime: true,
    wasmBinary: wasm,
    getPreloadedPackage: () => data,
    print: (line: string) => onOutput(line),
    printErr: () => {}, // avisos de espeak sin importancia
  });
  // Seguro llamarlo varias veces seguidas: la cola procesa una frase cada vez.
  return (text: string) =>
    new Promise<number[]>((resolve) => {
      onOutput = (line) => resolve((JSON.parse(line) as PhonemizeOutput).phoneme_ids);
      espeak.callMain(["-l", "es", "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"]);
    });
});

// ── 2. Modelo de la voz ──────────────────────────────────────────────────────

interface LoadedModel {
  session: ort.InferenceSession;
  config: PiperConfig;
}

let loaded: { model: string; promise: Promise<LoadedModel> } | null = null;

/** "es_ES-davefx-medium" → ".../es/es_ES/davefx/medium/es_ES-davefx-medium.onnx" */
function modelUrl(model: string): string {
  const [locale, name, quality] = model.split("-");
  return `${VOICES_URL}/${locale.split("_")[0]}/${locale}/${name}/${quality}/${model}.onnx`;
}

/**
 * Carga el modelo pedido, solo si cambia el MODELO. Las dos voces de
 * "sharvard" (hombre y mujer) comparten modelo: cambiar entre ellas no recarga.
 * Se guarda UN modelo: el anterior se libera para no acumular memoria.
 */
function getModel(voice: PiperVoiceModel, onProgress: (p: DownloadProgress) => void): Promise<LoadedModel> {
  const { model } = voice;
  if (loaded?.model === model) return loaded.promise;
  const previous = loaded?.promise;
  const promise = (async () => {
    void previous?.then(
      ({ session }) => session.release(),
      () => {},
    );
    const { onnx, config } = voice.custom
      ? await readVoiceFiles(model as CustomVoiceId)
      : await download(model, onProgress);
    return { session: await ort.InferenceSession.create(onnx), config };
  })();
  loaded = { model, promise };
  promise.catch(() => {
    if (loaded?.promise === promise) loaded = null; // reintentar en la siguiente frase
  });
  return promise;
}

/** Una voz oficial: de internet la primera vez y del disco (OPFS) las siguientes. */
async function download(model: string, onProgress: (p: DownloadProgress) => void) {
  const url = modelUrl(model);
  const [onnx, config] = await Promise.all([
    cachedFetch(url).then((res) => readWithProgress(res, onProgress)),
    cachedFetch(`${url}.json`).then((res) => res.json() as Promise<PiperConfig>),
  ]);
  return { onnx, config };
}

/** Lee una respuesta entera avisando de cuántos bytes lleva: la barra de "Cargando voz…". */
async function readWithProgress(res: Response, onProgress: (p: DownloadProgress) => void): Promise<Uint8Array> {
  const total = Number(res.headers.get("content-length")) || 0;
  // Se reserva el bloque entero de una vez si se conoce el tamaño: así no hay
  // que guardar los trozos y luego copiarlos (el modelo ocuparía el doble).
  let bytes = new Uint8Array(total);
  let received = 0;
  // Con `getReader()` y no con `for await`: Safari aún no permite recorrer un stream así.
  const reader = res.body!.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    if (received + part.value.length > bytes.length) {
      // Sin Content-Length (o si mentía): crecer al doble, como un array dinámico.
      const bigger = new Uint8Array(Math.max(bytes.length * 2, received + part.value.length));
      bigger.set(bytes.subarray(0, received));
      bytes = bigger;
    }
    bytes.set(part.value, received);
    received += part.value.length;
    onProgress({ loaded: received, total });
  }
  return bytes.subarray(0, received);
}

// ── 3. Síntesis ──────────────────────────────────────────────────────────────

serveSynthesis<PiperVoiceModel>(async (text, voice, onProgress) => {
  const [{ session, config }, phonemize] = await Promise.all([getModel(voice, onProgress), getPhonemizer()]);
  const ids = await phonemize(text);

  const { noise_scale, length_scale, noise_w } = config.inference;
  const feeds: Record<string, ort.Tensor> = {
    input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor("int64", BigInt64Array.of(BigInt(ids.length)), [1]),
    scales: new ort.Tensor("float32", Float32Array.of(noise_scale, length_scale, noise_w), [3]),
  };
  // Los modelos con varios hablantes (sharvard) piden además cuál.
  if (session.inputNames.includes("sid"))
    feeds.sid = new ort.Tensor("int64", BigInt64Array.of(BigInt(voice.speaker)), [1]);

  const { output } = await session.run(feeds);
  return encodeWav(output.data as Float32Array, config.audio.sample_rate);
});
