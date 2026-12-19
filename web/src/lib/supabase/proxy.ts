import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, SIGN_IN_PATH, SUPABASE_KEY, SUPABASE_URL } from "./config";

/** Lo único que se ve sin sesión: entrar y las rutas que completan el inicio de sesión. */
const PUBLIC_PATHS = [SIGN_IN_PATH, "/auth"];

const isPublic = (pathname: string) => PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * Se ejecuta en el servidor ANTES de cada petición (ver src/proxy.ts):
 *   1. Renueva la sesión si está a punto de caducar (y guarda las cookies nuevas).
 *   2. Sin sesión, manda a /entrar, recordando adónde iba (`?next=`).
 *   3. Con sesión, /entrar no tiene sentido: manda al inicio.
 *
 * SEGURIDAD: la sesión se comprueba con `getClaims()`, que VERIFICA la firma
 * del token. `getSession()` solo lee la cookie, que cualquiera puede falsificar:
 * nunca sirve para decidir quién entra.
 *
 * Si Supabase no está configurado (falta `.env.local`), no entra nadie: es más
 * seguro fallar CERRADO que dejar la web abierta por un olvido.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  if (!isSupabaseConfigured) return isPublic(pathname) ? NextResponse.next() : redirect(request, SIGN_IN_PATH);

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        // La sesión renovada va en la petición (para lo que se ejecute después)
        // y en la respuesta (para el navegador).
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // Cabeceras que impiden que un CDN guarde esta respuesta: si no, la
        // sesión de un usuario podría acabar en manos de otro.
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  // Nada de código entre crear el cliente y getClaims(): lo pide Supabase,
  // porque cualquier cosa ahí puede desincronizar la sesión y cerrarla sin motivo.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  if (!signedIn && !isPublic(pathname)) return redirect(request, SIGN_IN_PATH, response, `${pathname}${search}`);
  if (signedIn && pathname === SIGN_IN_PATH) return redirect(request, "/", response);
  return response;
}

/**
 * Redirige conservando las cookies que se acaban de renovar (si se perdieran,
 * el navegador se quedaría con una sesión caducada y tendría que volver a entrar).
 */
function redirect(request: NextRequest, pathname: string, from?: NextResponse, next?: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  const response = NextResponse.redirect(url);
  from?.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  from?.headers.forEach((value, key) => {
    if (key.toLowerCase() === "cache-control") response.headers.set(key, value);
  });
  return response;
}
