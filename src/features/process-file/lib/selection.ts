import { formatMb } from './files';

/** Las mismas que acepta la API; lo demás de la carpeta se deja fuera antes de subir. */
export const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.bmp', '.tif', '.tiff', '.webp'];
/** El servidor no acepta más archivos en una sola petición. */
export const MAX_FOLDER_FILES = 1000;

export interface FolderEntry {
  file: File;
  /** Ruta dentro de la carpeta elegida, con `/`: `viaje/playa/foto.jpg`. */
  path: string;
}

export type Selection =
  | { kind: 'file'; file: File }
  | { kind: 'folder'; name: string; entries: FolderEntry[]; skipped: number };

export function extensionOf(filename: string): string {
  const match = /\.[^./\\]+$/.exec(filename);
  return match ? match[0].toLowerCase() : '';
}

export function isImage(filename: string): boolean {
  return IMAGE_EXTENSIONS.includes(extensionOf(filename));
}

/** Arma la selección de carpeta a partir de archivos con su ruta relativa. */
export function folderSelection(files: FolderEntry[]): Selection {
  const entries = files.filter((entry) => isImage(entry.path));
  const name = files[0]?.path.split('/')[0] || 'carpeta';
  return { kind: 'folder', name, entries, skipped: files.length - entries.length };
}

/** Archivos de un `<input webkitdirectory>`: cada uno trae su `webkitRelativePath`. */
export function entriesFromInput(files: FileList | File[]): FolderEntry[] {
  return Array.from(files, (file) => ({ file, path: file.webkitRelativePath || file.name }));
}

export function selectionName(selection: Selection): string {
  return selection.kind === 'file' ? selection.file.name : selection.name;
}

export function selectionSize(selection: Selection): number {
  return selection.kind === 'file'
    ? selection.file.size
    : selection.entries.reduce((total, entry) => total + entry.file.size, 0);
}

export function describeSelection(selection: Selection): string {
  if (selection.kind === 'file') return formatMb(selection.file.size);
  const count = selection.entries.length;
  const images = `${count} ${count === 1 ? 'imagen' : 'imágenes'} · ${formatMb(selectionSize(selection))}`;
  return selection.skipped ? `${images} · ${selection.skipped} sin usar (no son imágenes)` : images;
}

/** Devuelve el mensaje a mostrar junto al campo, o `null` si la selección es válida. */
export function validateSelection(selection: Selection | null, maxUploadMb: number): string | null {
  if (!selection) return 'Selecciona un archivo para continuar.';
  if (selection.kind === 'folder') {
    if (!selection.entries.length) {
      return 'La carpeta no tiene imágenes compatibles (JPG, PNG, WebP, BMP o TIFF).';
    }
    if (selection.entries.length > MAX_FOLDER_FILES) {
      return `La carpeta tiene ${selection.entries.length} imágenes y el máximo es ${MAX_FOLDER_FILES}. Divídela en partes.`;
    }
  }
  const size = selectionSize(selection);
  if (size > maxUploadMb * 1024 * 1024) {
    const what = selection.kind === 'file' ? 'El archivo pesa' : 'La carpeta pesa';
    return `${what} ${formatMb(size)} y el máximo es ${maxUploadMb} MB.`;
  }
  return null;
}

/** Extensión con la que el servidor entrega una imagen optimizada. */
export function optimizedExtension(filename: string): string {
  const extension = extensionOf(filename);
  return ['.jpg', '.jpeg', '.png', '.webp'].includes(extension) ? extension.slice(1) : 'jpg';
}

function readAll(reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> {
  // readEntries entrega por tandas (100 en Chrome): se llama hasta que devuelve una vacía.
  return new Promise((resolve, reject) => {
    const all: FileSystemEntry[] = [];
    const next = () =>
      reader.readEntries((batch) => {
        if (!batch.length) return resolve(all);
        all.push(...batch);
        next();
      }, reject);
    next();
  });
}

async function walk(entry: FileSystemEntry, path: string, out: FolderEntry[]): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    );
    out.push({ file, path });
    return;
  }
  const children = await readAll((entry as FileSystemDirectoryEntry).createReader());
  for (const child of children) await walk(child, `${path}/${child.name}`, out);
}

/** Recorre una carpeta arrastrada y devuelve todos sus archivos con su ruta relativa. */
export async function entriesFromDroppedFolder(folder: FileSystemEntry): Promise<FolderEntry[]> {
  const out: FolderEntry[] = [];
  await walk(folder, folder.name, out);
  return out;
}
