import type { Metadata } from "next";
import Link from "next/link";
import { MyVoices } from "@/features/my-voices/components/MyVoices";

export const metadata: Metadata = {
  title: "Mis voces · Aedos",
  description: "Crea una voz que suene como tú y úsala en Aedos. Gratis y sin salir de tu navegador.",
};

const GUIDES = [
  {
    href: "/voces/crear/grabando",
    title: "Grabando tu voz",
    text: "Lees 300 frases cortas (unos 30 minutos) aquí mismo. Es el método más fiel a tu voz.",
  },
  {
    href: "/voces/crear/chatterbox",
    title: "Con Chatterbox",
    text: "Basta con 10-30 segundos de audio: una IA lee cientos de frases imitándote. Más cómodo, algo menos fiel.",
  },
];

export default function VoicesPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 pt-6 pb-24">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mis voces</h1>
        <p className="text-lg text-pretty text-stone-400">
          Crea una voz que suene como tú (o como alguien que te dé permiso) y escucha tus libros con ella. Se crea
          gratis con Google Colab y se queda solo en tu navegador.
        </p>
      </header>

      <section aria-labelledby="crear" className="flex flex-col gap-3">
        <h2 id="crear" className="text-xl font-semibold">
          Crear una voz: elige el método
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {GUIDES.map(({ href, title, text }) => (
            <Link
              key={href}
              href={href}
              className="hover:border-brand-2/40 flex flex-col gap-1 rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:bg-white/[0.06]"
            >
              <span className="font-semibold">{title} →</span>
              <span className="text-sm text-stone-400">{text}</span>
            </Link>
          ))}
        </div>
      </section>

      <MyVoices />
    </main>
  );
}
