import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';
import type { SelectOption } from './selectOptions';

const months: SelectOption[] = [
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '12', label: 'Diciembre' },
];

function Harness({
  onChange = () => undefined,
  searchable = true,
}: {
  onChange?: (v: string) => void;
  searchable?: boolean;
}) {
  const [value, setValue] = useState('12');
  return (
    <>
      <label htmlFor="mes">Mes</label>
      <Select
        id="mes"
        value={value}
        options={months}
        searchable={searchable}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </>
  );
}

describe('Select', () => {
  it('muestra el valor actual con el nombre de su label', () => {
    render(<Harness />);
    expect(screen.getByRole('combobox', { name: 'Mes' })).toHaveTextContent('Diciembre');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('al abrir enfoca el buscador y marca la opción actual', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));

    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.getByRole('combobox', { name: 'Mes' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('option', { name: 'Diciembre' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('el buscador filtra sin importar acentos y avisa si no hay resultados', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));

    await user.type(screen.getByRole('searchbox'), 'FEB');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Febrero']);

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
  });

  it('se elige con teclado: flechas y Enter; devuelve el foco al botón', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Mes' });

    trigger.focus();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowUp}{ArrowUp}{Enter}');

    expect(onChange).toHaveBeenCalledWith('1');
    expect(trigger).toHaveTextContent('Enero');
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('se elige con el mouse', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));
    await user.click(screen.getByRole('option', { name: 'Febrero' }));
    expect(onChange).toHaveBeenCalledWith('2');
  });

  it('Escape cierra sin cambiar nada y devuelve el foco', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));
    await user.keyboard('{Escape}');

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Mes' })).toHaveFocus();
  });

  it('un clic fuera la cierra', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">fuera</button>
        <Harness />
      </>,
    );
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));
    await user.click(screen.getByRole('button', { name: 'fuera' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('sin buscador funciona con teclado sobre la lista', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness searchable={false} onChange={onChange} />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('listbox')).toHaveFocus();
    await user.keyboard('{Home}{Enter}');
    expect(onChange).toHaveBeenCalledWith('1');
  });

  it('deshabilitado no abre', async () => {
    const user = userEvent.setup();
    render(<Select id="x" value="1" options={months} onChange={() => undefined} disabled />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('con `label` pinta la etiqueta flotante y el buscador la usa en su nombre', async () => {
    const user = userEvent.setup();
    render(<Select id="mes2" label="Mes" value="2" options={months} onChange={() => undefined} />);
    await user.click(screen.getByRole('combobox', { name: 'Mes' }));
    expect(screen.getByRole('searchbox', { name: 'Buscar mes' })).toHaveFocus();
  });
});
