export type OperationId =
  | 'compress-image'
  | 'convert-image'
  | 'images-to-pdf'
  | 'compress-folder'
  | 'folder-to-pdf'
  | 'word-to-pdf';

export interface OperationOption {
  id: OperationId;
  label: string;
  description: string;
  endpoint: string;
  accept: string;
  result: string;
  needsExtension?: boolean;
}

export type SubmissionState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; filename: string }
  | { status: 'error'; message: string };
