/**
 * El texto de un error para enseñárselo al usuario. En JavaScript se puede
 * lanzar CUALQUIER cosa (`throw "texto"`, `throw 42`), no solo un `Error`:
 * por eso un `catch` recibe `unknown` y hay que comprobarlo antes de leer `.message`.
 */
export const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));
