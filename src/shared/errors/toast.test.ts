import { afterEach, describe, expect, it, vi } from 'vitest';
import { dismiss, getToasts, notify, subscribe } from './toast';

afterEach(() => {
  getToasts().forEach((toast) => dismiss(toast.id));
  vi.restoreAllMocks();
});

describe('notify', () => {
  it('muestra el aviso y avisa a los suscriptores', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);
    notify.success('Guardado', { title: 'Listo' });
    expect(getToasts()).toHaveLength(1);
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });

  it('un aviso repetido no se duplica: se reinicia', () => {
    notify.info('Mismo texto', { title: 'Info' });
    const first = getToasts()[0]?.version;
    notify.info('Mismo texto', { title: 'Info' });
    expect(getToasts()).toHaveLength(1);
    expect(getToasts()[0]?.version).not.toBe(first);
  });

  it('muestra como máximo tres avisos', () => {
    for (let i = 0; i < 5; i += 1) notify.info(`aviso ${i}`, { title: 'Info' });
    expect(getToasts()).toHaveLength(3);
  });

  it('registra el error original en consola una sola vez, con su título', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const cause = new Error('original');
    notify.error('Algo falló', { title: 'No se pudo', cause });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('Error: No se pudo', cause);
  });

  it('un aviso de advertencia usa el prefijo Aviso', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    notify.warning('Cuidado', { title: 'Ojo', cause: 'x' });
    expect(spy).toHaveBeenCalledWith('Aviso: Ojo', 'x');
  });
});
