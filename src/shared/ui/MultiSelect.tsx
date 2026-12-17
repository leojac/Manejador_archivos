import { Check, ChevronDown, Minus, Search } from 'lucide-react';
import type { KeyboardEvent, MouseEvent } from 'react';

import {
  checkState,
  summarize,
  toggleAll,
  toggleValue,
  type CheckState,
  type SelectOption,
  type SummaryTexts,
} from './selectOptions';
import { useSelectPanel } from './useSelectPanel';
import './select.css';

export interface MultiSelectProps {
  /** Debe ser único en la página; lo usa el `<label>`. */
  id: string;
  /** Etiqueta flotante sobre el borde. Si se omite, pon tu propio `<label htmlFor={id}>`. */
  label?: string;
  values: readonly string[];
  options: readonly SelectOption[];
  /** Recibe los valores en el orden de `options`. */
  onChange: (values: string[]) => void;
  disabled?: boolean;
  /** Estándar de diseño: todo filtro lleva buscador. */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Fila «Seleccionar todo»; actúa sobre lo que deja ver el buscador. */
  selectAll?: boolean;
  selectAllLabel?: string;
  /** Textos del botón: «Todos» y «N seleccionadas». */
  summary?: SummaryTexts;
}

function Checkbox({ state }: { state: CheckState }) {
  return (
    <span className="select-check" data-state={state} aria-hidden="true">
      {state === 'all' && <Check size={14} strokeWidth={3} />}
      {state === 'some' && <Minus size={14} strokeWidth={3} />}
    </span>
  );
}

/** Selección de varias opciones con casillas. El panel queda abierto al marcar. */
export function MultiSelect({
  id,
  label,
  values,
  options,
  onChange,
  disabled = false,
  searchable = true,
  searchPlaceholder = 'Buscar…',
  emptyText = 'Sin resultados',
  selectAll = true,
  selectAllLabel = 'Seleccionar todo',
  summary,
}: MultiSelectProps) {
  const leadingRows = selectAll ? 1 : 0;
  const { rootRef, triggerRef, searchRef, listRef, ...panel } = useSelectPanel({
    options,
    leadingRows,
    searchable,
    onPick: pick,
  });
  const { visible } = panel;
  const selected = new Set(values);
  const allState = checkState(visible, values);
  const hasRows = visible.length > 0;
  const activeId = hasRows ? panel.rowId(panel.activeIndex) : undefined;

  /** Fila 0 es «Seleccionar todo» cuando existe; las demás son opciones visibles. */
  function pick(index: number): void {
    if (selectAll && index === 0) {
      onChange(toggleAll(options, panel.visible, values));
      return;
    }
    const option = panel.visible[index - leadingRows];
    if (option) onChange(toggleValue(options, values, option.value));
  }

  /** Lo común de cada fila; `role`, `tabIndex` y `aria-selected` van en el JSX para jsx-a11y. */
  function rowProps(index: number) {
    return {
      id: panel.rowId(index),
      className: `select-option select-option-check${index === panel.activeIndex ? ' is-active' : ''}`,
      onMouseMove: () => panel.setActiveIndex(index),
      // Evita que el clic quite el foco al buscador; el panel sigue abierto.
      onMouseDown: (event: MouseEvent) => event.preventDefault(),
      onClick: () => pick(index),
      onKeyDown: (event: KeyboardEvent) => event.key === 'Enter' && pick(index),
    };
  }

  return (
    <div className={`select${label ? ' select-labeled' : ''}`} ref={rootRef}>
      {label && (
        <label className="select-label" htmlFor={id}>
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="select-trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={panel.open}
        aria-controls={panel.open ? panel.listboxId : undefined}
        disabled={disabled}
        onClick={() => (panel.open ? panel.close(false) : panel.openPanel())}
        onKeyDown={(event) => panel.handleTriggerKeyDown(event)}
      >
        <span className="select-value">{summarize(options, values, summary)}</span>
        <ChevronDown className="select-chevron" size={18} aria-hidden="true" />
      </button>

      {panel.open && (
        <div className="select-panel">
          {searchable && (
            <div className="select-search">
              <Search size={16} aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                role="searchbox"
                aria-label={label ? `Buscar ${label.toLowerCase()}` : 'Buscar en la lista'}
                aria-controls={panel.listboxId}
                aria-activedescendant={activeId}
                placeholder={searchPlaceholder}
                value={panel.query}
                autoComplete="off"
                onChange={(event) => panel.setQuery(event.target.value)}
                onKeyDown={panel.handleListKeyDown}
              />
            </div>
          )}
          <ul
            ref={listRef}
            id={panel.listboxId}
            className="select-list"
            role="listbox"
            aria-multiselectable="true"
            tabIndex={searchable ? -1 : 0}
            aria-labelledby={id}
            aria-activedescendant={searchable ? undefined : activeId}
            onKeyDown={searchable ? undefined : panel.handleListKeyDown}
          >
            {selectAll && hasRows && (
              <li
                {...rowProps(0)}
                role="option"
                tabIndex={-1}
                aria-selected={allState === 'all'}
                data-select-all=""
              >
                <Checkbox state={allState} />
                <span>{selectAllLabel}</span>
              </li>
            )}
            {visible.map((option, index) => {
              const isSelected = selected.has(option.value);
              return (
                <li
                  key={option.value}
                  {...rowProps(index + leadingRows)}
                  role="option"
                  tabIndex={-1}
                  aria-selected={isSelected}
                >
                  <Checkbox state={isSelected ? 'all' : 'none'} />
                  <span>{option.label}</span>
                </li>
              );
            })}
            {!hasRows && (
              <li className="select-empty" role="presentation">
                {emptyText}
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
