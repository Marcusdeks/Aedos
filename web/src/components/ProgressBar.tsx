interface Props {
  /** De 0 a 1. */
  value: number;
  /** Qué mide, para los lectores de pantalla ("Progreso del libro"). */
  label: string;
  /** Alto, fondo y redondeo del carril. */
  className?: string;
}

/**
 * Barra de progreso con el degradado de marca.
 *
 * `role="progressbar"` + `aria-valuenow`: un lector de pantalla la anuncia
 * como progreso ("40 %"), no como un rectángulo sin significado.
 */
export function ProgressBar({ value, label, className = "h-1.5 rounded-full bg-white/10" }: Props) {
  const percent = Math.min(Math.max(value, 0), 1) * 100;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`overflow-hidden ${className}`}
    >
      <div
        className="from-brand-1 via-brand-2 to-brand-3 h-full rounded-full bg-linear-to-r transition-[width] duration-700"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
