/** Ruta comodín del router: { path: '*', element: <NotFound /> }. */
export function NotFound({ homeHref = import.meta.env.BASE_URL }: { homeHref?: string }) {
  return (
    <main className="status-page">
      <h1>No encontramos esta página</h1>
      <p>Revisa la dirección o vuelve al inicio.</p>
      <a href={homeHref}>Ir al inicio</a>
    </main>
  );
}
