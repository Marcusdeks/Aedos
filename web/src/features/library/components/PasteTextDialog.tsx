import { useRef, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { FIELD, GHOST_BUTTON, OPTION_CARD, PRIMARY_BUTTON } from "@/components/ui";

interface Props {
  disabled: boolean;
  onSubmit: (text: string) => void;
}

/**
 * Botón + ventana para pegar un texto.
 *
 * El <textarea> no está controlado (sin useState): solo necesitamos su valor
 * al enviar, y lo leemos con FormData. Menos renders y menos código.
 */
export function PasteTextDialog({ disabled, onSubmit }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("text") ?? "");
    dialogRef.current?.close();
    e.currentTarget.reset();
    onSubmit(text);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => dialogRef.current?.showModal()}
        className={`hover:border-brand-1/40 ${OPTION_CARD}`}
      >
        <span className="font-semibold">Pegar un texto</span>
        <span className="text-sm text-stone-400">Un artículo, un correo, apuntes… se guarda en tu biblioteca.</span>
      </button>

      <Modal ref={dialogRef} title="Pegar un texto" width="max-w-2xl" onSubmit={handleSubmit}>
        <textarea
          name="text"
          required
          autoFocus
          aria-label="Texto"
          placeholder="Pega aquí el texto que quieres escuchar…"
          className={`min-h-64 resize-y p-4 font-serif text-lg leading-relaxed ${FIELD}`}
        />
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current?.close()} className={GHOST_BUTTON}>
            Cancelar
          </button>
          <button type="submit" className={PRIMARY_BUTTON}>
            Escuchar
          </button>
        </div>
      </Modal>
    </>
  );
}
