import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/** Envuelve cada página: un fallo de render no deja la app en blanco. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Error: falló la pantalla', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="status-page" role="alert">
        <h1>No se pudo mostrar la pantalla</h1>
        <p>Recarga la página. Si continúa, avisa a soporte.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </main>
    );
  }
}
