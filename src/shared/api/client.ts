import { apiBaseUrl } from '@shared/config/env';

export async function submitFile(endpoint: string, form: FormData): Promise<Blob> {
  const response = await fetch(`${apiBaseUrl}/api/v1/files/${endpoint}`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    let message = `El servidor respondió ${response.status}.`;
    try {
      const body: unknown = await response.json();
      if (typeof body === 'object' && body !== null && 'detail' in body) {
        const detail = body.detail;
        if (typeof detail === 'string') message = detail;
      }
    } catch {
      // Mantiene el mensaje HTTP si el servidor no respondió JSON.
    }
    throw new Error(message);
  }
  return response.blob();
}
