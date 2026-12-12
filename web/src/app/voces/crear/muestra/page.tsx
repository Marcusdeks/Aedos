import type { Metadata } from "next";
import { ConsentStep, CreatorSteps, GuidePage, Step, Ui } from "@/features/my-voices/components/Guide";

export const metadata: Metadata = {
  title: "Crear una voz con una grabación corta · Aedos",
  description: "Con solo 10-30 segundos de audio, crea gratis una voz que suena como esa persona tan especial.",
};

export default function ShortSampleGuidePage() {
  return (
    <GuidePage
      title="Con una grabación corta"
      intro={
        <>
          <p>
            ¿Tienes un audio de WhatsApp, un vídeo o una nota de voz? Bastan 10-30 segundos. Una inteligencia artificial
            aprende a imitar esa voz leyendo cientos de frases, y con ellas se crea una voz que leerá tus libros.
          </p>
          <p className="mt-3 text-base">
            Es más cómodo que grabar 300 frases, aunque algo menos fiel: la voz aprende de una imitación.
          </p>
        </>
      }
    >
      <ConsentStep />

      <Step title="Consigue 10-30 segundos de su voz">
        <ul>
          <li>
            Una grabación nueva (con la grabadora del móvil o la <Ui>Grabadora de voz</Ui> de Windows) o una que ya
            tengas. Vale cualquier formato: mp3, m4a, wav, un audio de WhatsApp…
          </li>
          <li>Que hable seguido y con naturalidad, en castellano. Cuanto más parecido a leer en voz alta, mejor.</li>
          <li>Sin música, eco ni otras voces de fondo: también se copiarían.</li>
        </ul>
      </Step>

      <CreatorSteps
        method="muestra"
        dataStep={
          <Step title="Paso 3B: la voz aprende a leer">
            <p>
              Sáltate el paso 3A (es del otro método). Pulsa ▶ en el paso <Ui>3B</Ui>, luego <Ui>Elegir archivos</Ui> y
              elige la grabación.
            </p>
            <p>
              Se leen 600 frases imitando esa voz. Tarda un buen rato [tiempo exacto a confirmar]. Si se desconecta,
              repite los pasos 1, 2 y 3B: sigue donde iba.
            </p>
            <p className="text-sm text-amber-100/60">
              Las frases llevan una marca de agua inaudible que permite saber que son sintéticas.
            </p>
          </Step>
        }
      />
    </GuidePage>
  );
}
