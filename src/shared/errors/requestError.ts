import { notify } from './toast';

/** Error propio de la app: su mensaje ya está escrito para el usuario. */
export class AppError extends Error {}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail?: string,
    readonly requestId?: string,
  ) {
    super(`HTTP ${status}`);
    this.name = 'HttpError';
  }
}

/** El cliente HTTP lo lanza cuando fetch no llega al servidor. */
export class NetworkError extends Error {}

/** Reconoce el error por su nombre: un DOMException no siempre hereda de Error entre entornos. */
export function hasErrorName(error: unknown, name: string): boolean {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === name;
}

const UNAVAILABLE = 'El servicio no está disponible. Inténtalo más tarde.';

const BY_STATUS: Record<number, string> = {
  401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para esta acción.',
  429: 'Hay demasiadas solicitudes. Espera un momento e inténtalo de nuevo.',
  502: UNAVAILABLE,
  503: UNAVAILABLE,
  504: UNAVAILABLE,
};

export function requestErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof NetworkError) {
    return 'No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.';
  }
  if (hasErrorName(error, 'TimeoutError')) {
    return 'La solicitud tardó demasiado. Inténtalo de nuevo.';
  }
  if (!(error instanceof HttpError)) return fallback;

  const fixed = BY_STATUS[error.status];
  if (fixed) return fixed;
  if (error.status >= 500) {
    const code = error.requestId ? ` Código: ${error.requestId}.` : '';
    return `El servidor no pudo completar la solicitud. Si continúa, avisa a soporte.${code}`;
  }
  if ([400, 409, 413, 422].includes(error.status) && error.detail) return error.detail;
  return fallback;
}

export function notifyRequestError(title: string, error: unknown, fallback: string): void {
  if (hasErrorName(error, 'AbortError')) return;
  notify.error(requestErrorMessage(error, fallback), { title, cause: error });
}
