import { useState, type DragEvent } from 'react';
import { FolderOpen, Upload } from 'lucide-react';
import {
  describeSelection,
  entriesFromDroppedFolder,
  entriesFromInput,
  folderSelection,
  selectionName,
  type Selection,
} from '../lib/selection';

export interface DropZoneProps {
  /** `folder`: se elige una carpeta, o un ZIP como alternativa. */
  input: 'file' | 'folder';
  accept: string;
  selection: Selection | null;
  error: string | null;
  disabled: boolean;
  maxUploadMb: number;
  onSelect: (selection: Selection | undefined) => void;
}

// `webkitdirectory` no está en los tipos de React, pero todos los navegadores actuales lo soportan.
const folderAttributes = { webkitdirectory: '', directory: '' } as Record<string, string>;

function fileSelection(file: File | undefined): Selection | undefined {
  return file ? { kind: 'file', file } : undefined;
}

export function DropZone({
  input,
  accept,
  selection,
  error,
  disabled,
  maxUploadMb,
  onSelect,
}: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const isFolder = input === 'folder';
  const kind = accept.includes('zip') ? 'un archivo ZIP' : 'un archivo compatible';

  async function handleDrop(event: DragEvent<HTMLLabelElement>): Promise<void> {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const entry = event.dataTransfer.items?.[0]?.webkitGetAsEntry?.();
    if (isFolder && entry?.isDirectory) {
      onSelect(folderSelection(await entriesFromDroppedFolder(entry)));
      return;
    }
    onSelect(fileSelection(event.dataTransfer.files[0]));
  }

  const title = selection
    ? selectionName(selection)
    : isFolder
      ? 'Elige una carpeta con imágenes'
      : 'Elige un archivo para subir';
  const hint = selection
    ? describeSelection(selection)
    : isFolder
      ? `Arrástrala aquí o búscala · máximo ${maxUploadMb} MB en total`
      : `Selecciona ${kind} · máximo ${maxUploadMb} MB`;

  return (
    <>
      <label
        className={`drop-zone${dragging ? ' is-dragging' : ''}`}
        htmlFor={isFolder ? 'folder-upload' : 'file-upload'}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => void handleDrop(event)}
      >
        <span className="upload-icon">
          {isFolder ? (
            <FolderOpen size={22} aria-hidden="true" />
          ) : (
            <Upload size={22} aria-hidden="true" />
          )}
        </span>
        <strong>{title}</strong>
        <span>{hint}</span>
        <span className="browse-button">{isFolder ? 'Buscar carpeta' : 'Buscar archivo'}</span>
        {isFolder ? (
          <input
            id="folder-upload"
            type="file"
            multiple
            {...folderAttributes}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'file-error' : undefined}
            onChange={(event) => {
              const files = event.target.files;
              if (files?.length) onSelect(folderSelection(entriesFromInput(files)));
            }}
          />
        ) : (
          <input
            id="file-upload"
            type="file"
            accept={accept}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'file-error' : undefined}
            onChange={(event) => onSelect(fileSelection(event.target.files?.[0]))}
          />
        )}
      </label>
      {isFolder && (
        // El ZIP sigue disponible para quien ya lo tiene armado.
        <label className="zip-alternative" htmlFor="zip-upload">
          ¿Ya la tienes en un ZIP? Súbelo aquí
          <input
            id="zip-upload"
            type="file"
            accept={accept}
            disabled={disabled}
            onChange={(event) => onSelect(fileSelection(event.target.files?.[0]))}
          />
        </label>
      )}
      {error && (
        <p className="field-error" id="file-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
