import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowDownToLine,
  FileArchive,
  FileImage,
  FileText,
  LoaderCircle,
  Upload,
} from 'lucide-react';
import type { OperationId, SubmissionState } from '@entities/file-operation';
import { processFile } from '../api/processFile';
import { operations } from '../model/operations';

const initialState: SubmissionState = { status: 'idle' };

function outputName(name: string, result: string): string {
  const safeName =
    name
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\.\w+$/, '') || 'resultado';
  return `${safeName}.${result.toLowerCase()}`;
}

export function FileProcessor() {
  const [operationId, setOperationId] = useState<OperationId>('compress-image');
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('resultado');
  const [extension, setExtension] = useState('.png');
  const [state, setState] = useState<SubmissionState>(initialState);
  const [dragging, setDragging] = useState(false);
  const operation = operations.find((item) => item.id === operationId) ?? operations[0];
  const FileIcon = operation.accept.includes('zip')
    ? FileArchive
    : operation.id === 'word-to-pdf'
      ? FileText
      : FileImage;
  const busy = state.status === 'loading';

  useEffect(() => {
    if (state.status !== 'error' && state.status !== 'success') return;
    const timeout = window.setTimeout(() => setState(initialState), 4000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  function acceptFile(nextFile: File | undefined): void {
    if (!nextFile) return;
    setFile(nextFile);
    setState(initialState);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    acceptFile(event.dataTransfer.files[0]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!file) {
      setState({ status: 'error', message: 'Selecciona un archivo para continuar.' });
      return;
    }
    setState({ status: 'loading' });
    try {
      const blob = await processFile({ operation, file, name, extension });
      const downloadName = outputName(
        name,
        operation.needsExtension ? extension.slice(1) : operation.result,
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setState({ status: 'success', filename: downloadName });
    } catch (error) {
      setState({
        status: 'error',
        message: error instanceof Error ? error.message : 'No se pudo procesar el archivo.',
      });
    }
  }

  function chooseOperation(value: string): void {
    const next = operations.find((item) => item.id === value);
    if (!next) return;
    setOperationId(next.id);
    setFile(null);
    setState(initialState);
  }

  return (
    <form className="processor-card" onSubmit={handleSubmit}>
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
      <select
        id="operation"
        value={operationId}
        onChange={(event) => chooseOperation(event.target.value)}
        disabled={busy}
      >
        {operations.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
      <p className="field-hint">{operation.description}</p>

      <label
        className={`drop-zone${dragging ? ' is-dragging' : ''}`}
        htmlFor="file-upload"
        onDragEnter={(event) => {
          event.preventDefault();
          if (!busy) setDragging(true);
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
        <span>
          {file
            ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
            : operation.accept.includes('zip')
              ? 'Selecciona un archivo ZIP · máximo 100 MB'
              : 'Selecciona un archivo compatible · máximo 100 MB'}
        </span>
        <span className="browse-button">Buscar archivo</span>
        <input
          id="file-upload"
          type="file"
          accept={operation.accept}
          disabled={busy}
          onChange={(event) => {
            acceptFile(event.target.files?.[0]);
          }}
        />
      </label>

      <div className="form-row">
        <div className="grow-field">
          <label className="field-label" htmlFor="output-name">
            Nombre del resultado
          </label>
          <input
            id="output-name"
            value={name}
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
            disabled={busy}
          />
        </div>
        {operation.needsExtension && (
          <div>
            <label className="field-label" htmlFor="extension">
              Formato
            </label>
            <select
              id="extension"
              value={extension}
              onChange={(event) => setExtension(event.target.value)}
              disabled={busy}
            >
              <option value=".png">PNG</option>
              <option value=".jpg">JPG</option>
              <option value=".ico">ICO</option>
            </select>
          </div>
        )}
      </div>

      {(state.status === 'error' || state.status === 'success') && (
        <div
          className={`toast ${state.status}`}
          role={state.status === 'error' ? 'alert' : 'status'}
        >
          {state.status === 'error' ? state.message : `Descarga iniciada: ${state.filename}`}
        </div>
      )}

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
