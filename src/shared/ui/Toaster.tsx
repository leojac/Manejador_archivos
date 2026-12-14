import { Check, CircleCheck, CircleX, Copy, Info, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { dismiss, getToasts, subscribe, type Toast } from '@shared/errors';
import './toaster.css';

const DURATION_MS = 3000;
const EXIT_MS = 180;
const ICONS = { success: CircleCheck, info: Info, warning: TriangleAlert, error: CircleX };

/** Copia también en sitios servidos por HTTP, donde no existe navigator.clipboard. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }
}

function ToastItem({ toast }: { toast: Toast }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const remaining = useRef(DURATION_MS);
  const paused = hovered || focused;
  const Icon = ICONS[toast.type];

  useEffect(() => {
    if (paused || leaving) return;
    const start = Date.now();
    const timer = setTimeout(() => setLeaving(true), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - start;
    };
  }, [paused, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => dismiss(toast.id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving, toast.id]);

  async function handleCopy() {
    setCopied(await copyText(`${toast.title}\n${toast.message}`));
  }

  return (
    <div
      className={`toast toast--${toast.type}`}
      data-leaving={leaving || undefined}
      role={toast.type === 'error' ? 'alert' : 'status'}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Solo el foco de teclado pausa; un clic no debe dejar el aviso fijo.
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <Icon className="toast__icon" size={20} />
      <div className="toast__body">
        <p className="toast__title">{toast.title}</p>
        <p className="toast__message">{toast.message}</p>
      </div>
      <button
        type="button"
        className="toast__button"
        aria-label={copied ? 'Copiado' : 'Copiar aviso'}
        onClick={handleCopy}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <button
        type="button"
        className="toast__button"
        aria-label="Cerrar aviso"
        onClick={() => setLeaving(true)}
      >
        <X size={16} />
      </button>
    </div>
  );
}

/** Se monta una sola vez, en app/. */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getToasts, getToasts);

  return (
    <section className="toaster" aria-label="Notificaciones" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={`${toast.id}|${toast.version}`} toast={toast} />
      ))}
    </section>
  );
}
