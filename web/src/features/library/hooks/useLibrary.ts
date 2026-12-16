import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { deleteBook, listBooks, type Book } from "../lib/db";

/** Clave fija de `useAsync`: la biblioteca es una sola. */
const LIBRARY = "library";

/**
 * Lista de libros guardados y la acción de borrar.
 * `books === null` significa "cargando" (distinto de "biblioteca vacía", que es `[]`).
 */
export function useLibrary(): { books: Book[] | null; error: string | null; remove: (id: string) => Promise<void> } {
  const library = useAsync(LIBRARY, listBooks);
  // Los borrados se quitan de la lista en memoria, sin volver a leer toda la base de datos.
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());

  const remove = async (id: string) => {
    await deleteBook(id);
    setRemoved((prev) => new Set(prev).add(id));
  };

  if (library.status === "loading") return { books: null, error: null, remove };
  if (library.status === "error")
    return { books: [], error: "No se pudo abrir la biblioteca. ¿Estás en modo incógnito?", remove };
  return { books: library.value.filter((book) => !removed.has(book.id)), error: null, remove };
}
