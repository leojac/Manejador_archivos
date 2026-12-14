import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { MultiSelect } from './MultiSelect';
import type { SelectOption } from './selectOptions';

const sucursales: SelectOption[] = [
  { value: 'dgo', label: 'Durango' },
  { value: 'dgo2', label: 'DURANGO II' },
  { value: 'lag', label: 'Matriz Laguna' },
  { value: 'per', label: 'Periférico' },
];

function Harness({
  initial = [],
  onChange = () => undefined,
}: {
  initial?: string[];
  onChange?: (values: string[]) => void;
}) {
  const [values, setValues] = useState(initial);
  return (
    <MultiSelect
      id="sucursal"
      label="Sucursal"
      values={values}
      options={sucursales}
      searchPlaceholder="Buscar sucursal…"
      onChange={(next) => {
        setValues(next);
        onChange(next);
      }}
    />
  );
}

const trigger = () => screen.getByRole('combobox', { name: 'Sucursal' });
const option = (name: string) => screen.getByRole('option', { name });

describe('MultiSelect', () => {
  it('sin selección dice «Todos» y al abrir enfoca el buscador', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(trigger()).toHaveTextContent('Todos');

    await user.click(trigger());
    expect(screen.getByRole('searchbox', { name: 'Buscar sucursal' })).toHaveFocus();
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    expect(option('Seleccionar todo')).toHaveAttribute('aria-selected', 'false');
  });

  it('marcar con el mouse no cierra el panel y resume la selección', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(trigger());

    await user.click(option('Periférico'));
    expect(onChange).toHaveBeenLastCalledWith(['per']);
    expect(trigger()).toHaveTextContent('Periférico');
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(option('Durango'));
    expect(onChange).toHaveBeenLastCalledWith(['dgo', 'per']);
    expect(trigger()).toHaveTextContent('2 seleccionadas');
    expect(option('Seleccionar todo').querySelector('[data-state]')).toHaveAttribute(
      'data-state',
      'some',
    );
  });

  it('«Seleccionar todo» marca todo y, otra vez, desmarca', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={['lag']} onChange={onChange} />);
    await user.click(trigger());

    await user.click(option('Seleccionar todo'));
    expect(onChange).toHaveBeenLastCalledWith(['dgo', 'dgo2', 'lag', 'per']);
    expect(option('Seleccionar todo')).toHaveAttribute('aria-selected', 'true');

    await user.click(option('Seleccionar todo'));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('con texto en el buscador, «Seleccionar todo» solo toca lo que coincide', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={['per']} onChange={onChange} />);
    await user.click(trigger());

    await user.type(screen.getByRole('searchbox'), 'dur');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Seleccionar todo',
      'Durango',
      'DURANGO II',
    ]);
    await user.click(option('Seleccionar todo'));
    expect(onChange).toHaveBeenLastCalledWith(['dgo', 'dgo2', 'per']);
  });

  it('sin coincidencias oculta «Seleccionar todo» y avisa', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(trigger());
    await user.type(screen.getByRole('searchbox'), 'zzz');

    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
  });

  it('teclado: flechas y Enter marcan; Escape cierra y devuelve el foco', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    trigger().focus();
    await user.keyboard('{ArrowDown}'); // abre en «Seleccionar todo»
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}'); // DURANGO II
    expect(onChange).toHaveBeenLastCalledWith(['dgo2']);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveTextContent('DURANGO II');
  });

  it('un clic fuera la cierra', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">fuera</button>
        <Harness />
      </>,
    );
    await user.click(trigger());
    await user.click(screen.getByRole('button', { name: 'fuera' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('deshabilitado no abre', async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect id="x" values={[]} options={sucursales} onChange={() => undefined} disabled />,
    );
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
