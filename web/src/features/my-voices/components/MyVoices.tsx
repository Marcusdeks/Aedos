"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { UploadIcon } from "@/components/icons";
import { engine } from "@/features/reader/engine/web-engine";
import { useCustomVoices } from "@/features/reader/hooks/useCustomVoices";
import { NAME_MAX_LENGTH, type CustomVoiceId } from "@/features/reader/lib/custom-voices";
import { GENDER_LABEL, type Voice } from "@/features/reader/lib/voices";
import { errorMessage } from "@/lib/errors";
import { downloadBlob, playBlob } from "../lib/media";
import { importVoice, removeVoice } from "../lib/my-voices";
import { createVoicePack, isVoicePack, PACK_EXTENSION, readVoicePack } from "../lib/voice-pack";
import { WARM_BUTTON, WARM_CARD, WARM_FIELD, WARM_MUTED, WARM_PRIMARY } from "./warm";

const SAMPLE_TEXT = "Hola. Así suena mi voz en Aedos, leyendo cualquier libro en voz alta.";

/** "Mis voces": subir una voz, escucharla, descargarla para compartirla y borrarla. */
export function MyVoices() {
  const voices = useCustomVoices();
  return (
    <div className="flex flex-col gap-6">
      <AddVoiceForm />
      <section aria-labelledby="mis-voces-lista" className="flex flex-col gap-3">
        <h2 id="mis-voces-lista" className="font-serif text-2xl text-amber-50">
          Las voces que guardas
        </h2>
        {voices.length === 0 ? (
          <p className={WARM_MUTED}>Aún no has guardado ninguna.</p>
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
  // Nombre y género CONTROLADOS: al elegir un fichero de voz se rellenan solos con lo que trae.
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Voice["gender"]>("female");
  /** Nombre de lo elegido, para verlo junto al botón (el selector nativo va escondido). */
  const [chosen, setChosen] = useState<string | null>(null);

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    setChosen(files.length > 0 ? files.map((f) => f.name).join(" + ") : null);
    const [file, ...rest] = files;
    if (!file || rest.length > 0 || !isVoicePack(file)) return;
    try {
      const pack = await readVoicePack(file);
      setName(pack.name);
      setGender(pack.gender);
    } catch (err) {
      setState({ status: "error", message: errorMessage(err) });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // un <form> recarga la página al enviarse: aquí lo hacemos nosotros
    const form = e.currentTarget;
    const files = new FormData(form).getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    setState({ status: "saving" });
    try {
      await importVoice({ name, gender, files });
      form.reset();
      setName("");
      setChosen(null);
      setState({ status: "done" });
    } catch (err) {
      setState({ status: "error", message: errorMessage(err) });
    }
  };

  const saving = state.status === "saving";
  return (
    <form onSubmit={(e) => void handleSubmit(e)} className={`flex flex-col gap-4 p-6 ${WARM_CARD}`}>
      <h2 className="font-serif text-2xl text-amber-50">Guardar una voz</h2>
      <p className={`text-sm ${WARM_MUTED}`}>
        Elige el fichero de la voz ({PACK_EXTENSION}), el que creaste o el que te ha enviado alguien.
      </p>

      <div className="flex flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-sm">
          <span className={WARM_MUTED}>Fichero de la voz</span>
          {/*
            El selector nativo apenas se ve: va escondido con `sr-only` (sigue
            funcionando con el teclado y en la validación del formulario) y su
            <label> hace de botón, bien visible. `focus-within`: el anillo de foco
            aparece en el botón cuando el teclado llega al selector escondido.
          */}
          <label
            className={`flex cursor-pointer items-center justify-center gap-2 focus-within:ring-2 focus-within:ring-amber-300 ${WARM_BUTTON}`}
          >
            <UploadIcon className="size-4" />
            {chosen ? "Cambiar el fichero" : "Elegir el fichero…"}
            {/* `multiple`: también se aceptan los dos ficheros sueltos de una voz compatible descargada. */}
            <input
              name="files"
              type="file"
              multiple
              required
              accept={`${PACK_EXTENSION},.onnx,.json`}
              onChange={(e) => void handleFiles(e)}
              className="sr-only"
            />
          </label>
          <span className="max-w-60 truncate text-xs text-amber-100/60">{chosen ?? "Ningún fichero elegido"}</span>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          <span className={WARM_MUTED}>¿De quién es?</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={NAME_MAX_LENGTH}
            placeholder="La abuela Carmen"
            className={WARM_FIELD}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className={WARM_MUTED}>Voz de</span>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value === "male" ? "male" : "female")}
            className={WARM_FIELD}
          >
            {Object.entries(GENDER_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* El permiso de la persona cuya voz es: obligatorio para poder enviar el formulario. */}
      <label className="flex items-start gap-2 text-sm text-amber-50/90">
        <input name="consent" type="checkbox" required className="mt-1 accent-amber-400" />
        <span>Esta voz es mía, o la persona a quien pertenece me ha dado permiso para usarla.</span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className={WARM_PRIMARY}>
          {saving ? "Guardando…" : "Guardar voz"}
        </button>
        <p aria-live="polite" className={`text-sm ${state.status === "error" ? "text-red-300" : WARM_MUTED}`}>
          {state.status === "error" && state.message}
          {state.status === "done" && "Voz guardada. Ya puedes elegirla en el lector, en «Fuente: Mis voces»."}
        </p>
      </div>
      <p className="text-xs text-amber-100/40">
        La voz se guarda solo en este navegador: no se envía a ningún servidor. Para tenerla en otro dispositivo,
        descárgala y guárdala allí también.
      </p>
    </form>
  );
}

function VoiceRow({ voice }: { voice: Voice }) {
  const [busy, setBusy] = useState<"listening" | "downloading" | "deleting" | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Las voces de esta lista salen de useCustomVoices: todas son propias.
  if (voice.engine !== "piper") return null;
  const id = voice.id as CustomVoiceId;

  /** Ejecuta una acción mostrando su estado y su posible error. */
  const run = async (action: NonNullable<typeof busy>, task: () => Promise<void>) => {
    setBusy(action);
    setError(null);
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const listen = () => run("listening", async () => playBlob(await engine.synthesize(SAMPLE_TEXT, voice)));

  const download = () =>
    run("downloading", async () => downloadBlob(await createVoicePack(voice), `${voice.name}${PACK_EXTENSION}`));

  const remove = () => {
    if (!window.confirm(`¿Borrar la voz «${voice.name}» de este navegador?`)) return;
    void run("deleting", () => removeVoice(id));
  };

  return (
    <li className={`flex flex-wrap items-center gap-3 px-5 py-4 ${WARM_CARD}`}>
      <span className="font-serif text-lg text-amber-50">{voice.name}</span>
      <span className={`text-sm ${WARM_MUTED}`}>{GENDER_LABEL[voice.gender]}</span>
      <span className="ml-auto flex flex-wrap gap-2">
        <button type="button" onClick={() => void listen()} disabled={busy !== null} className={WARM_BUTTON}>
          {busy === "listening" ? "Generando…" : "Escuchar"}
        </button>
        <button type="button" onClick={() => void download()} disabled={busy !== null} className={WARM_BUTTON}>
          {busy === "downloading" ? "Preparando…" : "Descargar"}
        </button>
        <button type="button" onClick={remove} disabled={busy !== null} className={WARM_BUTTON}>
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
