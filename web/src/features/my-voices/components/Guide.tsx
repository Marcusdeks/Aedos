import Link from "next/link";
import type { ReactNode } from "react";
import { PACK_EXTENSION } from "../lib/voice-pack";
import { WARM_CARD, WARM_MUTED } from "./warm";

/** El creador de voces: un cuaderno de Google Colab, abierto directamente desde el repositorio de GitHub. */
export const CREATOR_URL =
  "https://colab.research.google.com/github/Marcusdeks/Aedos/blob/main/voice-lab/Aedos_crear_voz.ipynb";

/** Página de guía: título, entradilla y pasos. */
export function GuidePage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-6 pb-24">
      <Link href="/voces" className={`text-sm hover:text-amber-50 ${WARM_MUTED}`}>
        ← Mis voces
      </Link>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl text-amber-50 sm:text-5xl">{title}</h1>
        <div className="text-lg text-pretty text-amber-100/70">{intro}</div>
      </header>
      {/* Los pasos son una lista ORDENADA (<ol>): el orden importa y así lo anuncia un lector de pantalla. */}
      <ol className="flex flex-col gap-6 [counter-reset:paso]">{children}</ol>
    </main>
  );
}

/** Un paso numerado. El número lo pone la lista (CSS counter), no hay que escribirlo. */
export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li
      className={`flex flex-col gap-3 p-6 [counter-increment:paso] before:text-sm before:font-semibold before:text-amber-300/70 before:content-['Paso_'_counter(paso)] ${WARM_CARD}`}
    >
      <h2 className="font-serif text-2xl text-amber-50">{title}</h2>
      <div className="flex flex-col gap-3 text-amber-50/85 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
        {children}
      </div>
    </li>
  );
}

/** Nombre de un botón o menú tal como aparece en pantalla. */
export const Ui = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-amber-200">{children}</strong>
);

export function ConsentStep() {
  return (
    <Step title="Antes de empezar: el permiso">
      <p>
        Tu propia voz la puedes usar sin pedir nada. La de <strong>otra persona</strong>, solo con su permiso{" "}
        <strong>explícito</strong> (mejor por escrito): la voz es un dato personal protegido por la ley (RGPD).
      </p>
      <p>La voz que crees se queda en tu dispositivo. Aedos no la envía a ningún servidor.</p>
    </Step>
  );
}

/**
 * Los pasos en el creador de voces, comunes a los dos métodos. Solo cambia el
 * paso 3 del cuaderno (3A o 3B), que llega como `dataStep`.
 */
export function CreatorSteps({ method, dataStep }: { method: "grabaciones" | "muestra"; dataStep: ReactNode }) {
  return (
    <>
      <Step title="Abre el creador de voces">
        <p>
          El creador de voces funciona en los ordenadores de Google, gratis, durante unas horas. Solo necesitas una
          cuenta de Google.
        </p>
        <ol>
          <li>
            <a href={CREATOR_URL} target="_blank" rel="noreferrer" className="text-amber-300 underline">
              Abre el creador de voces de Aedos
            </a>{" "}
            e inicia sesión con tu cuenta de Google.
          </li>
          <li>
            Menú <Ui>Entorno de ejecución → Cambiar tipo de entorno de ejecución</Ui>, elige <Ui>T4 GPU</Ui> y pulsa{" "}
            <Ui>Guardar</Ui>.
          </li>
        </ol>
        <p className={`text-sm ${WARM_MUTED}`}>
          Si dice que no hay «GPU» disponibles, es que hay mucha gente usándolas: prueba más tarde.
        </p>
      </Step>

      <Step title="Pasos 1 y 2: ajustes">
        <ol>
          <li>
            En el paso <Ui>1 · Ajustes</Ui>, elige el método <code>{method}</code>, escribe un nombre para la voz (solo
            minúsculas, por ejemplo <code>abuela</code>) y si es de mujer o de hombre.
          </li>
          <li>
            Pulsa el botón ▶ a la izquierda del paso. Te pedirá permiso para usar tu Google Drive: acéptalo. Ahí se
            guarda el trabajo para que no se pierda si se desconecta.
          </li>
          <li>
            Pulsa ▶ en el paso <Ui>2</Ui> y espera a que ponga «Listo».
          </li>
        </ol>
      </Step>

      {dataStep}

      <Step title="Paso 4: escucha antes de seguir">
        <p>
          Pulsa ▶ en el paso <Ui>4</Ui>: suenan 5 grabaciones al azar. Si suenan mal, o el acento no es de España, no
          sigas: la voz saldría igual de mal.
        </p>
      </Step>

      <Step title="Paso 5: crear la voz (muchas horas)">
        <p>
          Pulsa ▶ en el paso <Ui>5</Ui>. La voz va aprendiendo poco a poco a sonar como las grabaciones; tarda muchas
          horas, y seguramente más de una sesión [tiempo exacto a confirmar].
        </p>
        <ul>
          <li>Deja la pestaña abierta y el ordenador encendido (mejor en un ordenador que en el móvil).</li>
          <li>
            Si se desconecta, no pasa nada: el progreso se guarda cada 15 minutos. Vuelve a ejecutar los pasos 1 y 2, y
            luego el 5, y seguirá desde ahí.
          </li>
        </ul>
      </Step>

      <Step title="Paso 6: descargar la voz">
        <p>
          Pulsa ▶ en el paso <Ui>6</Ui>. Se descarga un único fichero, <code>tunombre{PACK_EXTENSION}</code> (unos 60
          MB). Es la voz: guárdalo bien.
        </p>
        <p className={`text-sm ${WARM_MUTED}`}>
          Si se desconectó justo al terminar el paso 5, ejecuta otra vez los pasos 1, 2 y 5 (verá que ya está hecho y
          acabará enseguida) y después el 6.
        </p>
      </Step>

      <Step title="Guárdala en Aedos y compártela">
        <p>
          Ve a{" "}
          <Link href="/voces" className="text-amber-300 underline">
            Mis voces
          </Link>
          , elige el fichero en <Ui>Guardar una voz</Ui> y pulsa <Ui>Guardar voz</Ui>. En el lector aparecerá en{" "}
          <Ui>Fuente: Mis voces</Ui>.
        </p>
        <p>
          Para que la tenga otra persona (o tú en otro dispositivo), envíale el mismo fichero por AirDrop, WhatsApp o un
          pendrive, y que lo guarde en su Aedos igual que tú.
        </p>
      </Step>
    </>
  );
}
