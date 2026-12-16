import type { FormEvent, ReactNode } from "react";
import type { Chapter } from "@/features/library/lib/db";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { FIELD, ICON_BUTTON } from "@/components/ui";

interface Props {
  /** Página actual (base 0). En pantalla se muestra +1: las personas cuentan desde 1. */
  page: number;
  pageCount: number;
  chapters: Chapter[];
  onChange: (page: number) => void;
}

/** Navegación por el libro: anterior/siguiente, ir a una página concreta y saltar a un capítulo. */
export function PageNav({ page, pageCount, chapters, onChange }: Props) {
  // Capítulo actual = el último que empieza en esta página o antes.
  const chapterIndex = chapters.findLastIndex((c) => c.page <= page);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const typed = Number(new FormData(e.currentTarget).get("page"));
    if (Number.isInteger(typed)) onChange(typed - 1);
  };

  return (
    <nav
      aria-label="Páginas del libro"
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 backdrop-blur"
    >
      <NavButton label="Página anterior" disabled={page === 0} onClick={() => onChange(page - 1)}>
        <ChevronLeftIcon />
      </NavButton>

      {/*
        `key={page}`: el input NO está controlado (usa defaultValue). Al cambiar
        de página, la key nueva hace que React lo recree con el valor correcto.
        Así el usuario puede escribir libremente sin que cada tecla mueva la página.
      */}
      <form key={page} onSubmit={handleSubmit} className="flex items-center gap-2 text-sm text-stone-300">
        <label className="flex items-center gap-2">
          Página
          <input
            name="page"
            type="number"
            inputMode="numeric"
            min={1}
            max={pageCount}
            defaultValue={page + 1}
            // Al salir del campo también se aplica (además de con Enter).
            onBlur={(e) => e.currentTarget.form?.requestSubmit()}
            className={`w-16 px-2 py-1.5 text-center tabular-nums ${FIELD}`}
          />
        </label>
        <span className="tabular-nums">de {pageCount}</span>
      </form>

      <NavButton label="Página siguiente" disabled={page === pageCount - 1} onClick={() => onChange(page + 1)}>
        <ChevronRightIcon />
      </NavButton>

      {chapters.length > 0 && (
        <select
          value={chapterIndex}
          onChange={(e) => onChange(chapters[Number(e.target.value)].page)}
          aria-label="Capítulo"
          className={`w-full min-w-0 text-sm sm:ml-auto sm:w-64 ${FIELD}`}
        >
          {/* Antes del primer capítulo (portada, prólogo...) no hay ninguno seleccionado. */}
          {chapterIndex === -1 && <option value={-1}>Capítulos…</option>}
          {chapters.map((chapter, i) => (
            <option key={i} value={i}>
              {chapter.title}
            </option>
          ))}
        </select>
      )}
    </nav>
  );
}

interface NavButtonProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** Botón de página anterior/siguiente: solo un icono, con su nombre para lectores de pantalla. */
function NavButton({ label, disabled, onClick, children }: NavButtonProps) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={`size-9 ${ICON_BUTTON}`}>
      {children}
    </button>
  );
}
