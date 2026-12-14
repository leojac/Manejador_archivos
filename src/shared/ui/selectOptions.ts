/** Lógica pura de Select y MultiSelect: sin React, se prueba sola y sirve también en Astro. */

export interface SelectOption {
  value: string;
  label: string;
}

/** Quita acentos y mayúsculas para que «dic» encuentre «Diciembre» y «accion» encuentre «Acción». */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function filterOptions(options: readonly SelectOption[], query: string): SelectOption[] {
  const needle = normalizeText(query);
  return needle
    ? options.filter((option) => normalizeText(option.label).includes(needle))
    : [...options];
}

/** Devuelve los valores en el orden de `options`, sin duplicados ni valores que ya no existen. */
export function orderValues(options: readonly SelectOption[], values: Iterable<string>): string[] {
  const wanted = new Set(values);
  return options.filter((option) => wanted.has(option.value)).map((option) => option.value);
}

export function toggleValue(
  options: readonly SelectOption[],
  values: readonly string[],
  value: string,
): string[] {
  const next = new Set(values);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return orderValues(options, next);
}

export type CheckState = 'all' | 'some' | 'none';

/** Estado de «Seleccionar todo» respecto a las opciones visibles (las que deja el buscador). */
export function checkState(
  visible: readonly SelectOption[],
  values: readonly string[],
): CheckState {
  const selected = new Set(values);
  const count = visible.filter((option) => selected.has(option.value)).length;
  if (count === 0) return 'none';
  return count === visible.length ? 'all' : 'some';
}

/**
 * «Seleccionar todo» actúa solo sobre lo visible: con el buscador vacío marca o desmarca todo;
 * con «dur» escrito, solo las sucursales que coinciden. Lo que no se ve se conserva.
 */
export function toggleAll(
  options: readonly SelectOption[],
  visible: readonly SelectOption[],
  values: readonly string[],
): string[] {
  const next = new Set(values);
  const select = checkState(visible, values) !== 'all';
  for (const option of visible) {
    if (select) next.add(option.value);
    else next.delete(option.value);
  }
  return orderValues(options, next);
}

export interface SummaryTexts {
  /** Ninguna o todas marcadas: en un filtro las dos significan «sin filtrar». */
  all?: string;
  /** Recibe cuántas hay marcadas cuando son varias pero no todas. */
  many?: (count: number) => string;
}

/** Texto del botón: «Todos», el nombre de la única marcada o «3 seleccionadas». */
export function summarize(
  options: readonly SelectOption[],
  values: readonly string[],
  { all = 'Todos', many = (count) => `${count} seleccionadas` }: SummaryTexts = {},
): string {
  const selected = orderValues(options, values);
  if (selected.length === 0 || selected.length === options.length) return all;
  if (selected.length > 1) return many(selected.length);
  return options.find((option) => option.value === selected[0])?.label ?? all;
}
