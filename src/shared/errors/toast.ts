export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: string;
  /** Cambia cuando el aviso se repite, para reiniciar su tiempo. */
  version: number;
  type: ToastType;
  title: string;
  message: string;
}

export interface NotifyOptions {
  title: string;
  /** Error original: va a consola, nunca a la pantalla. */
  cause?: unknown;
}

const MAX_VISIBLE = 3;
const listeners = new Set<() => void>();
let toasts: readonly Toast[] = [];
let version = 0;

function emit(next: readonly Toast[]): void {
  toasts = next;
  listeners.forEach((listener) => listener());
}

function show(type: ToastType, message: string, { title, cause }: NotifyOptions): void {
  if (cause !== undefined && type === 'error') console.error(`Error: ${title}`, cause);
  if (cause !== undefined && type === 'warning') console.warn(`Aviso: ${title}`, cause);

  const id = `${type}|${title}|${message}`;
  version += 1;
  const others = toasts.filter((toast) => toast.id !== id);
  emit([...others, { id, version, type, title, message }].slice(-MAX_VISIBLE));
}

export function dismiss(id: string): void {
  emit(toasts.filter((toast) => toast.id !== id));
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToasts(): readonly Toast[] {
  return toasts;
}

export const notify = {
  success: (message: string, options: NotifyOptions) => show('success', message, options),
  info: (message: string, options: NotifyOptions) => show('info', message, options),
  warning: (message: string, options: NotifyOptions) => show('warning', message, options),
  error: (message: string, options: NotifyOptions) => show('error', message, options),
};
