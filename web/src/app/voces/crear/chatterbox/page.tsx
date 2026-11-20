import type { Metadata } from "next";
import { ColabSteps, ConsentStep, GuidePage, Step, Ui } from "@/features/my-voices/components/Guide";

export const metadata: Metadata = {
  title: "Crear tu voz con Chatterbox · Aedos",
  description: "Con solo 10-30 segundos de audio, crea gratis con Google Colab una voz que suena como tú.",
};

export default function ChatterboxGuidePage() {
  return (
    <GuidePage
      title="Crear tu voz con Chatterbox"
      intro={
        <>
          <p>
            Solo necesitas 10-30 segundos de tu voz. Chatterbox, una IA que imita voces, lee con ella cientos de frases,
            y con esas frases Google Colab entrena una voz de Piper ligera y rápida.
          </p>
          <p className="mt-3 text-base">
            Es más cómodo que grabar 300 frases, pero algo menos fiel: Piper aprende de una imitación, no de tu voz
            real.
          </p>
        </>
      }
    >
      <ConsentStep />

      <Step title="Graba 10-30 segundos">
        <ul>
          <li>
            Con la grabadora del móvil o la <Ui>Grabadora de voz</Ui> de Windows. Vale cualquier formato (mp3, m4a,
            wav…).
          </li>
          <li>Habla seguido y con naturalidad, en castellano, como si leyeras un libro en voz alta.</li>
          <li>Una habitación silenciosa: sin música, eco ni otras voces. Chatterbox copia también el ruido.</li>
        </ul>
      </Step>

      <ColabSteps
        method="chatterbox"
        dataStep={
          <Step title="Paso 3B del cuaderno: Chatterbox lee las frases con tu voz">
            <p>
              Sáltate el paso 3A (es del otro método). Pulsa ▶ en el paso <Ui>3B</Ui>, luego <Ui>Elegir archivos</Ui> y
              elige tu grabación.
            </p>
            <p>
              Chatterbox lee 600 frases imitando tu voz. Usa el modelo oficial para el castellano de España
              (ResembleAI/Chatterbox-Multilingual-es-es). Tarda un buen rato [tiempo exacto a confirmar]. Si Colab se
              desconecta, repite los pasos 1, 2 y 3B: sigue donde iba.
            </p>
            <p className="text-sm text-stone-400">
              Sus audios llevan una marca de agua inaudible (Perth) que permite saber que son sintéticos.
            </p>
          </Step>
        }
      />
    </GuidePage>
  );
}
