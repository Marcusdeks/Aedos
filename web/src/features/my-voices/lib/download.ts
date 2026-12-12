/**
 * Descarga un Blob como fichero: un enlace temporal con `download` y un clic
 * simulado. En iPhone, Safari pregunta dónde guardarlo (Archivos) o permite
 * compartirlo (AirDrop, WhatsApp…).
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  // Liberar la memoria un poco después: si se libera en el acto, algunos
  // navegadores (Safari) cancelan la descarga antes de empezarla.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
