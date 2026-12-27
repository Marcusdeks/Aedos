"use client";

import { useSyncExternalStore } from "react";
import { BookIcon } from "./icons";

const STORAGE_KEY = "aedos-theme";
const root = () => document.documentElement;

// El tema vive en el atributo `data-theme` de <html> (lo pone también theme.js
// al cargar). Este botón se suscribe a ese atributo con un MutationObserver, así
// que no necesita estado propio ni efectos: lee siempre la fuente de verdad.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const isRustic = () => root().dataset.theme === "rustic";
// En el servidor no hay documento: se pinta el tema clásico y el cliente corrige.
const isRusticOnServer = () => false;

/** Botón de la cabecera que alterna entre el estilo clásico y el rústico (biblioteca antigua). */
export function ThemeToggle({ className }: { className: string }) {
  const rustic = useSyncExternalStore(subscribe, isRustic, isRusticOnServer);

  const toggle = () => {
    if (rustic) delete root().dataset.theme;
    else root().dataset.theme = "rustic";
    try {
      if (rustic) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, "rustic");
    } catch {
      // Sin almacenamiento el cambio vale solo para esta visita.
    }
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={rustic} title="Cambiar a estilo rústico" className={className}>
      <BookIcon className="size-4" />
      <span className="hidden sm:inline">Rústico</span>
    </button>
  );
}
