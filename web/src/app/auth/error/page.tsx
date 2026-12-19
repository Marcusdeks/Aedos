import type { Metadata } from "next";
import Link from "next/link";
import { SIGN_IN_PATH } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "No se pudo iniciar sesión · Aedos" };

/** Destino de un enlace caducado, usado ya o manipulado. No da más detalles a propósito. */
export default function AuthErrorPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-4 px-4 pt-16 text-center">
      <h1 className="text-2xl font-semibold">No se pudo iniciar sesión</h1>
      <p className="text-stone-400">
        El enlace ha caducado o ya se usó. Los enlaces del correo solo valen una vez y durante poco tiempo.
      </p>
      <Link href={SIGN_IN_PATH} className="rounded-full bg-white/10 px-5 py-2.5 transition hover:bg-white/15">
        Volver a intentarlo
      </Link>
    </main>
  );
}
