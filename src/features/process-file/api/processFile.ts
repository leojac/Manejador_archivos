import type { OperationOption } from '@entities/file-operation';
import { submitFile } from '@shared/api';
import type { Selection } from '../lib/selection';

interface ProcessFileInput {
  operation: OperationOption;
  selection: Selection;
  name: string;
  extension: string;
  maxSide: string;
  signal?: AbortSignal;
}

export async function processFile({
  operation,
  selection,
  name,
  extension,
  maxSide,
  signal,
}: ProcessFileInput): Promise<Blob> {
  const form = new FormData();
  if (selection.kind === 'file') {
    form.append('file', selection.file);
  } else {
    // El nombre de cada parte es su ruta relativa: así el servidor rehace las subcarpetas.
    for (const { file, path } of selection.entries) form.append('files', file, path);
  }
  form.append('name', name);
  if (operation.formats) form.append('extension', extension);
  if (operation.canResize && maxSide) form.append('max_side', maxSide);
  return submitFile(operation.endpoint, form, signal);
}
