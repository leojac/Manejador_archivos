import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileProcessor } from './FileProcessor';

describe('FileProcessor', () => {
  it('muestra un error accesible si se envía sin seleccionar archivo', async () => {
    const user = userEvent.setup();
    render(<FileProcessor />);
    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona un archivo');
  });

  it('permite cambiar a conversión de imagen y elegir formato', async () => {
    const user = userEvent.setup();
    render(<FileProcessor />);
    await user.selectOptions(screen.getByLabelText('¿Qué quieres hacer?'), 'convert-image');
    expect(screen.getByLabelText('Formato')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'ICO' })).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
