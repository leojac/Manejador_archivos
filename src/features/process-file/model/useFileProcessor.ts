import { useEffect, useRef, useState } from 'react';
import type { OperationId } from '@entities/file-operation';
import { maxUploadMb } from '@shared/config/env';
import { notify, notifyRequestError } from '@shared/errors';
import { processFile } from '../api/processFile';
import { baseName, outputName, saveBlob, validateFile } from '../lib/files';
import { operations } from './operations';

export type ProcessStatus = { status: 'idle' } | { status: 'loading' };

const FAILURE_TITLE = 'No se pudo procesar el archivo';
const FAILURE_FALLBACK =
  'No se pudo procesar el archivo. Revisa que sea el correcto e inténtalo de nuevo.';

export function useFileProcessor() {
  const [operationId, setOperationId] = useState<OperationId>('compress-image');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [renameEnabled, setRenameEnabled] = useState(false);
  const [customName, setCustomName] = useState('');
  const [extension, setExtension] = useState('.png');
  const [process, setProcess] = useState<ProcessStatus>({ status: 'idle' });
  const controller = useRef<AbortController | null>(null);

  const operation = operations.find((item) => item.id === operationId) ?? operations[0];
  const busy = process.status === 'loading';

  // Por defecto el resultado conserva el nombre del archivo elegido; solo cambia si la persona lo pide.
  const originalName = file ? baseName(file.name) : 'resultado';
  const name = renameEnabled ? customName.trim() || originalName : originalName;
  const resultExtension = operation.needsExtension ? extension.slice(1) : operation.result;
  const downloadName = outputName(name, resultExtension);

  // Si la persona sale de la pantalla, la petición en curso se cancela.
  useEffect(() => () => controller.current?.abort(), []);

  function chooseFile(next: File | undefined): void {
    if (!next) return;
    setFile(next);
    setFileError(validateFile(next, maxUploadMb));
  }

  function toggleRename(enabled: boolean): void {
    setRenameEnabled(enabled);
    if (enabled) setCustomName(originalName);
  }

  function chooseOperation(value: string): void {
    const next = operations.find((item) => item.id === value);
    if (!next) return;
    setOperationId(next.id);
    setFile(null);
    setFileError(null);
  }

  async function submit(): Promise<void> {
    const problem = validateFile(file, maxUploadMb);
    if (problem || !file) {
      setFileError(problem);
      return;
    }
    controller.current = new AbortController();
    setProcess({ status: 'loading' });
    try {
      const blob = await processFile({
        operation,
        file,
        name,
        extension,
        signal: controller.current.signal,
      });
      saveBlob(blob, downloadName);
      notify.success(`Descarga iniciada: ${downloadName}`, { title: 'Listo' });
    } catch (error) {
      notifyRequestError(FAILURE_TITLE, error, FAILURE_FALLBACK);
    } finally {
      setProcess({ status: 'idle' });
    }
  }

  return {
    operation,
    file,
    fileError,
    renameEnabled,
    customName,
    downloadName,
    extension,
    busy,
    maxUploadMb,
    setCustomName,
    toggleRename,
    setExtension,
    chooseFile,
    chooseOperation,
    submit,
  };
}
