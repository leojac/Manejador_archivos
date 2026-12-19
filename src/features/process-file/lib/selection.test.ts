import { describe, expect, it } from 'vitest';
import {
  MAX_FOLDER_FILES,
  folderSelection,
  optimizedExtension,
  validateSelection,
  type FolderEntry,
} from './selection';

const entry = (path: string, size = 1): FolderEntry => ({
  path,
  file: new File([new Uint8Array(size)], path.split('/').pop() ?? path),
});

describe('folderSelection', () => {
  it('toma el nombre de la carpeta y deja fuera lo que no es imagen', () => {
    const selection = folderSelection([
      entry('viaje/a.JPG'),
      entry('viaje/sub/b.tiff'),
      entry('viaje/x.gif'),
    ]);
    expect(selection).toMatchObject({ kind: 'folder', name: 'viaje', skipped: 1 });
    expect(selection.kind === 'folder' && selection.entries.map((item) => item.path)).toEqual([
      'viaje/a.JPG',
      'viaje/sub/b.tiff',
    ]);
  });
});

describe('validateSelection', () => {
  it('pide algo si no hay selección', () => {
    expect(validateSelection(null, 100)).toBe('Selecciona un archivo para continuar.');
  });

  it('rechaza un archivo más grande que el límite configurado', () => {
    const big = new File([new Uint8Array(2 * 1024 * 1024)], 'grande.zip');
    expect(validateSelection({ kind: 'file', file: big }, 1)).toContain('el máximo es 1 MB');
  });

  it('acepta un archivo dentro del límite', () => {
    expect(validateSelection({ kind: 'file', file: new File(['x'], 'a.png') }, 100)).toBeNull();
  });

  it('suma el peso de toda la carpeta', () => {
    const selection = folderSelection([entry('f/a.png', 700_000), entry('f/b.png', 700_000)]);
    expect(validateSelection(selection, 1)).toContain('La carpeta pesa');
  });

  it('rechaza una carpeta sin imágenes o con demasiadas', () => {
    expect(validateSelection(folderSelection([entry('f/a.txt')]), 100)).toContain(
      'no tiene imágenes',
    );
    const many = Array.from({ length: MAX_FOLDER_FILES + 1 }, (_, i) => entry(`f/${i}.png`));
    expect(validateSelection(folderSelection(many), 100)).toContain('Divídela');
  });
});

describe('optimizedExtension', () => {
  it.each([
    ['a.png', 'png'],
    ['a.JPEG', 'jpeg'],
    ['a.webp', 'webp'],
    ['a.bmp', 'jpg'],
    ['a.tif', 'jpg'],
  ])('%s → %s', (name, expected) => expect(optimizedExtension(name)).toBe(expected));
});
