import { useId, type FormEvent, type ReactNode, type RefObject } from "react";

interface Props {
  /** Para abrirla y cerrarla: `ref.current?.showModal()` / `ref.current?.close()`. */
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  /** Ancho máximo, como clase de Tailwind (p. ej. "max-w-2xl"). */
  width: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

/**
 * Ventana modal con un formulario dentro.
 *
 * Usa el elemento nativo <dialog> con `showModal()` en vez de un modal hecho a
 * mano: el navegador ya bloquea el resto de la página, cierra con Escape,
 * pinta el fondo (::backdrop) y devuelve el foco al botón que la abrió.
 * Accesible "gratis", sin librerías.
 *
 * `useId` da un id único para enlazar el título (`aria-labelledby`): un lector
 * de pantalla anuncia la ventana por su nombre.
 */
export function Modal({ ref, title, width, onSubmit, children }: Props) {
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // `m-auto`: el reset de Tailwind quita el margen con el que el navegador centra el <dialog>.
      className={`m-auto w-[calc(100%-2rem)] ${width} rounded-3xl border border-white/10 bg-stone-900/95 p-0 text-stone-200 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm`}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-6">
        <h2 id={titleId} className="text-lg font-semibold text-white">
          {title}
        </h2>
        {children}
      </form>
    </dialog>
  );
}
