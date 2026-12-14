import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dismiss, getToasts, notify } from '@shared/errors';
import { ErrorBoundary } from './ErrorBoundary';
import { NotFound } from './NotFound';
import { Toaster } from './Toaster';

function Broken(): never {
  throw new Error('fallo de render');
}

afterEach(() => {
  getToasts().forEach((toast) => dismiss(toast.id));
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('muestra una pantalla de recuperación y registra el error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo mostrar la pantalla');
    expect(spy).toHaveBeenCalledWith(
      'Error: falló la pantalla',
      expect.any(Error),
      expect.any(String),
    );
  });

  it('deja pasar a sus hijos si no hay fallo', () => {
    render(
      <ErrorBoundary>
        <p>contenido</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('contenido')).toBeInTheDocument();
  });
});

describe('NotFound', () => {
  it('ofrece volver al inicio', () => {
    render(<NotFound homeHref="/mi-app/" />);
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/mi-app/');
  });
});

describe('Toaster', () => {
  it('pinta los avisos y se pueden cerrar a mano', async () => {
    const user = userEvent.setup();
    render(<Toaster />);
    act(() => notify.success('Descarga iniciada', { title: 'Listo' }));
    expect(screen.getByText('Descarga iniciada')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    await vi.waitFor(() => expect(screen.queryByText('Descarga iniciada')).not.toBeInTheDocument());
  });

  it('se cierra solo a los 3 segundos', () => {
    vi.useFakeTimers();
    render(<Toaster />);
    act(() => notify.info('Pasajero', { title: 'Info' }));
    act(() => void vi.advanceTimersByTime(3000));
    act(() => void vi.advanceTimersByTime(180));
    expect(screen.queryByText('Pasajero')).not.toBeInTheDocument();
  });

  it('el aviso se puede copiar', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Toaster />);
    act(() => notify.error('Detalle del error', { title: 'Falló' }));
    await user.click(screen.getByRole('button', { name: 'Copiar aviso' }));
    expect(writeText).toHaveBeenCalledWith('Falló\nDetalle del error');
  });
});
