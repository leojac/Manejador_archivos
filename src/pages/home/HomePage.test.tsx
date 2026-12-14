import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { HomePage } from './HomePage';

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('HomePage', () => {
  it('arranca en sistema y marca esa opción', () => {
    render(<HomePage />);
    expect(screen.getByRole('button', { name: 'Seguir sistema' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('elegir oscuro lo aplica y lo guarda; volver a sistema lo olvida', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    await user.click(screen.getByRole('button', { name: 'Tema oscuro' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('manejador-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Seguir sistema' }));
    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(localStorage.getItem('manejador-theme')).toBeNull();
  });

  it('respeta la preferencia guardada en una visita anterior', () => {
    localStorage.setItem('manejador-theme', 'light');
    render(<HomePage />);
    expect(screen.getByRole('button', { name: 'Tema claro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
