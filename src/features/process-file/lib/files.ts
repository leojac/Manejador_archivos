/** Nombre de descarga: sin caracteres inválidos ni extensión previa. */
export function outputName(name: string, result: string): string {
  const safeName =
    name
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\.\w+$/, '') || 'resultado';
  return `${safeName}.${result.toLowerCase()}`;
}

export function formatMb(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const MAX_NAME_LENGTH = 120;

/** Nombre original sin ruta ni extensión, recortado al largo que acepta la API. */
export function baseName(filename: string): string {
  const name = filename.split(/[\\/]/).pop() ?? '';
  const withoutExtension = name.replace(/\.[^.]*$/, '').trim();
  return (withoutExtension || 'resultado').slice(0, MAX_NAME_LENGTH);
}
