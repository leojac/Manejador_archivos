import { useState, type DragEvent } from 'react';
import { Upload } from 'lucide-react';
import { formatMb } from '../lib/files';

export interface DropZoneProps {
  accept: string;
  file: File | null;
  error: string | null;
  disabled: boolean;
  maxUploadMb: number;
  onFile: (file: File | undefined) => void;
}

export function DropZone({ accept, file, error, disabled, maxUploadMb, onFile }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const kind = accept.includes('zip') ? 'un archivo ZIP' : 'un archivo compatible';

  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onFile(event.dataTransfer.files[0]);
  }

  return (
    <>
      <label
        className={`drop-zone${dragging ? ' is-dragging' : ''}`}
        htmlFor="file-upload"
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <span className="upload-icon">
          <Upload size={22} aria-hidden="true" />
        </span>
        <strong>{file ? file.name : 'Elige un archivo para subir'}</strong>
        <span>{file ? formatMb(file.size) : `Selecciona ${kind} · máximo ${maxUploadMb} MB`}</span>
        <span className="browse-button">Buscar archivo</span>
        <input
          id="file-upload"
          type="file"
          accept={accept}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'file-error' : undefined}
          onChange={(event) => onFile(event.target.files?.[0])}
        />
      </label>
      {error && (
        <p className="field-error" id="file-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
