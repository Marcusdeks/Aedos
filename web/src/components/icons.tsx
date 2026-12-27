import type { ReactNode } from "react";

/**
 * Iconos SVG en línea: sin librerías ni peticiones, y heredan el color del
 * texto (`currentColor`). Todos son decorativos (`aria-hidden`): el botón que
 * los contiene lleva su propio texto o `aria-label`.
 *
 * El tamaño lo decide quien los usa (`className`), con un valor por defecto.
 */
interface IconProps {
  className?: string;
}

/** Iconos de trazo (líneas), al estilo de las flechas o la papelera. */
const Stroke = ({ className, children }: IconProps & { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

/** Iconos rellenos (formas sólidas), como los del reproductor. */
const Filled = ({ className, children }: IconProps & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    {children}
  </svg>
);

export const BookIcon = ({ className = "size-5" }: IconProps) => (
  <Stroke className={className}>
    <path d="M12 7v14" />
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
  </Stroke>
);

export const ChevronLeftIcon = ({ className = "size-5" }: IconProps) => (
  <Stroke className={className}>
    <path d="m15 18-6-6 6-6" />
  </Stroke>
);

export const ChevronRightIcon = ({ className = "size-5" }: IconProps) => (
  <Stroke className={className}>
    <path d="m9 18 6-6-6-6" />
  </Stroke>
);

export const TrashIcon = ({ className = "size-4" }: IconProps) => (
  <Stroke className={className}>
    <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </Stroke>
);

export const UploadIcon = ({ className = "size-7" }: IconProps) => (
  <Stroke className={className}>
    <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </Stroke>
);

export const PlayIcon = ({ className = "size-6" }: IconProps) => (
  <Filled className={className}>
    <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
  </Filled>
);

export const PauseIcon = ({ className = "size-6" }: IconProps) => (
  <Filled className={className}>
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </Filled>
);

export const StopIcon = ({ className = "size-5" }: IconProps) => (
  <Filled className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </Filled>
);

/** El logo de Aedos: una onda de voz (barras de distinta altura). */
export const LogoIcon = ({ className = "size-5" }: IconProps) => (
  <Filled className={className}>
    <rect x="3" y="9" width="2.5" height="6" rx="1.25" />
    <rect x="7.5" y="5" width="2.5" height="14" rx="1.25" />
    <rect x="12" y="2" width="2.5" height="20" rx="1.25" />
    <rect x="16.5" y="7" width="2.5" height="10" rx="1.25" />
  </Filled>
);

export const GitHubIcon = ({ className = "size-4" }: IconProps) => (
  <Filled className={className}>
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  </Filled>
);

/** La "G" de Google con sus colores oficiales (lo piden sus normas de marca para el botón de inicio de sesión). */
export const GoogleIcon = ({ className = "size-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <path
      fill="#4285F4"
      d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.5 5.5 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.87-3A7.2 7.2 0 0 1 12 19.25a7.2 7.2 0 0 1-6.76-4.97H1.25v3.1A12 12 0 0 0 12 24Z"
    />
    <path fill="#FBBC05" d="M5.24 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.25a12 12 0 0 0 0 10.76l3.99-3.1Z" />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.43-3.43A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.25 6.62l3.99 3.1A7.2 7.2 0 0 1 12 4.75Z"
    />
  </svg>
);
