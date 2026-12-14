import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { HomePage } from '@pages/home';
import { ErrorBoundary, NotFound } from '@shared/ui';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <HomePage />
      </ErrorBoundary>
    ),
  },
  { path: '/health', element: <main className="health-page">OK</main> },
  { path: '*', element: <NotFound /> },
];

export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
});
