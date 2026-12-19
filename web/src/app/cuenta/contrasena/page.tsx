import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/features/auth/components/UpdatePasswordForm";

export const metadata: Metadata = { title: "Cambiar la contraseña · Aedos" };

/** Elegir una contraseña nueva (hace falta tener la sesión iniciada: lo exige el proxy). */
export default function UpdatePasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-24 sm:pt-12">
      <UpdatePasswordForm />
    </main>
  );
}
