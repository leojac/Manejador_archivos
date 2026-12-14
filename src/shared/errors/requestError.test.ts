import { describe, expect, it } from 'vitest';

import { AppError, HttpError, NetworkError, requestErrorMessage } from './requestError';

const fallback = 'respaldo';

describe('requestErrorMessage', () => {
  it.each([
    [new HttpError(401), 'Tu sesión expiró'],
    [new HttpError(403), 'No tienes permiso'],
    [new HttpError(429), 'demasiadas solicitudes'],
    [new HttpError(503), 'no está disponible'],
    [new HttpError(500, 'SELECT * FROM x'), 'no pudo completar'],
    [new HttpError(409, 'La clave ya existe.'), 'La clave ya existe.'],
    [new HttpError(413, 'El archivo supera el límite de 100 MB.'), 'supera el límite'],
    [new HttpError(404, 'detalle interno'), fallback],
    [new NetworkError(), 'No hay conexión'],
    [new DOMException('', 'TimeoutError'), 'tardó demasiado'],
    [new AppError('El archivo no tiene filas.'), 'El archivo no tiene filas.'],
    [new TypeError('Cannot read properties of undefined'), fallback],
  ])('traduce %o', (error, expected) => {
    expect(requestErrorMessage(error, fallback)).toContain(expected);
  });
});
