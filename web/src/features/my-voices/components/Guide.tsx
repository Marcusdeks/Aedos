import Link from "next/link";
import type { ReactNode } from "react";
import { PACK_EXTENSION } from "../lib/voice-pack";
import { WARM_CARD, WARM_MUTED } from "./warm";

/** El creador de voces: un cuaderno del repositorio, que se abre en un servicio gratuito con tarjeta gráfica. */
const NOTEBOOK = "Marcusdeks/Aedos/blob/main/voice-lab/Aedos_crear_voz.ipynb";
/** Principal: Google Colab, con la cuenta de Google. Su formato es `/github/<usuario>/<repo>/...` (sin ".com"). */
const CREATOR_URL = `https://colab.research.google.com/github/${NOTEBOOK}`;
/** Alternativo: Kaggle importa el cuaderno desde su dirección completa en GitHub. Sigue aunque se apague el ordenador. */
const ALTERNATIVE_URL = `https://www.kaggle.com/kernels/welcome?src=https://github.com/${NOTEBOOK}`;

const LINK = "text-amber-300 underline";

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

interface CreatorStepsProps {
  method: "grabaciones" | "muestra";
  /** Qué fichero se elige cuando el creador lo pide (el .zip o la grabación corta). */
  file: ReactNode;
  /** Avisos propios del método, al final del paso "en marcha". */
  children?: ReactNode;
}

/** Los pasos en el creador de voces, comunes a los dos métodos. */
export function CreatorSteps({ method, file, children }: CreatorStepsProps) {
  return (
    <>
      <Step title="Abre el creador de voces">
        <p>
          El creador de voces funciona gratis en ordenadores de Google con tarjeta gráfica. Solo necesitas una cuenta de
          Google.
        </p>
        <ol>
          <li>
            <a href={CREATOR_URL} target="_blank" rel="noreferrer" className={LINK}>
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
          Si dice que no hay «GPU» disponibles, prueba más tarde o usa el creador alternativo (más abajo).
        </p>
      </Step>

      <Step title="Elige los ajustes y ponlo en marcha">
        <ol>
          <li>
            En el paso <Ui>1 · Ajustes</Ui>, elige el método <code>{method}</code>, escribe un nombre para la voz (solo
            minúsculas, por ejemplo <code>abuela</code>) y si es de mujer o de hombre.
          </li>
          <li>
            Menú <Ui>Entorno de ejecución → Ejecutar todas</Ui>. Te pedirá permiso para usar tu Google Drive: acéptalo.
            Ahí se guarda el trabajo para que no se pierda si se desconecta.
          </li>
          <li>
            En el paso <Ui>3</Ui>, cuando aparezca <Ui>Elegir archivos</Ui>, elige {file}.
          </li>
        </ol>
        {children}
      </Step>

      <Step title="Escucha y espera (muchas horas)">
        <p>
          En el paso <Ui>4</Ui> suenan 5 grabaciones al azar. Si suenan mal, o el acento no es de España, para (
          <Ui>Entorno de ejecución → Interrumpir ejecución</Ui>): la voz saldría igual de mal.
        </p>
        <ul>
          <li>
            Crear la voz tarda muchas horas, seguramente más de una sesión [tiempo exacto a confirmar]. Deja la pestaña
            abierta y el ordenador encendido.
          </li>
          <li>
            El progreso se guarda cada 15 minutos. Si se desconecta, vuelve a <Ui>Ejecutar todas</Ui>: sigue desde ahí.
          </li>
          <li>
            Cada sesión acaba igualmente con una voz de prueba, aunque esté a medias: así puedes escucharla antes de
            seguir.
          </li>
        </ul>
      </Step>

      <Step title="Descarga la voz">
        <p>
          Al terminar se descarga un único fichero, <code>tunombre{PACK_EXTENSION}</code> (unos 60 MB). Es la voz:
          guárdalo bien. También queda en tu Google Drive, en la carpeta <code>Aedos</code>.
        </p>
      </Step>

      <Step title="Si no hay ordenadores libres: el creador alternativo">
        <p>
          Es el mismo creador en otro servicio gratuito. Necesita una cuenta verificada con tu teléfono, y{" "}
          <strong>sigue trabajando aunque apagues el ordenador</strong>.
        </p>
        <ol>
          <li>
            <a href={ALTERNATIVE_URL} target="_blank" rel="noreferrer" className={LINK}>
              Abre el creador alternativo
            </a>{" "}
            y crea una cuenta o inicia sesión.
          </li>
          <li>
            En el panel de la derecha, <Ui>Settings</Ui>: <Ui>Accelerator → GPU T4 x2</Ui> e <Ui>Internet → On</Ui>.
          </li>
          <li>
            <Ui>Add Input → Upload</Ui> y sube {file}.
          </li>
          <li>
            En el paso <Ui>1 · Ajustes</Ui>, escribe los ajustes en el código (
            <code>METODO = &quot;{method}&quot;</code>, el nombre y si es de mujer o de hombre).
          </li>
          <li>
            <Ui>Save Version → Save & Run All (Commit)</Ui>. Al acabar, la voz está en la pestaña <Ui>Output</Ui> de esa
            versión.
          </li>
        </ol>
        <p className={`text-sm ${WARM_MUTED}`}>
          Para seguir una voz a medias: <Ui>Add Input → Notebook Output</Ui> (la última versión) y otra vez{" "}
          <Ui>Save & Run All</Ui>. [Pasos a confirmar en la primera prueba.]
        </p>
      </Step>

      <Step title="Guárdala en Aedos y compártela">
        <p>
          Ve a{" "}
          <Link href="/voces" className={LINK}>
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
