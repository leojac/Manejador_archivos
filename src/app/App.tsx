import { RouterProvider } from 'react-router-dom';
import { Toaster } from '@shared/ui';
import { router } from './router';

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
}
