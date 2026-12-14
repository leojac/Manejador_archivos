// Aplica el tema guardado antes del primer pintado, para evitar el destello del tema incorrecto.
// Es un archivo propio (no inline) para poder usar una CSP sin 'unsafe-inline'.
try {
  const theme = localStorage.getItem('manejador-theme');
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme;
  }
} catch {
  // Sin acceso a storage: se sigue el tema del sistema.
}
