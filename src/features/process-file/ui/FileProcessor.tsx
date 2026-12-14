import type { FormEvent } from 'react';
import { ArrowDownToLine, FileArchive, FileImage, FileText, LoaderCircle } from 'lucide-react';
import { MAX_NAME_LENGTH } from '../lib/files';
import { Select } from '@shared/ui';
import { operations } from '../model/operations';
import { useFileProcessor } from '../model/useFileProcessor';
import { DropZone } from './DropZone';

const operationOptions = operations.map(({ id, label }) => ({ value: id, label }));
// Cuatro opciones fijas, no es un filtro: el estándar permite omitir el buscador.
const formatOptions = [
  { value: '.png', label: 'PNG' },
  { value: '.jpg', label: 'JPG' },
  { value: '.webp', label: 'WEBP' },
  { value: '.ico', label: 'ICO' },
];

export function FileProcessor() {
  const processor = useFileProcessor();
  const { operation, busy } = processor;
  const FileIcon = operation.accept.includes('zip')
    ? FileArchive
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
        accept={operation.accept}
        file={processor.file}
        error={processor.fileError}
        disabled={busy}
        maxUploadMb={processor.maxUploadMb}
        onFile={processor.chooseFile}
      />

      {operation.needsExtension && (
        <div className="format-field">
          <label className="field-label" htmlFor="extension">
            Convertir a
          </label>
          <Select
            id="extension"
            value={processor.extension}
            options={formatOptions}
            onChange={processor.setExtension}
            disabled={busy}
            searchable={false}
          />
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
