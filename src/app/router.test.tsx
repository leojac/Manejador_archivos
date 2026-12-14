import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from './router';

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);
}

describe('router', () => {
  it('la ruta inicial muestra la pantalla principal', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Prepara tus archivos' })).toBeInTheDocument();
  });

  it('/health responde OK', () => {
    renderAt('/health');
    expect(screen.getByText('OK')).toBeInTheDocument();
  });

  it('una ruta desconocida muestra NotFound en lugar de la pantalla de desarrollo', () => {
    renderAt('/no-existe');
    expect(screen.getByRole('heading', { name: 'No encontramos esta página' })).toBeInTheDocument();
    expect(screen.queryByText(/Hey developer/)).not.toBeInTheDocument();
  });
});
