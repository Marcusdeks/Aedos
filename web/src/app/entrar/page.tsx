import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/features/auth/components/SignInForm";

export const metadata: Metadata = { title: "Entrar · Aedos" };

/**
 * Iniciar sesión o crear una cuenta: lo único que se ve sin sesión (ver proxy.ts).
 *
 * <Suspense>: el formulario lee `?next=` de la URL, que solo se conoce al
 * recibir la petición. Así el resto de la página se sirve ya hecho (estático).
 */
export default function SignInPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-6 pb-24 sm:pt-12">
      <p className="text-center text-stone-400">
        Escucha tus libros con una voz natural. Tus libros y tus voces se quedan en tu dispositivo.
      </p>
      <Suspense>
        <SignInForm />
      </Suspense>
    </main>
  );
}
