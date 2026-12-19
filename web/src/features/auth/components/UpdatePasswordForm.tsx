"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FIELD, PRIMARY_BUTTON } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { authErrorMessage } from "../lib/messages";
import { AUTH_CARD, MIN_PASSWORD_LENGTH, StatusMessage, type Status } from "./shared";

/**
 * Elegir una contraseña nueva. Se llega aquí desde el enlace de "recuperar la
 * contraseña" (que ya deja la sesión iniciada) o estando dentro.
 */
export function UpdatePasswordForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== form.get("repeat")) return setStatus({ kind: "error", text: "Las dos contraseñas no coinciden." });
    setStatus({ kind: "busy" });
    const { error } = await createClient().auth.updateUser({ password });
    setStatus(
      error ? { kind: "error", text: authErrorMessage(error) } : { kind: "info", text: "Contraseña cambiada." },
    );
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className={`flex flex-col gap-4 ${AUTH_CARD}`}>
      <h1 className="text-2xl font-semibold tracking-tight">Elige una contraseña nueva</h1>
      {[
        { name: "password", label: "Contraseña nueva" },
        { name: "repeat", label: "Repítela" },
      ].map(({ name, label }) => (
        <label key={name} className="flex flex-col gap-1 text-sm">
          {label}
          <input
            name={name}
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
            className={FIELD}
          />
        </label>
      ))}
      <button type="submit" disabled={status.kind === "busy"} className={PRIMARY_BUTTON}>
        {status.kind === "busy" ? "Un momento…" : "Guardar contraseña"}
      </button>
      <StatusMessage status={status} />
      {status.kind === "info" && (
        <Link href="/" className="text-sm text-stone-300 underline">
          Ir a mi biblioteca
        </Link>
      )}
    </form>
  );
}
