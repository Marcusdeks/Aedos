// Se carga en <head> ANTES de pintar la página: aplica el tema guardado y evita
// el parpadeo del estilo clásico cuando se prefiere el rústico.
try {
  if (localStorage.getItem("aedos-theme") === "rustic") document.documentElement.dataset.theme = "rustic";
} catch {
  // Sin acceso al almacenamiento (modo privado estricto): se queda el tema clásico.
}
