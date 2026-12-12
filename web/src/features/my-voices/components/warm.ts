/**
 * Estilo CÁLIDO de las zonas de voces: tonos ámbar, como la luz de una
 * lámpara de lectura. El resto de Aedos es más frío; aquí se graban y se
 * guardan voces de personas queridas, y el diseño debe transmitirlo.
 *
 * Son clases de Tailwind compartidas (constantes) en vez de repetirlas en
 * cada componente: cambiar el tono de todas las zonas es cambiar este fichero.
 */

/** Tarjeta: degradado ámbar muy suave y un halo de luz alrededor. */
export const WARM_CARD =
  "rounded-3xl border border-amber-200/15 bg-linear-to-b from-amber-500/[0.08] to-orange-900/[0.04] shadow-[0_0_80px_-30px_rgba(251,191,36,0.35)]";

/** Botón principal: como una vela encendida. */
export const WARM_PRIMARY =
  "rounded-full bg-linear-to-r from-amber-400 to-orange-500 px-5 py-2 font-semibold text-stone-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-50";

/** Botón secundario. */
export const WARM_BUTTON =
  "rounded-full border border-amber-200/15 bg-amber-100/5 px-4 py-2 text-sm text-amber-50 transition hover:bg-amber-100/10 disabled:opacity-40";

/** Campo de formulario. */
export const WARM_FIELD = "rounded-xl border border-amber-200/15 bg-stone-950/60 px-3 py-2 text-amber-50";

/** Texto secundario sobre fondo cálido. */
export const WARM_MUTED = "text-amber-100/60";
