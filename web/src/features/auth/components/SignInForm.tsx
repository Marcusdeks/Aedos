"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GoogleIcon } from "@/components/icons";
import { FIELD, PRIMARY_BUTTON } from "@/components/ui";
import { safePath } from "@/lib/safe-path";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { authErrorMessage } from "../lib/messages";
import { AUTH_CARD, MIN_PASSWORD_LENGTH, StatusMessage, type Status } from "./shared";

/** Lo que hace el formulario: entrar, crear una cuenta o pedir un enlace para cambiar la contraseña. */
type Mode = "signIn" | "signUp" | "reset";

const TEXT: Record<Mode, { title: string; submit: string }> = {
  signIn: { title: "Entra en Aedos", submit: "Entrar" },
  signUp: { title: "Crea tu cuenta", submit: "Crear cuenta" },
  reset: { title: "Recupera tu contraseña", submit: "Enviarme un enlace" },
};

/**
 * Iniciar sesión con Google o con correo y contraseña, crear una cuenta y
 * recuperar la contraseña. Todo habla directamente con Supabase desde el
 * navegador; la sesión queda en cookies, que el proxy comprueba en cada petición.
 */
export function SignInForm() {
  // Adónde volver al entrar (lo pone el proxy). Validado: nunca a otra web.
  const next = safePath(useSearchParams().get("next"));
  const [mode, setMode] = useState<Mode>("signIn");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  if (!isSupabaseConfigured) {
    return (
      <p role="alert" className={`${AUTH_CARD} text-sm text-red-200`}>
        Las cuentas aún no están configuradas: faltan los datos de Supabase en <code>web/.env.local</code> (ver{" "}
        <code>web/.env.example</code>).
      </p>
    );
  }

  const switchTo = (target: Mode) => {
    setMode(target);
    setStatus({ kind: "idle" });
  };

  const signInWithGoogle = async () => {
    setStatus({ kind: "busy" });
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      // Vuelve a /auth/callback, que canjea el código por la sesión (y luego a `next`).
      options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    // Si va bien, el navegador ya se está yendo a Google: no hay nada más que hacer.
    if (error) setStatus({ kind: "error", text: authErrorMessage(error) });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const auth = createClient().auth;
    setStatus({ kind: "busy" });

    if (mode === "reset") {
      const { error } = await auth.resetPasswordForEmail(email);
      // El mismo mensaje exista o no la cuenta: no se revela quién está registrado.
      return setStatus(
        error
          ? { kind: "error", text: authErrorMessage(error) }
          : {
              kind: "info",
              text: "Si hay una cuenta con ese correo, te llegará un enlace para elegir otra contraseña.",
            },
      );
    }

    const { data, error } =
      mode === "signIn" ? await auth.signInWithPassword({ email, password }) : await auth.signUp({ email, password });
    if (error) return setStatus({ kind: "error", text: authErrorMessage(error) });
    // Sin sesión tras crear la cuenta: hay que confirmar el correo primero.
    if (!data.session)
      return setStatus({
        kind: "info",
        text: `Te hemos enviado un correo a ${email}. Abre el enlace para activar tu cuenta.`,
      });
    // Recarga completa (no navegación interna): así el servidor ve ya la cookie de la sesión.
    location.assign(next);
  };

  const busy = status.kind === "busy";
  return (
    <div className={`flex flex-col gap-5 ${AUTH_CARD}`}>
      <h1 className="text-2xl font-semibold tracking-tight">{TEXT[mode].title}</h1>

      {mode !== "reset" && (
        <>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={busy}
            className="flex items-center justify-center gap-3 rounded-full bg-white px-5 py-2.5 font-medium text-stone-900 transition hover:bg-stone-200 disabled:opacity-50"
          >
            <GoogleIcon />
            Continuar con Google
          </button>
          <p className="flex items-center gap-3 text-xs text-stone-500 before:h-px before:flex-1 before:bg-white/10 after:h-px after:flex-1 after:bg-white/10">
            o con tu correo
          </p>
        </>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Correo
          <input name="email" type="email" required autoComplete="email" className={FIELD} />
        </label>
        {mode !== "reset" && (
          <label className="flex flex-col gap-1 text-sm">
            Contraseña
            <input
              name="password"
              type="password"
              required
              // Al crear la cuenta se pide un mínimo; al entrar no, para no dar pistas.
              minLength={mode === "signUp" ? MIN_PASSWORD_LENGTH : undefined}
              // Le dice al gestor de contraseñas si debe proponer una nueva o rellenar la guardada.
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              className={FIELD}
            />
          </label>
        )}
        <button type="submit" disabled={busy} className={PRIMARY_BUTTON}>
          {busy ? "Un momento…" : TEXT[mode].submit}
        </button>
      </form>

      <StatusMessage status={status} />

      <div className="flex flex-wrap justify-between gap-2 text-sm text-stone-400">
        {mode === "signIn" ? (
          <>
            <LinkButton onClick={() => switchTo("signUp")}>¿No tienes cuenta? Créala</LinkButton>
            <LinkButton onClick={() => switchTo("reset")}>¿Olvidaste la contraseña?</LinkButton>
          </>
        ) : (
          <LinkButton onClick={() => switchTo("signIn")}>← Ya tengo cuenta: entrar</LinkButton>
        )}
      </div>
    </div>
  );
}

/** Un botón con aspecto de enlace (cambia el modo del formulario; no navega a otra página). */
const LinkButton = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button type="button" onClick={onClick} className="underline-offset-4 transition hover:text-white hover:underline">
    {children}
  </button>
);
