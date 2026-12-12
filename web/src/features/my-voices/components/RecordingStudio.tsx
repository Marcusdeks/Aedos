"use client";

import { useEffect, useRef, useState } from "react";
import { downloadBlob } from "../lib/download";
import { toPiperWav } from "../lib/recording";
import { clearRecordings, exportDataset, listRecorded, readRecording, saveRecording } from "../lib/studio-storage";
import { WARM_BUTTON, WARM_CARD, WARM_MUTED, WARM_PRIMARY } from "./warm";

/** Frases de Mozilla Common Voice (dominio público), en /public. */
const SENTENCES_URL = "/voces/frases-estudio.txt";
/** Por debajo de esto, Piper apenas aprende la voz. Lo recomendable son las 300. [a confirmar] */
const MIN_RECORDINGS = 100;
/** Menos de medio segundo de voz: no se ha oído nada (micrófono silenciado, muy lejos...). */
const MIN_SECONDS = 0.5;

type Phase = "idle" | "recording" | "processing";

/**
 * Estudio de grabación: enseña las frases una a una, graba cada una con el
 * micrófono y al final entrega el .zip con las grabaciones para crear la voz.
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

  const download = async () => downloadBlob(await exportDataset(sentences, recorded), "aedos-grabaciones.zip");

  const clearAll = async () => {
    if (!window.confirm("¿Borrar TODAS tus grabaciones de este navegador?")) return;
    await clearRecordings();
    setRecorded(new Set());
    setIndex(0);
  };

  if (sentences.length === 0) return <p className={WARM_MUTED}>{error ?? "Cargando frases…"}</p>;

  const isRecording = phase === "recording";
  const busy = phase !== "idle";
  return (
    <div className={`flex flex-col gap-5 p-6 sm:p-8 ${WARM_CARD}`}>
      <div className={`flex flex-wrap items-baseline justify-between gap-2 text-sm ${WARM_MUTED}`}>
        <span>
          Frase {index + 1} de {sentences.length} {recorded.has(index) && "· ya grabada"}
        </span>
        <span className="tabular-nums">{recorded.size} grabadas</span>
      </div>

      {/* La frase, como en la página de un libro: letra serif, grande y en tono papel antiguo. */}
      <p className="min-h-24 font-serif text-2xl leading-relaxed text-balance text-amber-50 sm:text-3xl">
        «{sentences[index]}»
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => (isRecording ? recorderRef.current?.stop() : void startRecording())}
          disabled={phase === "processing"}
          className={
            isRecording
              ? "animate-pulse rounded-full bg-red-600 px-6 py-3 font-semibold text-white transition"
              : WARM_PRIMARY
          }
        >
          {isRecording ? "■ Parar" : recorded.has(index) ? "● Volver a grabar" : "● Grabar"}
        </button>
        <button
          type="button"
          onClick={() => void listen()}
          disabled={busy || !recorded.has(index)}
          className={WARM_BUTTON}
        >
          Escuchar
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => i - 1)}
          disabled={busy || index === 0}
          className={WARM_BUTTON}
        >
          ← Anterior
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => i + 1)}
          disabled={busy || index === sentences.length - 1}
          className={WARM_BUTTON}
        >
          Siguiente →
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-amber-200/10 pt-4">
        <button
          type="button"
          onClick={() => void download()}
          disabled={busy || recorded.size < MIN_RECORDINGS}
          className={WARM_BUTTON}
        >
          Descargar grabaciones
        </button>
        <button
          type="button"
          onClick={() => void clearAll()}
          disabled={busy || recorded.size === 0}
          className={WARM_BUTTON}
        >
          Borrar todas
        </button>
        {recorded.size < MIN_RECORDINGS && (
          <span className="text-xs text-amber-100/40">
            Graba al menos {MIN_RECORDINGS} frases para poder descargar (mejor las {sentences.length}).
          </span>
        )}
      </div>
    </div>
  );
}
