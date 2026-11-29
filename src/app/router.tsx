import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '@pages/home';

export const router = createBrowserRouter(
  [
    { path: '/', element: <HomePage /> },
    { path: '/health', element: <main className="health-page">OK</main> },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') },
);
