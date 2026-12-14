import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError, NetworkError } from '@shared/errors';
import { request, requestBlob } from './http';

function mockFetch(response: Response | Error): ReturnType<typeof vi.fn> {
  const fn = vi.fn(() =>
    response instanceof Response ? Promise.resolve(response) : Promise.reject(response),
  );
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
  it('devuelve el JSON de una respuesta correcta', async () => {
    mockFetch(Response.json({ status: 'ok' }));
    await expect(request('/health')).resolves.toEqual({ status: 'ok' });
  });

  it('devuelve undefined con 204', async () => {
    mockFetch(new Response(null, { status: 204 }));
    await expect(request('/x')).resolves.toBeUndefined();
  });

  it('lanza HttpError con el detail y el X-Request-ID del servidor', async () => {
    mockFetch(
      Response.json(
        { detail: 'Ya existe.', request_id: 'abc' },
        { status: 409, headers: { 'X-Request-ID': 'abc123' } },
      ),
    );
    const error = await request('/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ status: 409, detail: 'Ya existe.', requestId: 'abc123' });
  });

  it('ignora un detail que no sea texto (por ejemplo, el 422 por defecto de FastAPI)', async () => {
    mockFetch(Response.json({ detail: [{ loc: ['body'] }] }, { status: 422 }));
    const error = await request('/x').catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 422, detail: undefined });
  });

  it('tolera una respuesta de error que no es JSON', async () => {
    mockFetch(new Response('<html>Bad gateway</html>', { status: 502 }));
    await expect(request('/x')).rejects.toMatchObject({ status: 502, detail: undefined });
  });

  it('convierte un fallo de red en NetworkError', async () => {
    mockFetch(new TypeError('Failed to fetch'));
    await expect(request('/x')).rejects.toBeInstanceOf(NetworkError);
  });

  it('conserva la cancelación y el tiempo agotado tal cual', async () => {
    const abort = new DOMException('cancelado', 'AbortError');
    mockFetch(abort);
    await expect(request('/x')).rejects.toBe(abort);

    const timeout = new DOMException('tarde', 'TimeoutError');
    mockFetch(timeout);
    await expect(request('/x')).rejects.toBe(timeout);
  });

  it('envía la señal de cancelación de quien llama', async () => {
    const fn = mockFetch(Response.json({}));
    const controller = new AbortController();
    await request('/x', { signal: controller.signal });
    const init = fn.mock.calls[0]?.[1] as RequestInit;
    controller.abort();
    expect(init.signal?.aborted).toBe(true);
  });
});

describe('requestBlob', () => {
  it('devuelve el archivo de la respuesta', async () => {
    mockFetch(new Response('contenido', { headers: { 'Content-Type': 'text/plain' } }));
    const blob = await requestBlob('/archivo');
    await expect(blob.text()).resolves.toBe('contenido');
  });
});
