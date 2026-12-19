import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/**
 * Cliente de Supabase para el SERVIDOR (las rutas /auth/callback y /auth/confirm).
 * Lee y escribe la sesión en las cookies de la petición. Hay que crear uno por
 * petición: nunca se comparte entre usuarios.
 */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Desde un Server Component no se pueden escribir cookies. No pasa
          // nada: el proxy renueva la sesión en cada petición.
        }
      },
    },
  });
}
