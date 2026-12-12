import type { Metadata } from "next";
import Link from "next/link";
import { MyVoices } from "@/features/my-voices/components/MyVoices";
import { WARM_CARD, WARM_MUTED } from "@/features/my-voices/components/warm";

export const metadata: Metadata = {
  title: "Mis voces · Aedos",
  description: "Conserva para siempre la voz de ese familiar o amigo tan especial, para que lea tus libros favoritos.",
};

const GUIDES = [
  {
    href: "/voces/crear/grabando",
    title: "Grabando su voz",
    text: "Esa persona lee 300 frases cortas aquí mismo, en unos 30 minutos. Es la forma más fiel.",
  },
  {
    href: "/voces/crear/muestra",
    title: "Con una grabación corta",
    text: "Bastan 10-30 segundos: un audio de WhatsApp, un vídeo, una nota de voz… Más cómodo, algo menos fiel.",
  },
];

export default function VoicesPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 pt-6 pb-24">
      {/*
        La cabecera tira de nostalgia a propósito: aquí no se elige "un modelo de
        voz", se guarda la voz de alguien querido. Tonos ámbar (luz de lámpara)
        y letra serif (de libro), distintos del resto de la web.
      */}
      <header className="relative flex flex-col gap-4 pt-6 text-center">
        <div
          aria-hidden
          className="absolute inset-x-0 -top-10 -z-10 mx-auto h-64 max-w-xl rounded-full bg-amber-500/15 blur-3xl"
        />
        <p className="text-sm tracking-[0.3em] text-amber-300/80 uppercase">Mis voces</p>
        <h1 className="font-serif text-4xl leading-tight text-balance text-amber-50 sm:text-5xl">
          Conserva para siempre la voz de ese familiar o amigo tan especial
        </h1>
        <p className="mx-auto max-w-xl font-serif text-xl text-pretty text-amber-100/70 italic">
          …para que siga leyéndote tus libros favoritos.
        </p>
        <p className={`mx-auto max-w-xl text-pretty ${WARM_MUTED}`}>
          La voz de tu abuela contando aquel cuento, la de tu padre con sus novelas de siempre. Créala gratis, guárdala
          en tu dispositivo y compártela con la familia.
        </p>
      </header>

      <section aria-labelledby="crear" className="flex flex-col gap-3">
        <h2 id="crear" className="font-serif text-2xl text-amber-50">
          Crear una voz
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {GUIDES.map(({ href, title, text }) => (
            <Link
              key={href}
              href={href}
              className={`flex flex-col gap-1 p-6 transition hover:-translate-y-0.5 hover:border-amber-200/30 ${WARM_CARD}`}
            >
              <span className="font-serif text-xl text-amber-50">{title} →</span>
              <span className={`text-sm ${WARM_MUTED}`}>{text}</span>
            </Link>
          ))}
        </div>
      </section>

      <MyVoices />
    </main>
  );
}
