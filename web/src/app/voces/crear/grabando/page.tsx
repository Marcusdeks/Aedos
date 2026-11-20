import type { Metadata } from "next";
import { ColabSteps, ConsentStep, GuidePage, Step, Ui } from "@/features/my-voices/components/Guide";
import { RecordingStudio } from "@/features/my-voices/components/RecordingStudio";

export const metadata: Metadata = {
  title: "Crear tu voz grabando · Aedos",
  description: "Graba 300 frases y crea gratis con Google Colab una voz que suena como tú.",
};

export default function RecordGuidePage() {
  return (
    <GuidePage
      title="Crear tu voz grabando"
      intro={
        <p>
          Grabas 300 frases cortas aquí mismo (unos 30 minutos) y Google Colab entrena con ellas una voz de Piper. Como
          aprende de tu voz de verdad, es el método más fiel.
        </p>
      }
    >
      <ConsentStep />

      <Step title="Prepara el sitio">
        <ul>
          <li>Una habitación silenciosa: sin música, tele, ventilador ni otras voces.</li>
          <li>Mejor unos auriculares con micrófono que el del portátil. Siempre a la misma distancia de la boca.</li>
          <li>
            Lee con naturalidad y siempre con el mismo tono: la voz copiará <em>cómo</em> lees. Si lees como un robot,
            sonará a robot.
          </li>
        </ul>
      </Step>

      <Step title="Graba las frases">
        <p>
          Pulsa <Ui>Grabar</Ui>, lee la frase y pulsa <Ui>Parar</Ui>: se guarda y pasa a la siguiente. Si te equivocas,
          vuelve atrás y pulsa <Ui>Volver a grabar</Ui>. El navegador te pedirá permiso para usar el micrófono.
        </p>
        <p className="text-sm text-stone-400">
          Las grabaciones se guardan en este navegador: puedes parar y seguir otro día.
        </p>
        <RecordingStudio />
      </Step>

      <Step title="Descarga el .zip">
        <p>
          Cuando acabes, pulsa <Ui>Descargar .zip para Colab</Ui>. Se descarga <code>aedos-grabaciones.zip</code> con
          tus grabaciones y sus textos.
        </p>
      </Step>

      <ColabSteps
        method="grabaciones"
        dataStep={
          <Step title="Paso 3A del cuaderno: sube tus grabaciones">
            <p>
              Pulsa ▶ en el paso <Ui>3A</Ui>, luego <Ui>Elegir archivos</Ui> y elige <code>aedos-grabaciones.zip</code>.
              (El paso 3B es del otro método: sáltatelo.)
            </p>
          </Step>
        }
      />
    </GuidePage>
  );
}
