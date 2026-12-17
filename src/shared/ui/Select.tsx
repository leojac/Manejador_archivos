import { Check, ChevronDown, Search } from 'lucide-react';
import type { SelectOption } from './selectOptions';
import { useSelectPanel } from './useSelectPanel';
import './select.css';

export interface SelectProps {
  /** Debe ser único en la página; lo usa el `<label>`. */
  id: string;
  /** Etiqueta flotante sobre el borde. Si se omite, pon tu propio `<label htmlFor={id}>`. */
  label?: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Estándar de diseño: todo filtro lleva buscador. Solo se omite en listas cortas que no son filtros. */
  searchable?: boolean;
  /** «Buscar mes…», «Buscar sucursal…». */
  searchPlaceholder?: string;
  emptyText?: string;
  /** Texto del botón cuando `value` no coincide con ninguna opción. */
  placeholder?: string;
}

/** Selección de una opción. Para varias, `MultiSelect`. */
export function Select({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  searchable = true,
  searchPlaceholder = 'Buscar…',
  emptyText = 'Sin resultados',
  placeholder = '',
}: SelectProps) {
  const selected = options.find((option) => option.value === value);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const { rootRef, triggerRef, searchRef, listRef, ...panel } = useSelectPanel({
    options,
    searchable,
    onPick: (index) => choose(panel.visible[index]),
  });
  const { visible } = panel;
  const activeId = visible[panel.activeIndex] ? panel.rowId(panel.activeIndex) : undefined;

  function choose(option: SelectOption | undefined): void {
    if (!option) return;
    onChange(option.value);
    panel.close(true);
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
        onClick={() => (panel.open ? panel.close(false) : panel.openPanel(selectedIndex))}
        onKeyDown={(event) => panel.handleTriggerKeyDown(event, selectedIndex)}
      >
        <span className={`select-value${selected ? '' : ' is-placeholder'}`}>
          {selected?.label ?? placeholder}
        </span>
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
            tabIndex={searchable ? -1 : 0}
            aria-labelledby={id}
            aria-activedescendant={searchable ? undefined : activeId}
            onKeyDown={searchable ? undefined : panel.handleListKeyDown}
          >
            {visible.map((option, index) => (
              <li
                key={option.value}
                id={panel.rowId(index)}
                role="option"
                tabIndex={-1}
                aria-selected={option.value === value}
                className={`select-option${index === panel.activeIndex ? ' is-active' : ''}`}
                onMouseMove={() => panel.setActiveIndex(index)}
                // Evita que el clic quite el foco al buscador antes de elegir.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
                onKeyDown={(event) => event.key === 'Enter' && choose(option)}
              >
                <span>{option.label}</span>
                {option.value === value && <Check size={16} aria-hidden="true" />}
              </li>
            ))}
            {visible.length === 0 && (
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
