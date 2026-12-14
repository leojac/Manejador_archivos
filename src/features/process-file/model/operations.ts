import type { OperationOption } from '@entities/file-operation';

export const operations: OperationOption[] = [
  {
    id: 'compress-image',
    label: 'Comprimir imagen',
    description: 'Reduce el peso de una imagen y la entrega en JPG.',
    endpoint: 'compress-image',
    accept: 'image/*',
    result: 'JPG',
  },
  {
    id: 'convert-image',
    label: 'Convertir imagen',
    description: 'Convierte una imagen a ICO, PNG, JPG o WebP.',
    endpoint: 'convert-image',
    accept: 'image/*',
    result: 'imagen',
    needsExtension: true,
  },
  {
    id: 'images-to-pdf',
    label: 'Imágenes a PDF',
    description: 'Une las imágenes de un ZIP en un solo PDF.',
    endpoint: 'images-to-pdf',
    accept: '.zip,application/zip',
    result: 'PDF',
  },
  {
    id: 'compress-folder',
    label: 'Comprimir carpeta de imágenes',
    description: 'Optimiza las imágenes de un ZIP y devuelve otro ZIP.',
    endpoint: 'compress-folder',
    accept: '.zip,application/zip',
    result: 'ZIP',
  },
  {
    id: 'folder-to-pdf',
    label: 'Carpeta de imágenes a PDF',
    description: 'Optimiza las imágenes del ZIP y las une en un PDF.',
    endpoint: 'folder-to-pdf',
    accept: '.zip,application/zip',
    result: 'PDF',
  },
  {
    id: 'word-to-pdf',
    label: 'Word a PDF',
    description: 'Convierte un documento DOCX en PDF.',
    endpoint: 'word-to-pdf',
    accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    result: 'PDF',
  },
];
