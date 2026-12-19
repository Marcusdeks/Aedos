import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/**
 * Cliente de Supabase para el NAVEGADOR (formularios de entrar, crear cuenta, salir).
 *
 * El de `@supabase/ssr`, no el de `@supabase/supabase-js`: guarda la sesión en
 * COOKIES (que también ve el servidor, ver proxy.ts) en vez de en
 * localStorage, y usa el flujo PKCE, el seguro para iniciar sesión con Google.
 * La librería reutiliza la misma instancia en cada llamada.
 */
export const createClient = () => createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
