import { describe, expect, it } from 'vitest';
import { baseName, formatMb, outputName, validateFile, MAX_NAME_LENGTH } from './files';

describe('outputName', () => {
  it.each([
    ['foto', 'JPG', 'foto.jpg'],
    ['  mi/foto:1.png ', 'webp', 'mi-foto-1.webp'],
    ['', 'PDF', 'resultado.pdf'],
    ['informe.docx', 'PDF', 'informe.pdf'],
  ])('%o + %s → %s', (name, result, expected) => {
    expect(outputName(name, result)).toBe(expected);
  });
});

describe('validateFile', () => {
  it('pide un archivo si no hay', () => {
    expect(validateFile(null, 100)).toBe('Selecciona un archivo para continuar.');
  });

  it('rechaza un archivo más grande que el límite configurado', () => {
    const big = new File([new Uint8Array(2 * 1024 * 1024)], 'grande.zip');
    expect(validateFile(big, 1)).toContain('el máximo es 1 MB');
  });

  it('acepta un archivo dentro del límite', () => {
    expect(validateFile(new File(['x'], 'a.png'), 100)).toBeNull();
  });
});

describe('formatMb', () => {
  it('muestra dos decimales', () => expect(formatMb(1024 * 1024)).toBe('1.00 MB'));
});

describe('baseName', () => {
  it.each([
    ['foto.png', 'foto'],
    ['mi.foto.final.jpeg', 'mi.foto.final'],
    ['C:\\fotos\\viaje.webp', 'viaje'],
    ['sin-extension', 'sin-extension'],
    ['.png', 'resultado'],
    ['', 'resultado'],
  ])('%o → %o', (filename, expected) => {
    expect(baseName(filename)).toBe(expected);
  });

  it('recorta nombres más largos que el límite de la API', () => {
    expect(baseName(`${'a'.repeat(300)}.png`)).toHaveLength(MAX_NAME_LENGTH);
  });
});
