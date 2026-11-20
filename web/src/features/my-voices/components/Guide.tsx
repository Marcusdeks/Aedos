import Link from "next/link";
import type { ReactNode } from "react";

/** El cuaderno de Colab, abierto directamente desde el repositorio de GitHub. */
export const COLAB_URL =
  "https://colab.research.google.com/github/Marcusdeks/Aedos/blob/main/voice-lab/Aedos_crear_voz.ipynb";

/** Página de guía: título, entradilla y pasos. */
export function GuidePage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-6 pb-24">
      <Link href="/voces" className="text-sm text-stone-400 hover:text-white">
        ← Mis voces
      </Link>
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <div className="text-lg text-pretty text-stone-400">{intro}</div>
      </header>
      {/* Los pasos son una lista ORDENADA (<ol>): el orden importa y así lo anuncia un lector de pantalla. */}
      <ol className="flex flex-col gap-6 [counter-reset:paso]">{children}</ol>
    </main>
  );
}

/** Un paso numerado. El número lo pone la lista (CSS counter), no hay que escribirlo. */
export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/[0.03] p-6 [counter-increment:paso] before:text-sm before:font-semibold before:text-stone-500 before:content-['Paso_'_counter(paso)]">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="flex flex-col gap-3 text-stone-300 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
        {children}
      </div>
    </li>
  );
}

/** Nombre de un botón o menú tal como aparece en pantalla. */
export const Ui = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-white">{children}</strong>
);

export function ConsentStep() {
  return (
    <Step title="Antes de empezar: el permiso">
      <p>
        Tu propia voz la puedes usar sin pedir nada. La de <strong>otra persona</strong>, solo con su permiso{" "}
        <strong>explícito</strong> (mejor por escrito): la voz es un dato personal protegido por la ley (RGPD).
      </p>
      <p>La voz que crees se queda en tu navegador. Aedos no la envía a ningún servidor.</p>
    </Step>
  );
}

/**
 * Los pasos en Google Colab, comunes a los dos métodos. Solo cambia el paso 3
 * del cuaderno (3A o 3B), que llega como `dataStep`.
 */
export function ColabSteps({ method, dataStep }: { method: "grabaciones" | "chatterbox"; dataStep: ReactNode }) {
  return (
    <>
      <Step title="Abre el cuaderno en Google Colab">
        <p>
          Google Colab te presta gratis un ordenador con tarjeta gráfica durante unas horas. Solo necesitas una cuenta
          de Google.
        </p>
        <ol>
          <li>
            <a href={COLAB_URL} target="_blank" rel="noreferrer" className="text-brand-2 underline">
              Abre el cuaderno «Aedos · Crear tu voz»
            </a>{" "}
            e inicia sesión con tu cuenta de Google.
          </li>
          <li>
            Menú <Ui>Entorno de ejecución → Cambiar tipo de entorno de ejecución</Ui>, elige <Ui>T4 GPU</Ui> y pulsa{" "}
            <Ui>Guardar</Ui>.
          </li>
        </ol>
        <p className="text-sm text-stone-400">
          Si Colab dice que no hay tarjetas disponibles, es que hay mucha gente usándolas: prueba más tarde.
        </p>
      </Step>

      <Step title="Pasos 1 y 2 del cuaderno: ajustes y herramientas">
        <ol>
          <li>
            En el paso <Ui>1 · Ajustes</Ui>, elige el método <code>{method}</code> y escribe un nombre para la voz (solo
            minúsculas, por ejemplo <code>maria</code>).
          </li>
          <li>
            Pulsa el botón ▶ a la izquierda del paso. Colab pedirá permiso para usar tu Google Drive: acéptalo. Ahí se
            guarda el trabajo para que no se pierda si Colab se desconecta.
          </li>
          <li>
            Pulsa ▶ en el paso <Ui>2</Ui> y espera a que ponga «Listo».
          </li>
        </ol>
      </Step>

      {dataStep}

      <Step title="Paso 4 del cuaderno: escucha antes de entrenar">
        <p>
          Pulsa ▶ en el paso <Ui>4</Ui>: suenan 5 grabaciones al azar. Si suenan mal, o el acento no es de España, no
          sigas: entrenar con ellas daría una voz igual de mala.
        </p>
      </Step>

      <Step title="Paso 5 del cuaderno: entrenar (varias horas)">
        <p>
          Pulsa ▶ en el paso <Ui>5</Ui>. Piper parte de una voz española ya entrenada (davefx) y la ajusta para que
          suene como la tuya. Con las 300 épocas por defecto tarda varias horas [tiempo exacto a confirmar].
        </p>
        <ul>
          <li>Deja la pestaña abierta y el ordenador encendido.</li>
          <li>
            Si Colab se desconecta, no pasa nada: vuelve a ejecutar los pasos 1 y 2, y luego el 5. Sigue donde lo dejó.
          </li>
        </ul>
      </Step>

      <Step title="Paso 6 del cuaderno: descargar la voz">
        <p>
          Pulsa ▶ en el paso <Ui>6</Ui>. Se descargan dos ficheros: <code>es_ES-tunombre-medium.onnx</code> (la voz,
          unos 60 MB) y <code>es_ES-tunombre-medium.onnx.json</code> (su configuración).
        </p>
      </Step>

      <Step title="Súbela a Aedos">
        <p>
          Ve a{" "}
          <Link href="/voces" className="text-brand-2 underline">
            Mis voces
          </Link>
          , ponle un nombre, elige <strong>los dos ficheros a la vez</strong> (Ctrl + clic) y pulsa <Ui>Subir voz</Ui>.
          En el lector aparecerá en <Ui>Fuente: Mis voces</Ui>.
        </p>
      </Step>
    </>
  );
}
