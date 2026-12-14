import { describe, expect, it } from 'vitest';

import {
  checkState,
  filterOptions,
  normalizeText,
  orderValues,
  summarize,
  toggleAll,
  toggleValue,
  type SelectOption,
} from './selectOptions';

const sucursales: SelectOption[] = [
  { value: 'dgo', label: 'Durango' },
  { value: 'dgo2', label: 'DURANGO II' },
  { value: 'lag', label: 'Matriz Laguna' },
  { value: 'per', label: 'Periférico' },
];

describe('normalizeText / filterOptions', () => {
  it('ignora acentos y mayúsculas', () => {
    expect(normalizeText('  ACCIÓN ')).toBe('accion');
    expect(filterOptions(sucursales, 'periferico').map((o) => o.value)).toEqual(['per']);
    expect(filterOptions(sucursales, 'dur').map((o) => o.value)).toEqual(['dgo', 'dgo2']);
    expect(filterOptions(sucursales, '')).toHaveLength(4);
    expect(filterOptions(sucursales, 'zzz')).toEqual([]);
  });
});

describe('orderValues / toggleValue', () => {
  it('conserva el orden de las opciones y descarta valores inexistentes', () => {
    expect(orderValues(sucursales, ['per', 'x', 'dgo', 'dgo'])).toEqual(['dgo', 'per']);
  });

  it('marca y desmarca', () => {
    expect(toggleValue(sucursales, ['per'], 'dgo')).toEqual(['dgo', 'per']);
    expect(toggleValue(sucursales, ['dgo', 'per'], 'dgo')).toEqual(['per']);
  });
});

describe('checkState / toggleAll', () => {
  it('calcula el estado respecto a lo visible', () => {
    expect(checkState(sucursales, [])).toBe('none');
    expect(checkState(sucursales, ['dgo'])).toBe('some');
    expect(checkState(sucursales, ['dgo', 'dgo2', 'lag', 'per'])).toBe('all');
  });

  it('marca todo y, si ya estaba todo, desmarca', () => {
    const all = toggleAll(sucursales, sucursales, ['lag']);
    expect(all).toEqual(['dgo', 'dgo2', 'lag', 'per']);
    expect(toggleAll(sucursales, sucursales, all)).toEqual([]);
  });

  it('con buscador solo toca lo visible y conserva lo demás', () => {
    const visibles = filterOptions(sucursales, 'dur');
    expect(toggleAll(sucursales, visibles, ['per'])).toEqual(['dgo', 'dgo2', 'per']);
    expect(toggleAll(sucursales, visibles, ['dgo', 'dgo2', 'per'])).toEqual(['per']);
  });
});

describe('summarize', () => {
  it('ninguna o todas: «Todos»', () => {
    expect(summarize(sucursales, [])).toBe('Todos');
    expect(summarize(sucursales, ['dgo', 'dgo2', 'lag', 'per'])).toBe('Todos');
  });

  it('una: su nombre; varias: cuántas', () => {
    expect(summarize(sucursales, ['lag'])).toBe('Matriz Laguna');
    expect(summarize(sucursales, ['dgo', 'per'])).toBe('2 seleccionadas');
  });

  it('acepta textos propios', () => {
    const texts = { all: 'Todas', many: (n: number) => `${n} sucursales` };
    expect(summarize(sucursales, [], texts)).toBe('Todas');
    expect(summarize(sucursales, ['dgo', 'per'], texts)).toBe('2 sucursales');
  });
});
