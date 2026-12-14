import { FileArchive, Monitor, Moon, Sun } from 'lucide-react';
import { FileProcessor } from '@features/process-file';
import { useTheme, type ThemeMode } from '@shared/theme';

const themeOptions: { id: ThemeMode; label: string; text: string; Icon: typeof Sun }[] = [
  { id: 'system', label: 'Seguir sistema', text: 'Sistema', Icon: Monitor },
  { id: 'light', label: 'Tema claro', text: 'Claro', Icon: Sun },
  { id: 'dark', label: 'Tema oscuro', text: 'Oscuro', Icon: Moon },
];

export function HomePage() {
  const [theme, setTheme] = useTheme();
  const baseHref = import.meta.env.BASE_URL;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href={baseHref} aria-label="Manejador de archivos, inicio">
          <span className="brand-mark">
            <FileArchive size={19} aria-hidden="true" />
          </span>
          <span>
            Manejador<span className="brand-light">.</span>
          </span>
        </a>
        <div className="theme-picker" role="group" aria-label="Apariencia">
          {themeOptions.map(({ id, label, text, Icon }) => (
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
              <span className="theme-button-label">{text}</span>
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
