/**
 * Datos del proyecto de Supabase (las cuentas de usuario). Están en
 * `web/.env.local`, que nunca se sube a git (ver `.env.example`).
 *
 * Las dos son PÚBLICAS a propósito (`NEXT_PUBLIC_`): el navegador las
 * necesita para hablar con Supabase. La clave "publishable" no da acceso a
 * nada por sí sola; lo que protege los datos es la sesión de cada usuario.
 *
 * Se escriben literalmente (`process.env.NEXT_PUBLIC_...`): Next sustituye
 * ese texto exacto por el valor al compilar; con un nombre variable, no.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Sin estos datos nadie puede iniciar sesión (y, por seguridad, nadie entra). */
export const isSupabaseConfigured = SUPABASE_URL !== "" && SUPABASE_KEY !== "";

/** La página de iniciar sesión: el proxy manda aquí a quien no la tiene. */
export const SIGN_IN_PATH = "/entrar";
