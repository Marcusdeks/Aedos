"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, SIGN_IN_PATH } from "@/lib/supabase/config";

/**
 * Quién ha entrado y el botón de salir, en la cabecera.
 *
 * El correo se muestra con lo que el navegador ya sabe de la sesión
 * (`onAuthStateChange` avisa al empezar y en cada cambio). Aquí basta: solo es
 * para mostrarlo. Quién puede entrar lo decide el servidor (proxy), no esto.
 */
export function AccountMenu({ className }: { className: string }) {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const { data } = createClient().auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!email) return null;

  const signOut = async () => {
    await createClient().auth.signOut();
    // Recarga completa: el servidor deja de ver la sesión y manda a /entrar.
    location.assign(SIGN_IN_PATH);
  };

  return (
    <button type="button" onClick={() => void signOut()} title={email} className={className}>
      <span className="hidden max-w-40 truncate md:inline">{email}</span>
      Salir
    </button>
  );
}
