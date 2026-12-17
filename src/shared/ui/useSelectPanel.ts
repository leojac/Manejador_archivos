import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

import { filterOptions, type SelectOption } from './selectOptions';

interface PanelOptions {
  options: readonly SelectOption[];
  /** Filas navegables antes de las opciones (en MultiSelect, «Seleccionar todo»). */
  leadingRows?: number;
  searchable: boolean;
  /** Enter sobre la fila activa. */
  onPick: (index: number) => void;
}

/**
 * Comportamiento común de Select y MultiSelect (patrón combobox + listbox del estándar de diseño):
 * abrir y cerrar, foco al buscador, clic fuera, flechas, Enter, Escape y Tab.
 */
export function useSelectPanel({ options, leadingRows = 0, searchable, onPick }: PanelOptions) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQueryState] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rowId = (index: number): string => `${listboxId}-${index}`;
  const visible = useMemo(() => filterOptions(options, query), [options, query]);
  const last = visible.length === 0 ? -1 : visible.length + leadingRows - 1;

  function openPanel(initialIndex = 0): void {
    setQueryState('');
    setActiveIndex(Math.max(initialIndex, 0));
    setOpen(true);
  }

  function close(returnFocus: boolean): void {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  function setQuery(value: string): void {
    setQueryState(value);
    setActiveIndex(0);
  }

  // Al abrir, el foco va al buscador (o a la lista si no hay buscador).
  useEffect(() => {
    if (open) (searchable ? searchRef.current : listRef.current)?.focus();
  }, [open, searchable]);

  // Cierra al hacer clic fuera; el listener se retira al cerrar o desmontar.
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent): void {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // La fila activa siempre queda a la vista al moverse con el teclado.
  useEffect(() => {
    if (open)
      document
        .getElementById(`${listboxId}-${activeIndex}`)
        ?.scrollIntoView?.({ block: 'nearest' });
  }, [open, activeIndex, listboxId]);

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>, initialIndex = 0): void {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !open) {
      event.preventDefault();
      openPanel(initialIndex);
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLElement>): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, Math.max(last, 0)));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      // Con buscador, Inicio y Fin mueven el cursor del texto.
      case 'Home':
        if (!searchable) setActiveIndex(0);
        break;
      case 'End':
        if (!searchable) setActiveIndex(Math.max(last, 0));
        break;
      case 'Enter':
        event.preventDefault();
        if (activeIndex <= last) onPick(activeIndex);
        break;
      case ' ':
        // Sin buscador, Espacio también elige; con buscador escribe un espacio.
        if (!searchable) {
          event.preventDefault();
          if (activeIndex <= last) onPick(activeIndex);
        }
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
    }
  }

  return {
    listboxId,
    rowId,
    open,
    query,
    setQuery,
    visible,
    activeIndex,
    setActiveIndex,
    openPanel,
    close,
    rootRef,
    triggerRef,
    searchRef,
    listRef,
    handleTriggerKeyDown,
    handleListKeyDown,
  };
}
