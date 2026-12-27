import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * PROXY de Next.js 16 (antes se llamaba "middleware"): una función que se
 * ejecuta en el servidor ANTES de responder a cada petición. Aquí exige haber
 * iniciado sesión para usar Aedos (ver updateSession).
 */
export function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Todo menos los ficheros estáticos de Next y las imágenes: no necesitan
  // sesión, y comprobarla en cada uno solo haría la web más lenta.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js)$).*)"],
};
