import { hasErrorName, HttpError, NetworkError } from '@shared/errors';

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

async function send(url: string, options: RequestOptions): Promise<Response> {
  const { timeoutMs = 15_000, signal, ...init } = options;
  const timeout = AbortSignal.timeout(timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    // Cancelación y tiempo agotado conservan su nombre; lo demás es falta de conexión.
    if (hasErrorName(error, 'AbortError') || hasErrorName(error, 'TimeoutError')) throw error;
    throw new NetworkError('Sin conexión con el servidor', { cause: error });
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { detail?: unknown } | null;
    throw new HttpError(
      response.status,
      typeof body?.detail === 'string' ? body.detail : undefined,
      response.headers.get('X-Request-ID') ?? undefined,
    );
  }
  return response;
}

export async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const response = await send(url, options);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

/** Para respuestas que son un archivo (la API devuelve el resultado en el cuerpo). */
export async function requestBlob(url: string, options: RequestOptions = {}): Promise<Blob> {
  return (await send(url, options)).blob();
}
