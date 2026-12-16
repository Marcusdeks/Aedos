/**
 * Carga algo caro UNA sola vez (un modelo de voz, una base de datos...) y
 * reutiliza la misma promesa en las siguientes llamadas, aunque lleguen
 * mientras aún está cargando: nunca se carga dos veces a la vez.
 *
 * Si la carga FALLA (sin conexión, por ejemplo), se olvida: la siguiente
 * llamada lo vuelve a intentar en vez de devolver el mismo error para siempre.
 */
export function retryable<T>(load: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null;
  return () => {
    if (!promise) {
      const attempt = load();
      promise = attempt;
      attempt.catch(() => {
        if (promise === attempt) promise = null;
      });
    }
    return promise;
  };
}

/** Igual que `retryable`, pero con una carga por cada clave (p. ej. un estilo de voz por nombre). */
export function retryableByKey<K, T>(load: (key: K) => Promise<T>): (key: K) => Promise<T> {
  const loaders = new Map<K, () => Promise<T>>();
  return (key) => {
    let loader = loaders.get(key);
    if (!loader) {
      loader = retryable(() => load(key));
      loaders.set(key, loader);
    }
    return loader();
  };
}
