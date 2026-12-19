/** Piezas comunes de los formularios de cuenta (entrar y cambiar la contraseña). */

/** Mínimo para una contraseña nueva. Conviene exigirlo también en Supabase (Authentication → Policies). */
export const MIN_PASSWORD_LENGTH = 8;

/** La tarjeta donde van los formularios de cuenta. */
export const AUTH_CARD = "rounded-3xl border border-white/10 bg-stone-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8";

/** Estado de un formulario de cuenta: libre, enviando, o con un mensaje (de error o informativo). */
export type Status = { kind: "idle" } | { kind: "busy" } | { kind: "error" | "info"; text: string };

/** El mensaje del formulario. `aria-live`: un lector de pantalla lo anuncia en cuanto aparece. */
export function StatusMessage({ status }: { status: Status }) {
  return (
    <p aria-live="polite" className={`text-sm ${status.kind === "error" ? "text-red-300" : "text-stone-300"}`}>
      {(status.kind === "error" || status.kind === "info") && status.text}
    </p>
  );
}
