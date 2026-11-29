import type { OperationOption } from '@entities/file-operation';
import { submitFile } from '@shared/api';

interface ProcessFileInput {
  operation: OperationOption;
  file: File;
  name: string;
  extension: string;
}

export async function processFile({
  operation,
  file,
  name,
  extension,
}: ProcessFileInput): Promise<Blob> {
  const form = new FormData();
  form.append('file', file);
  form.append('name', name);
  if (operation.needsExtension) form.append('extension', extension);
  return submitFile(operation.endpoint, form);
}
