import { NextResponse, type NextRequest } from "next/server";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

/**
 * Vuelta de Google tras iniciar sesión (flujo OAuth con PKCE).
 *
 * Google devuelve un `code` de un solo uso. Aquí se canjea por la sesión
 * (`exchangeCodeForSession`), que queda en las cookies. El canje solo
 * funciona en el mismo navegador que empezó el inicio de sesión: PKCE guardó
 * allí un secreto, así que un `code` robado no le sirve a nadie más.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (code) {
    const { error } = await (await createClient()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safePath(searchParams.get("next"))}`);
  }
  return NextResponse.redirect(`${origin}/auth/error`);
}
