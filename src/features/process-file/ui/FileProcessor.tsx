import type { FormEvent } from 'react';
import { ArrowDownToLine, FileText, FolderOpen, FileImage, LoaderCircle } from 'lucide-react';
import { MAX_NAME_LENGTH } from '../lib/files';
import { Select } from '@shared/ui';
import { maxSideOptions, operations } from '../model/operations';
import { useFileProcessor } from '../model/useFileProcessor';
import { DropZone } from './DropZone';

const operationOptions = operations.map(({ id, label }) => ({ value: id, label }));

export function FileProcessor() {
  const processor = useFileProcessor();
  const { operation, busy } = processor;
  const FileIcon =
    operation.input === 'folder'
      ? FolderOpen
      : operation.id === 'word-to-pdf'
        ? FileText
        : FileImage;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void processor.submit();
  }

  return (
    <form className="processor-card" onSubmit={handleSubmit} noValidate>
      <div className="card-heading">
        <span className="icon-tile">
          <FileIcon size={21} aria-hidden="true" />
        </span>
        <div>
          <p className="eyebrow">NUEVO PROCESAMIENTO</p>
          <h2>Prepara tus archivos</h2>
        </div>
      </div>

      <label className="field-label" htmlFor="operation">
        ¿Qué quieres hacer?
      </label>
      <Select
        id="operation"
        value={operation.id}
        options={operationOptions}
        onChange={processor.chooseOperation}
        disabled={busy}
        searchPlaceholder="Buscar operación…"
      />
      <p className="field-hint">{operation.description}</p>

      <DropZone
        input={operation.input}
        accept={operation.accept}
        selection={processor.selection}
        error={processor.fileError}
        disabled={busy}
        maxUploadMb={processor.maxUploadMb}
        onSelect={processor.chooseSelection}
      />

      {/* Listas cortas y fijas, no son filtros: el estándar permite omitir el buscador. */}
      {operation.formats && (
        <div className="format-field">
          <label className="field-label" htmlFor="extension">
            Convertir a
          </label>
          <Select
            id="extension"
            value={processor.extension}
            options={operation.formats}
            onChange={processor.setExtension}
            disabled={busy}
            searchable={false}
          />
        </div>
      )}

      {operation.canResize && (
        <div className="format-field">
          <label className="field-label" htmlFor="max-side">
            Tamaño máximo
          </label>
          <Select
            id="max-side"
            value={processor.maxSide}
            options={maxSideOptions}
            onChange={processor.setMaxSide}
            disabled={busy}
            searchable={false}
          />
          <p className="field-hint">
            Reduce las imágenes más grandes a este lado mayor; es lo que más baja el peso.
          </p>
        </div>
      )}

      <div className="rename-field">
        <label className="check-label" htmlFor="rename-enabled">
          <input
            id="rename-enabled"
            type="checkbox"
            checked={processor.renameEnabled}
            onChange={(event) => processor.toggleRename(event.target.checked)}
            disabled={busy}
          />
          Cambiar el nombre del archivo
        </label>
        {processor.renameEnabled && (
          <>
            <label className="field-label" htmlFor="output-name">
              Nombre del resultado
            </label>
            <input
              id="output-name"
              value={processor.customName}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => processor.setCustomName(event.target.value)}
              disabled={busy}
            />
          </>
        )}
        <p className="field-hint" aria-live="polite">
          Se guardará como <strong>{processor.downloadName}</strong>
        </p>
      </div>

      <button className="submit-button" type="submit" disabled={busy}>
        {busy ? (
          <>
            <LoaderCircle size={18} className="spin" aria-hidden="true" /> Procesando…
          </>
        ) : (
          <>
            <ArrowDownToLine size={18} aria-hidden="true" /> Procesar y descargar
          </>
        )}
      </button>
    </form>
  );
}
