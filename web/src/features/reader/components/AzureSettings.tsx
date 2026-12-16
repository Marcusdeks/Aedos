import { useRef, useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { FIELD, GHOST_BUTTON, PRIMARY_BUTTON } from "@/components/ui";
import {
  clearAzureCredentials,
  isAzureRemembered,
  loadAzureCredentials,
  parseAzureCredentials,
  saveAzureCredentials,
} from "../lib/azure-credentials";

/** Los campos de texto de la clave y la región comparten estos atributos. */
const CREDENTIAL_INPUT = { autoComplete: "off", spellCheck: false, required: true, className: `font-mono ${FIELD}` };

/** Botón "Configurar Azure" + ventana para poner la clave propia de Azure. */
export function AzureSettings() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState({ key: "", region: "", remember: false });
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const open = () => {
    // Se rellena al abrir (no al montar): lo guardado pudo cambiar en otra pestaña.
    const saved = loadAzureCredentials();
    setForm({ key: saved?.key ?? "", region: saved?.region ?? "westeurope", remember: isAzureRemembered() });
    setMessage(null);
    dialogRef.current?.showModal();
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseAzureCredentials(form.key, form.region);
    if (typeof parsed === "string") return setMessage({ text: parsed, isError: true });
    saveAzureCredentials(parsed, form.remember);
    dialogRef.current?.close();
  };

  const forget = () => {
    clearAzureCredentials();
    setForm((f) => ({ ...f, key: "" }));
    setMessage({ text: "Clave borrada de este navegador.", isError: false });
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="rounded-xl border border-white/10 px-3 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
      >
        Configurar Azure
      </button>

      <Modal ref={dialogRef} title="Tu cuenta de Azure" width="max-w-lg" onSubmit={save}>
        <p className="text-sm text-stone-400">
          La clave se queda en este navegador y solo se envía a Microsoft, nunca a Aedos. Usa una clave del plan
          gratuito (F0): si alguien la consiguiera, no podría cobrarte nada.
        </p>

        <label className="flex flex-col gap-1 text-sm">
          Clave
          {/* type="password": no se ve por encima del hombro ni en capturas de pantalla. */}
          <input
            type="password"
            value={form.key}
            onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))}
            {...CREDENTIAL_INPUT}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Región
          <input
            value={form.region}
            onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
            placeholder="westeurope"
            {...CREDENTIAL_INPUT}
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={(e) => setForm((f) => ({ ...f, remember: e.target.checked }))}
            className="accent-brand-2"
          />
          Recordar en este navegador (si no, se borra al cerrar la pestaña)
        </label>

        {message && (
          <p role="status" className={`text-sm ${message.isError ? "text-red-300" : "text-stone-400"}`}>
            {message.text}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={forget}
            className="mr-auto rounded-full px-5 py-2.5 text-red-300 transition hover:bg-red-500/10"
          >
            Borrar clave
          </button>
          <button type="button" onClick={() => dialogRef.current?.close()} className={GHOST_BUTTON}>
            Cancelar
          </button>
          <button type="submit" className={PRIMARY_BUTTON}>
            Guardar
          </button>
        </div>
      </Modal>
    </>
  );
}
