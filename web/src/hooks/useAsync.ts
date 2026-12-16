import { useEffect, useEffectEvent, useState } from "react";

export type AsyncState<T> = { status: "loading" } | { status: "ready"; value: T } | { status: "error"; error: unknown };

/**
 * Ejecuta una carga asíncrona (leer un libro de la base de datos...) al
 * montar, y otra vez cada vez que cambia `key`, y devuelve su estado.
 *
 * Resuelve dos trampas típicas de cargar datos en un efecto:
 *   - RACE CONDITION: si `key` cambia (o el componente se desmonta) antes de
 *     que llegue la respuesta, esa respuesta antigua se ignora.
 *   - ESTADO DERIVADO: el resultado se guarda junto a la `key` que lo pidió;
 *     si no coincide con la actual, se devuelve "cargando". Así no hace falta
 *     poner el estado a "cargando" a mano dentro del efecto.
 *
 * `useEffectEvent`: el efecto usa siempre la `load` más reciente sin que sea
 * una dependencia (cambiaría en cada render y repetiría la carga sin fin).
 */
export function useAsync<T>(key: unknown, load: () => Promise<T>): AsyncState<T> {
  const [result, setResult] = useState<{ key: unknown; state: AsyncState<T> } | null>(null);
  const run = useEffectEvent(load);

  useEffect(() => {
    let cancelled = false;
    run().then(
      (value) => {
        if (!cancelled) setResult({ key, state: { status: "ready", value } });
      },
      (error: unknown) => {
        if (!cancelled) setResult({ key, state: { status: "error", error } });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [key]);

  return result && Object.is(result.key, key) ? result.state : { status: "loading" };
}
