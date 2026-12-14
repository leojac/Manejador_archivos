import { apiBaseUrl } from '@shared/config/env';
import { requestBlob } from './http';

// El servidor puede tardar hasta su propio límite por operación (120 s por defecto).
const OPERATION_TIMEOUT_MS = 130_000;

export function submitFile(endpoint: string, form: FormData, signal?: AbortSignal): Promise<Blob> {
  return requestBlob(`${apiBaseUrl}/api/v1/files/${endpoint}`, {
    method: 'POST',
    body: form,
    signal,
    timeoutMs: OPERATION_TIMEOUT_MS,
  });
}
