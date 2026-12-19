import type { FormatOption, OperationOption } from '@entities/file-operation';

const ZIP = '.zip,application/zip';

const convertFormats: FormatOption[] = [
  { value: '.png', label: 'PNG' },
  { value: '.jpg', label: 'JPG' },
  { value: '.webp', label: 'WEBP' },
  { value: '.ico', label: 'ICO' },
];

const standardFormats: FormatOption[] = [
  { value: '.jpg', label: 'JPG' },
  { value: '.png', label: 'PNG' },
  { value: '.webp', label: 'WEBP' },
];

/** Lado mayor máximo, en píxeles. Vacío: se conserva el tamaño. */
export const maxSideOptions: FormatOption[] = [
  { value: '', label: 'Sin cambiar' },
  { value: '3840', label: '3840 px (4K)' },
  { value: '2560', label: '2560 px' },
  { value: '1920', label: '1920 px (Full HD)' },
  { value: '1280', label: '1280 px' },
];

export const operations: OperationOption[] = [
  {
    id: 'compress-image',
    label: 'Optimizar imagen',
    description:
      'Reduce el peso sin cambiar el formato (JPG, PNG o WebP). BMP y TIFF se entregan en JPG.',
    endpoint: 'compress-image',
    input: 'file',
    accept: 'image/*',
    result: 'original',
    canResize: true,
    reportsSavings: true,
  },
  {
    id: 'convert-image',
    label: 'Convertir imagen',
    description: 'Convierte una imagen a ICO, PNG, JPG o WebP.',
    endpoint: 'convert-image',
    input: 'file',
    accept: 'image/*',
    result: 'imagen',
    formats: convertFormats,
    resultFromFormat: true,
  },
  {
    id: 'compress-folder',
    label: 'Optimizar carpeta de imágenes',
    description:
      'Optimiza cada imagen conservando su formato y sus subcarpetas, y devuelve un ZIP.',
    endpoint: 'compress-folder',
    input: 'folder',
    accept: ZIP,
    result: 'ZIP',
    canResize: true,
    reportsSavings: true,
  },
  {
    id: 'standardize-folder',
    label: 'Estandarizar formatos de carpeta',
    description:
      'Deja todas las imágenes en un mismo formato; las que ya lo tienen no se tocan. Devuelve un ZIP.',
    endpoint: 'standardize-folder',
    input: 'folder',
    accept: ZIP,
    result: 'ZIP',
    formats: standardFormats,
  },
  {
    id: 'images-to-pdf',
    label: 'Imágenes a PDF',
    description: 'Une las imágenes de una carpeta (o un ZIP) en un solo PDF.',
    endpoint: 'images-to-pdf',
    input: 'folder',
    accept: ZIP,
    result: 'PDF',
  },
  {
    id: 'folder-to-pdf',
    label: 'Carpeta de imágenes a PDF',
    description: 'Optimiza las imágenes de la carpeta (o el ZIP) y las une en un PDF.',
    endpoint: 'folder-to-pdf',
    input: 'folder',
    accept: ZIP,
    result: 'PDF',
  },
  {
    id: 'word-to-pdf',
    label: 'Word a PDF',
    description: 'Convierte un documento DOCX en PDF.',
    endpoint: 'word-to-pdf',
    input: 'file',
    accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    result: 'PDF',
  },
];
