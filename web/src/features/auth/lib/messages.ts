/** Lo mínimo que se usa de un error de Supabase: su código estable (no el texto, que está en inglés y cambia). */
interface AuthErrorLike {
  code?: string;
}

/**
 * Errores de Supabase, en castellano y con algo que el usuario pueda hacer.
 *
 * SEGURIDAD: "credenciales inválidas" no dice si falla el correo o la
 * contraseña. Así nadie puede averiguar qué correos tienen cuenta en Aedos
 * probando uno a uno (enumeración de usuarios).
 */
const MESSAGES: Record<string, string> = {
  invalid_credentials: "El correo o la contraseña no son correctos.",
  email_not_confirmed: "Antes de entrar, confirma tu cuenta con el enlace que te enviamos por correo.",
  user_already_exists: "Ya hay una cuenta con ese correo. Prueba a entrar, o recupera la contraseña.",
  email_exists: "Ya hay una cuenta con ese correo. Prueba a entrar, o recupera la contraseña.",
  weak_password: "La contraseña es demasiado débil: usa al menos 8 caracteres, mezclando letras y números.",
  same_password: "La contraseña nueva tiene que ser distinta de la anterior.",
  email_address_invalid: "Ese correo no es válido.",
  over_email_send_rate_limit: "Se han enviado demasiados correos. Espera un rato y vuelve a intentarlo.",
  over_request_rate_limit: "Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.",
  signup_disabled: "Ahora mismo no se pueden crear cuentas nuevas.",
};

export function authErrorMessage(error: AuthErrorLike): string {
  return (error.code && MESSAGES[error.code]) || "No se pudo completar. Revisa tu conexión y vuelve a intentarlo.";
}
