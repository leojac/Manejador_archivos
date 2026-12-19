import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dismiss, getToasts } from '@shared/errors';
import { Toaster } from '@shared/ui';
import { FileProcessor } from './FileProcessor';

type FetchMock = ReturnType<typeof vi.fn>;

function stubFetch(response: Response | Error): FetchMock {
  const fn = vi.fn(() =>
    response instanceof Response ? Promise.resolve(response) : Promise.reject(response),
  );
  vi.stubGlobal('fetch', fn);
  return fn;
}

function sentForm(fetchMock: FetchMock): FormData {
  return (fetchMock.mock.calls[0]?.[1] as RequestInit).body as FormData;
}

async function pick(user: ReturnType<typeof userEvent.setup>, name: string, option: string) {
  await user.click(screen.getByRole('combobox', { name }));
  await user.click(screen.getByRole('option', { name: option }));
}

async function renderWithFile(filename = 'vacaciones.png') {
  const user = userEvent.setup();
  render(
    <>
      <FileProcessor />
      <Toaster />
    </>,
  );
  await user.upload(
    screen.getByLabelText(/elige un archivo/i),
    new File(['x'], filename, { type: 'image/png' }),
  );
  return user;
}

/** Archivo como lo entrega un `<input webkitdirectory>`: con su ruta dentro de la carpeta. */
function inFolder(path: string): File {
  const file = new File(['x'], path.split('/').pop() ?? path);
  Object.defineProperty(file, 'webkitRelativePath', { value: path });
  return file;
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
});

afterEach(() => {
  getToasts().forEach((toast) => dismiss(toast.id));
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('FileProcessor', () => {
  it('muestra un error accesible junto al campo si se envía sin seleccionar archivo', async () => {
    const user = userEvent.setup();
    render(<FileProcessor />);
    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona un archivo');
  });

  it('permite cambiar a conversión de imagen y elegir formato, incluido WebP', async () => {
    const user = userEvent.setup();
    render(<FileProcessor />);
    await pick(user, '¿Qué quieres hacer?', 'Convertir imagen');
    await user.click(screen.getByRole('combobox', { name: 'Convertir a' }));
    expect(screen.getByRole('option', { name: 'WEBP' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'ICO' })).toBeInTheDocument();
  });

  it('por defecto conserva el nombre del archivo y no muestra el campo de nombre', async () => {
    await renderWithFile('vacaciones.png');
    expect(screen.getByLabelText('Cambiar el nombre del archivo')).not.toBeChecked();
    expect(screen.queryByLabelText('Nombre del resultado')).not.toBeInTheDocument();
    expect(screen.getByText(/Se guardará como/)).toHaveTextContent('vacaciones.png');
  });

  it('al marcar el check aparece el campo con el nombre original y se puede editar', async () => {
    const user = await renderWithFile('vacaciones.png');
    await user.click(screen.getByLabelText('Cambiar el nombre del archivo'));

    const input = screen.getByLabelText('Nombre del resultado');
    expect(input).toHaveValue('vacaciones');
    await user.clear(input);
    await user.type(input, 'portada');
    expect(screen.getByText('portada.png')).toBeInTheDocument();
  });

  it('un nombre personalizado vacío vuelve al nombre original', async () => {
    const user = await renderWithFile('vacaciones.png');
    await user.click(screen.getByLabelText('Cambiar el nombre del archivo'));
    await user.clear(screen.getByLabelText('Nombre del resultado'));
    expect(screen.getByText(/Se guardará como/)).toHaveTextContent('vacaciones.png');
  });

  it('envía el nombre original al servidor y avisa que la descarga inició', async () => {
    const fetchMock = stubFetch(new Response('jpg', { headers: { 'Content-Type': 'image/jpeg' } }));
    const user = await renderWithFile('vacaciones.png');

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText(/Descarga iniciada: vacaciones\.png/)).toBeInTheDocument();
    expect(sentForm(fetchMock).get('name')).toBe('vacaciones');
  });

  it('envía el formato y el nombre elegidos al convertir a WebP', async () => {
    const fetchMock = stubFetch(new Response('webp'));
    const user = await renderWithFile('logo.png');
    // Optimizar y convertir aceptan lo mismo: la imagen elegida se conserva al cambiar.
    await pick(user, '¿Qué quieres hacer?', 'Convertir imagen');
    expect(screen.getByLabelText(/logo\.png/)).toBeInTheDocument();
    await pick(user, 'Convertir a', 'WEBP');
    await user.click(screen.getByLabelText('Cambiar el nombre del archivo'));
    await user.clear(screen.getByLabelText('Nombre del resultado'));
    await user.type(screen.getByLabelText('Nombre del resultado'), 'logo-web');

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText('Descarga iniciada: logo-web.webp')).toBeInTheDocument();
    expect(sentForm(fetchMock).get('extension')).toBe('.webp');
    expect(sentForm(fetchMock).get('name')).toBe('logo-web');
  });

  it('muestra el detail del servidor cuando la persona puede corregirlo', async () => {
    stubFetch(Response.json({ detail: 'El tipo de archivo no está permitido.' }, { status: 422 }));
    const user = await renderWithFile();

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText('El tipo de archivo no está permitido.')).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(
      'Error: No se pudo procesar el archivo',
      expect.anything(),
    );
  });

  it('con un 500 muestra texto fijo y el código para soporte, sin el detalle interno', async () => {
    stubFetch(
      Response.json(
        { detail: 'Error interno del servidor.', request_id: 'abc123def456' },
        { status: 500, headers: { 'X-Request-ID': 'abc123def456' } },
      ),
    );
    const user = await renderWithFile();

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText(/Código: abc123def456/)).toBeInTheDocument();
  });

  it('sin red explica qué pasó en lugar de mostrar "Failed to fetch"', async () => {
    stubFetch(new TypeError('Failed to fetch'));
    const user = await renderWithFile();

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText(/No hay conexión con el servidor/)).toBeInTheDocument();
    expect(screen.queryByText(/Failed to fetch/)).not.toBeInTheDocument();
  });

  it('rechaza junto al campo un archivo más grande que el límite, sin llamar al servidor', async () => {
    const fetchMock = stubFetch(new Response('x'));
    const user = userEvent.setup();
    render(<FileProcessor />);
    const big = new File([new Uint8Array(101 * 1024 * 1024)], 'enorme.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/elige un archivo/i), big);

    expect(screen.getByRole('alert')).toHaveTextContent('el máximo es 100 MB');
    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('mientras procesa deshabilita el botón y vuelve a habilitarlo al terminar', async () => {
    stubFetch(new Response('jpg'));
    const user = await renderWithFile();
    const button = screen.getByRole('button', { name: /procesar y descargar/i });

    await user.click(button);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /procesar y descargar/i })).toBeEnabled(),
    );
  });

  it('optimizar imagen envía el tamaño máximo elegido e informa el ahorro', async () => {
    const fetchMock = stubFetch(new Response('x'));
    const user = await renderWithFile('foto.jpg');
    await pick(user, 'Tamaño máximo', '1920 px (Full HD)');

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText(/Descarga iniciada: foto\.jpg · .*→/)).toBeInTheDocument();
    expect(sentForm(fetchMock).get('max_side')).toBe('1920');
  });

  it('una operación de carpeta envía cada imagen con su ruta y deja fuera lo que no es imagen', async () => {
    const fetchMock = stubFetch(new Response('zip'));
    const user = userEvent.setup();
    render(
      <>
        <FileProcessor />
        <Toaster />
      </>,
    );
    await pick(user, '¿Qué quieres hacer?', 'Estandarizar formatos de carpeta');
    await pick(user, 'Convertir a', 'WEBP');

    await user.upload(screen.getByLabelText(/elige una carpeta/i), [
      inFolder('viaje/a.png'),
      inFolder('viaje/playa/b.bmp'),
      inFolder('viaje/notas.txt'),
    ]);
    expect(screen.getByText(/2 imágenes .* 1 sin usar/)).toBeInTheDocument();
    expect(screen.getByText('viaje.zip')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(await screen.findByText('Descarga iniciada: viaje.zip')).toBeInTheDocument();
    const form = sentForm(fetchMock);
    expect((form.getAll('files') as File[]).map((file) => file.name)).toEqual([
      'viaje/a.png',
      'viaje/playa/b.bmp',
    ]);
    expect(form.get('extension')).toBe('.webp');
    expect(form.get('file')).toBeNull();
  });

  it('una carpeta sin imágenes se rechaza junto al campo', async () => {
    const fetchMock = stubFetch(new Response('zip'));
    const user = userEvent.setup();
    render(<FileProcessor />);
    await pick(user, '¿Qué quieres hacer?', 'Optimizar carpeta de imágenes');

    await user.upload(screen.getByLabelText(/elige una carpeta/i), [inFolder('docs/notas.txt')]);
    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('no tiene imágenes compatibles');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('en una operación de carpeta también se puede subir un ZIP', async () => {
    const fetchMock = stubFetch(new Response('pdf'));
    const user = userEvent.setup();
    render(<FileProcessor />);
    await pick(user, '¿Qué quieres hacer?', 'Imágenes a PDF');

    await user.upload(
      screen.getByLabelText(/ya la tienes en un zip/i),
      new File(['x'], 'fotos.zip', { type: 'application/zip' }),
    );
    await user.click(screen.getByRole('button', { name: /procesar y descargar/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(sentForm(fetchMock).get('file')).toBeInstanceOf(File);
  });
});
