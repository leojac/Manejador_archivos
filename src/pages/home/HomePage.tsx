import { useEffect, useState } from 'react';
import { FileArchive, Monitor, Moon, Sun } from 'lucide-react';
import { FileProcessor } from '@features/process-file';

type ThemeMode = 'system' | 'light' | 'dark';

const themeOptions: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { id: 'system', label: 'Seguir sistema', Icon: Monitor },
  { id: 'light', label: 'Tema claro', Icon: Sun },
  { id: 'dark', label: 'Tema oscuro', Icon: Moon },
];

function storedTheme(): ThemeMode {
  try {
    const value = window.localStorage.getItem('manejador-theme');
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

export function HomePage() {
  const [theme, setTheme] = useState<ThemeMode>(storedTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.dataset.theme = theme;

    try {
      if (theme === 'system') window.localStorage.removeItem('manejador-theme');
      else window.localStorage.setItem('manejador-theme', theme);
    } catch {
      // El tema sigue funcionando en memoria si el navegador bloquea storage.
    }
  }, [theme]);

  return (
    <main className="page-shell">
      <header className="topbar">
        <a
          className="brand"
          href={import.meta.env.BASE_URL}
          aria-label="Manejador de archivos, inicio"
        >
          <span className="brand-mark">
            <FileArchive size={19} aria-hidden="true" />
          </span>
          <span>
            Manejador<span className="brand-light">.</span>
          </span>
        </a>
        <div className="theme-picker" role="group" aria-label="Apariencia">
          {themeOptions.map(({ id, label, Icon }) => (
            <button
              className="theme-button"
              type="button"
              key={id}
              aria-label={label}
              aria-pressed={theme === id}
              title={label}
              onClick={() => setTheme(id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span className="theme-button-label">
                {id === 'system' ? 'Sistema' : id === 'light' ? 'Claro' : 'Oscuro'}
              </span>
            </button>
          ))}
        </div>
      </header>

      <section className="workspace" aria-labelledby="page-title">
        <div className="workspace-intro">
          <span className="eyebrow">MANEJADOR DE ARCHIVOS</span>
          <h1 id="page-title">Tus archivos, a tu manera</h1>
          <p>Elige una herramienta, carga tu archivo y descarga el resultado.</p>
        </div>
        <FileProcessor />
        <p className="privacy-note">
          Tus archivos se procesan en el servidor configurado y no se guardan en tu navegador.
        </p>
      </section>
    </main>
  );
}
