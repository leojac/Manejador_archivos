import { useEffect, useRef, useState } from 'react';
import type { OperationId, OperationOption } from '@entities/file-operation';
import { maxUploadMb } from '@shared/config/env';
import { notify, notifyRequestError } from '@shared/errors';
import { processFile } from '../api/processFile';
import { baseName, formatMb, outputName, saveBlob } from '../lib/files';
import {
  optimizedExtension,
  selectionName,
  selectionSize,
  validateSelection,
  type Selection,
} from '../lib/selection';
import { operations } from './operations';

export type ProcessStatus = { status: 'idle' } | { status: 'loading' };

const FAILURE_TITLE = 'No se pudo procesar el archivo';
const FAILURE_FALLBACK =
  'No se pudo procesar el archivo. Revisa que sea el correcto e inténtalo de nuevo.';

function resultExtension(
  operation: OperationOption,
  selection: Selection | null,
  extension: string,
): string {
  if (operation.resultFromFormat) return extension.slice(1);
  if (operation.result === 'original') {
    return selection?.kind === 'file' ? optimizedExtension(selection.file.name) : 'jpg';
  }
  return operation.result;
}

function savings(before: number, after: number): string {
  const saved = before > 0 ? Math.round((1 - after / before) * 100) : 0;
  const change = saved > 0 ? `${saved}% menos` : 'sin reducción';
  return `${formatMb(before)} → ${formatMb(after)} (${change})`;
}

export function useFileProcessor() {
  const [operationId, setOperationId] = useState<OperationId>('compress-image');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [renameEnabled, setRenameEnabled] = useState(false);
  const [customName, setCustomName] = useState('');
  const [extension, setExtension] = useState('.png');
  const [maxSide, setMaxSide] = useState('');
  const [process, setProcess] = useState<ProcessStatus>({ status: 'idle' });
  const controller = useRef<AbortController | null>(null);

  const operation = operations.find((item) => item.id === operationId) ?? operations[0];
  const busy = process.status === 'loading';

  // Por defecto el resultado conserva el nombre de lo elegido; solo cambia si la persona lo pide.
  const originalName = selection ? baseName(selectionName(selection)) : 'resultado';
  const name = renameEnabled ? customName.trim() || originalName : originalName;
  const downloadName = outputName(name, resultExtension(operation, selection, extension));

  // Si la persona sale de la pantalla, la petición en curso se cancela.
  useEffect(() => () => controller.current?.abort(), []);

  function chooseSelection(next: Selection | undefined): void {
    if (!next) return;
    setSelection(next);
    setFileError(validateSelection(next, maxUploadMb));
  }

  function toggleRename(enabled: boolean): void {
    setRenameEnabled(enabled);
    if (enabled) setCustomName(originalName);
  }

  function chooseOperation(value: string): void {
    const next = operations.find((item) => item.id === value);
    if (!next) return;
    setOperationId(next.id);
    if (next.input !== operation.input || next.accept !== operation.accept) {
      setSelection(null);
      setFileError(null);
    }
    // Cada operación tiene sus formatos: si el elegido no está, se toma el primero.
    if (next.formats && !next.formats.some((format) => format.value === extension)) {
      setExtension(next.formats[0].value);
    }
  }

  async function submit(): Promise<void> {
    const problem = validateSelection(selection, maxUploadMb);
    if (problem || !selection) {
      setFileError(problem);
      return;
    }
    controller.current = new AbortController();
    setProcess({ status: 'loading' });
    try {
      const blob = await processFile({
        operation,
        selection,
        name,
        extension,
        maxSide,
        signal: controller.current.signal,
      });
      saveBlob(blob, downloadName);
      const detail = operation.reportsSavings
        ? `${downloadName} · ${savings(selectionSize(selection), blob.size)}`
        : downloadName;
      notify.success(`Descarga iniciada: ${detail}`, { title: 'Listo' });
    } catch (error) {
      notifyRequestError(FAILURE_TITLE, error, FAILURE_FALLBACK);
    } finally {
      setProcess({ status: 'idle' });
    }
  }

  return {
    operation,
    selection,
    fileError,
    renameEnabled,
    customName,
    downloadName,
    extension,
    maxSide,
    busy,
    maxUploadMb,
    setCustomName,
    toggleRename,
    setExtension,
    setMaxSide,
    chooseSelection,
    chooseOperation,
    submit,
  };
}
