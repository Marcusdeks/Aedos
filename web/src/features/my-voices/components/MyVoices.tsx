"use client";

import { useState, type FormEvent } from "react";
import { engine } from "@/features/reader/engine/web-engine";
import { useCustomVoices } from "@/features/reader/hooks/useCustomVoices";
import { NAME_MAX_LENGTH, type CustomVoiceId } from "@/features/reader/lib/custom-voices";
import type { Voice } from "@/features/reader/lib/voices";
import { importVoice, removeVoice } from "../lib/my-voices";

const SAMPLE_TEXT = "Hola. Así suena mi voz en Aedos, leyendo cualquier libro en voz alta.";

const FIELD_CLASS = "rounded-xl border border-white/10 bg-stone-900 px-3 py-2";
const BUTTON_CLASS =
  "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-40";

/** "Mis voces": subir una voz creada con las guías, escucharla y borrarla. */
export function MyVoices() {
  const voices = useCustomVoices();
  return (
    <div className="flex flex-col gap-6">
      <AddVoiceForm />
      <section aria-labelledby="mis-voces-lista" className="flex flex-col gap-3">
        <h2 id="mis-voces-lista" className="text-xl font-semibold">
          Tus voces en este navegador
        </h2>
        {voices.length === 0 ? (
          <p className="text-stone-400">Aún no has subido ninguna.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {voices.map((voice) => (
              <VoiceRow key={voice.id} voice={voice} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Estado del envío del formulario (unión discriminada, como en ImportPanel). */
type FormState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string } | { status: "done" };

function AddVoiceForm() {
  const [state, setState] = useState<FormState>({ status: "idle" });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // un <form> recarga la página al enviarse: aquí lo hacemos nosotros
    const form = e.currentTarget;
    const data = new FormData(form);
    setState({ status: "saving" });
    try {
      await importVoice({
        name: String(data.get("name")),
        gender: data.get("gender") === "male" ? "male" : "female",
        files: data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0),
      });
      form.reset();
      setState({ status: "done" });
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : String(err) });
    }
  };

  const saving = state.status === "saving";
  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6"
    >
      <h2 className="text-xl font-semibold">Subir una voz</h2>

      <div className="flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-stone-400">Nombre</span>
          <input name="name" required maxLength={NAME_MAX_LENGTH} placeholder="Mi voz" className={FIELD_CLASS} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-stone-400">Voz de</span>
          <select name="gender" className={FIELD_CLASS}>
            <option value="female">Mujer</option>
            <option value="male">Hombre</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-stone-400">Ficheros (.onnx y .onnx.json)</span>
          {/* `multiple`: los dos ficheros se eligen a la vez (Ctrl+clic). */}
          <input name="files" type="file" multiple required accept=".onnx,.json" className="text-sm" />
        </label>
      </div>

      {/* El permiso de la persona cuya voz es: obligatorio para poder enviar el formulario. */}
      <label className="flex items-start gap-2 text-sm text-stone-300">
        <input name="consent" type="checkbox" required className="accent-brand-2 mt-1" />
        <span>Esta voz es mía, o la persona a quien pertenece me ha dado permiso para usarla.</span>
      </label>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="from-brand-2 to-brand-3 rounded-full bg-linear-to-r px-5 py-2 font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {saving ? "Guardando…" : "Subir voz"}
        </button>
        <p aria-live="polite" className={`text-sm ${state.status === "error" ? "text-red-300" : "text-stone-400"}`}>
          {state.status === "error" && state.message}
          {state.status === "done" && "Voz guardada. Ya puedes elegirla en el lector, en «Fuente: Mis voces»."}
        </p>
      </div>
      <p className="text-xs text-stone-500">
        La voz se guarda solo en este navegador: no se envía a ningún servidor. Si borras los datos del sitio, tendrás
        que volver a subirla.
      </p>
    </form>
  );
}

function VoiceRow({ voice }: { voice: Voice }) {
  const [busy, setBusy] = useState<"listening" | "deleting" | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Las voces de esta lista salen de useCustomVoices: todas son de Piper y propias.
  if (voice.engine !== "piper") return null;
  const id = voice.id as CustomVoiceId;

  const listen = async () => {
    setBusy("listening");
    setError(null);
    try {
      const url = URL.createObjectURL(await engine.synthesize(SAMPLE_TEXT, voice));
      const audio = new Audio(url);
      // Liberar la memoria del audio al acabar.
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!window.confirm(`¿Borrar la voz «${voice.name}» de este navegador?`)) return;
    setBusy("deleting");
    await removeVoice(id);
  };

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <span className="font-medium">{voice.name}</span>
      <span className="text-sm text-stone-400">{voice.gender === "female" ? "Mujer" : "Hombre"}</span>
      <span className="ml-auto flex gap-2">
        <button type="button" onClick={() => void listen()} disabled={busy !== null} className={BUTTON_CLASS}>
          {busy === "listening" ? "Generando…" : "Escuchar"}
        </button>
        <button type="button" onClick={() => void remove()} disabled={busy !== null} className={BUTTON_CLASS}>
          Borrar
        </button>
      </span>
      {error && (
        <p role="alert" className="w-full text-sm text-red-300">
          {error}
        </p>
      )}
    </li>
  );
}
