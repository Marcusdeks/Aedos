"use client";

import { useEffect, useRef, useState } from "react";
import { toPiperWav } from "../lib/recording";
import { clearRecordings, exportDataset, listRecorded, readRecording, saveRecording } from "../lib/studio-storage";

/** Frases de Mozilla Common Voice (dominio público), en /public. */
const SENTENCES_URL = "/voces/frases-estudio.txt";
/** Por debajo de esto, Piper apenas aprende la voz. Lo recomendable son las 300. [a confirmar] */
const MIN_RECORDINGS = 100;
/** Menos de medio segundo de voz: no se ha oído nada (micrófono silenciado, muy lejos...). */
const MIN_SECONDS = 0.5;

const BUTTON_CLASS =
  "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-40";

type Phase = "idle" | "recording" | "processing";

/**
 * Estudio de grabación: enseña las frases una a una, graba cada una con el
 * micrófono y al final entrega el .zip que pide el cuaderno de Colab.
 */
export function RecordingStudio() {
  const [sentences, setSentences] = useState<string[]>([]);
  const [recorded, setRecorded] = useState<Set<number>>(new Set());
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder>(null);

  // Al abrir: cargar las frases y lo ya grabado, y empezar por la primera que falte.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [text, done] = await Promise.all([fetch(SENTENCES_URL).then((r) => r.text()), listRecorded()]);
        if (cancelled) return;
        const list = text.split("\n").filter(Boolean);
        setSentences(list);
        setRecorded(done);
        setIndex(
          Math.max(
            0,
            list.findIndex((_, i) => !done.has(i)),
          ),
        );
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      }
    })();
    return () => {
      cancelled = true;
      recorderRef.current?.stop(); // al salir de la página, soltar el micrófono
    };
  }, []);

  const startRecording = async () => {
    setError(null);
    try {
      // Sin cancelación de eco ni control automático de volumen: deforman la voz
      // y Piper aprendería esa deformación. La reducción de ruido sí ayuda.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: true },
      });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop()); // apaga el piloto del micrófono
        recorderRef.current = null;
        void finishRecording(new Blob(chunks, { type: recorder.mimeType }));
      };
      recorder.start();
      recorderRef.current = recorder;
      setPhase("recording");
    } catch {
      setError("No se puede usar el micrófono. Revisa el permiso del navegador (el icono junto a la dirección).");
    }
  };

  /** Convierte la grabación, la guarda y pasa a la siguiente frase. */
  const finishRecording = async (blob: Blob) => {
    setPhase("processing");
    try {
      const { wav, seconds } = await toPiperWav(blob);
      if (seconds < MIN_SECONDS) throw new Error("No se ha oído nada. Acércate al micrófono y vuelve a grabar.");
      await saveRecording(index, wav);
      setRecorded((prev) => new Set(prev).add(index));
      setIndex((i) => Math.min(i + 1, sentences.length - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPhase("idle");
    }
  };

  const listen = async () => {
    const url = URL.createObjectURL(await readRecording(index));
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    await audio.play();
  };

  const download = async () => {
    const zip = await exportDataset(sentences, recorded);
    // Descargar un Blob: un enlace temporal con `download` y un clic simulado.
    const link = document.createElement("a");
    link.href = URL.createObjectURL(zip);
    link.download = "aedos-grabaciones.zip";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const clearAll = async () => {
    if (!window.confirm("¿Borrar TODAS tus grabaciones de este navegador?")) return;
    await clearRecordings();
    setRecorded(new Set());
    setIndex(0);
  };

  if (sentences.length === 0) return <p className="text-stone-400">{error ?? "Cargando frases…"}</p>;

  const isRecording = phase === "recording";
  const busy = phase !== "idle";
  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-stone-400">
        <span>
          Frase {index + 1} de {sentences.length} {recorded.has(index) && "· ya grabada"}
        </span>
        <span className="tabular-nums">{recorded.size} grabadas</span>
      </div>

      <p className="min-h-24 font-serif text-2xl leading-relaxed text-balance">{sentences[index]}</p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => (isRecording ? recorderRef.current?.stop() : void startRecording())}
          disabled={phase === "processing"}
          className={`rounded-full px-6 py-3 font-semibold text-white transition disabled:opacity-50 ${
            isRecording ? "animate-pulse bg-red-600" : "from-brand-2 to-brand-3 bg-linear-to-r hover:brightness-110"
          }`}
        >
          {isRecording ? "■ Parar" : recorded.has(index) ? "● Volver a grabar" : "● Grabar"}
        </button>
        <button
          type="button"
          onClick={() => void listen()}
          disabled={busy || !recorded.has(index)}
          className={BUTTON_CLASS}
        >
          Escuchar
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => i - 1)}
          disabled={busy || index === 0}
          className={BUTTON_CLASS}
        >
          ← Anterior
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => i + 1)}
          disabled={busy || index === sentences.length - 1}
          className={BUTTON_CLASS}
        >
          Siguiente →
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => void download()}
          disabled={busy || recorded.size < MIN_RECORDINGS}
          className={BUTTON_CLASS}
        >
          Descargar .zip para Colab
        </button>
        <button
          type="button"
          onClick={() => void clearAll()}
          disabled={busy || recorded.size === 0}
          className={BUTTON_CLASS}
        >
          Borrar todas
        </button>
        {recorded.size < MIN_RECORDINGS && (
          <span className="text-xs text-stone-500">
            Graba al menos {MIN_RECORDINGS} frases para poder descargar (mejor las {sentences.length}).
          </span>
        )}
      </div>
    </div>
  );
}
