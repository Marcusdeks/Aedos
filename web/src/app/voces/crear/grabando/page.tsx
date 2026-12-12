import type { Metadata } from "next";
import { ConsentStep, CreatorSteps, GuidePage, Step, Ui } from "@/features/my-voices/components/Guide";
import { RecordingStudio } from "@/features/my-voices/components/RecordingStudio";

export const metadata: Metadata = {
  title: "Crear una voz grabando · Aedos",
  description: "Graba 300 frases y crea gratis una voz que suena como tú, o como esa persona tan especial.",
};

export default function RecordGuidePage() {
  return (
    <GuidePage
      title="Grabando su voz"
      intro={
        <p>
          Siéntate con esa persona, y que lea en voz alta 300 frases cortas aquí mismo (unos 30 minutos). Con ellas se
          crea una voz que suena como ella de verdad. Es el método más fiel.
        </p>
      }
    >
      <ConsentStep />

      <Step title="Prepara el momento">
        <ul>
          <li>Una habitación silenciosa: sin música, tele, ventilador ni otras voces.</li>
          <li>
            Un buen micrófono ayuda mucho: el de un móvil reciente suele ser mejor que el de un portátil. Siempre a la
            misma distancia de la boca.
          </li>
          <li>
            Que lea con naturalidad, como cuando lee un cuento: la voz copiará <em>cómo</em> lee. Sin prisa: se puede
            parar y seguir otro día.
          </li>
        </ul>
      </Step>

      <Step title="Graba las frases">
        <p>
          Pulsa <Ui>Grabar</Ui>, lee la frase y pulsa <Ui>Parar</Ui>: se guarda y pasa a la siguiente. Si sale mal,
          vuelve atrás y pulsa <Ui>Volver a grabar</Ui>. El navegador pedirá permiso para usar el micrófono.
        </p>
        <RecordingStudio />
      </Step>

      <Step title="Descarga las grabaciones">
        <p>
          Cuando acabéis, pulsa <Ui>Descargar grabaciones</Ui>. Se descarga <code>aedos-grabaciones.zip</code>. Si
          habéis grabado en el móvil, puedes pasar este fichero a un ordenador para los siguientes pasos.
        </p>
      </Step>

      <CreatorSteps
        method="grabaciones"
        dataStep={
          <Step title="Paso 3A: sube las grabaciones">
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
