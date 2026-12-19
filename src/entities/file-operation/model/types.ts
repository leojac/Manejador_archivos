export type OperationId =
  | 'compress-image'
  | 'convert-image'
  | 'images-to-pdf'
  | 'compress-folder'
  | 'standardize-folder'
  | 'folder-to-pdf'
  | 'word-to-pdf';

export interface FormatOption {
  value: string;
  label: string;
}

export interface OperationOption {
  id: OperationId;
  label: string;
  description: string;
  endpoint: string;
  /** `folder`: acepta una carpeta de imágenes o un ZIP. */
  input: 'file' | 'folder';
  /** Tipos aceptados al elegir un archivo (en las de carpeta, el ZIP). */
  accept: string;
  /** Extensión del resultado. `original`: la imagen conserva su formato. */
  result: string;
  /** Formatos entre los que elige la persona; se envían como `extension`. */
  formats?: readonly FormatOption[];
  /** Si el resultado lleva la extensión elegida (convertir) o sigue siendo `result` (un ZIP). */
  resultFromFormat?: boolean;
  /** Permite reducir las imágenes a un lado máximo. */
  canResize?: boolean;
  /** Al terminar, informa cuánto pesaba antes y cuánto después. */
  reportsSavings?: boolean;
}
