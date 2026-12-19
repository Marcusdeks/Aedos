import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/server";

/** Los enlaces de correo que se aceptan: confirmar la cuenta y cambiar la contraseña. */
const TYPES: readonly EmailOtpType[] = ["email", "recovery"];

/**
 * Los enlaces que llegan por correo (confirmar la cuenta, recuperar la
 * contraseña) traen un `token_hash` de un solo uso. Aquí se comprueba con
 * Supabase (`verifyOtp`) y, si es bueno, el usuario queda con la sesión iniciada.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  if (tokenHash && type && TYPES.includes(type)) {
    const { error } = await (await createClient()).auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${safePath(searchParams.get("next"))}`);
  }
  return NextResponse.redirect(`${origin}/auth/error`);
}
