/**
 * Estilos compartidos de la interfaz (clases de Tailwind). Se usan como
 * constantes en vez de repetir las mismas clases en cada componente: así
 * todos los botones de un tipo son iguales y cambiarlos es cambiar UNA línea.
 *
 * Las zonas de voces tienen su propio tono cálido: ver my-voices/components/warm.ts.
 */

/** Botón principal, con el degradado de marca. */
export const PRIMARY_BUTTON =
  "from-brand-2 to-brand-3 shadow-brand-2/25 rounded-full bg-linear-to-r px-5 py-2.5 font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50";

/** Botón discreto, sin fondo (Cancelar...). */
export const GHOST_BUTTON = "rounded-full px-5 py-2.5 text-stone-300 transition hover:bg-white/10 hover:text-white";

/** Botón redondo con solo un icono (página anterior, detener...). El tamaño lo añade quien lo usa. */
export const ICON_BUTTON =
  "grid place-items-center rounded-full text-stone-300 transition hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent";

/** Tarjeta que es un botón: las opciones grandes de la biblioteca. */
export const OPTION_CARD =
  "flex flex-1 flex-col items-start justify-center gap-1 rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-left transition hover:bg-white/[0.06] disabled:opacity-50";

/** Campo de formulario (texto, número, desplegable) sobre fondo oscuro. */
export const FIELD = "focus:border-brand-2 rounded-xl border border-white/10 bg-stone-950 px-3 py-2 outline-none";

/** Aviso de error destacado. */
export const ERROR_BOX = "rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200";
