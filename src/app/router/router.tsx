import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '@/app/layouts/AppLayout';
import { ProtectedLayout } from '@/app/layouts/ProtectedLayout';

// Ленивая загрузка страниц для разбиения бандла на чанки
const DashboardPage = lazy(() =>
  import('@/pages/dashboard/ui/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const CitizensPage = lazy(() =>
  import('@/pages/citizens/ui/CitizensPage').then((m) => ({ default: m.CitizensPage })),
);
const CitizenDetailsPage = lazy(() =>
  import('@/pages/citizen-details/ui/CitizenDetailsPage').then((m) => ({
    default: m.CitizenDetailsPage,
  })),
);

function PageFallback() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <ProtectedLayout />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            element: (
              <Suspense fallback={<PageFallback />}>
                <DashboardPage />
              </Suspense>
            ),
          },
          {
            path: '/citizens',
            element: (
              <Suspense fallback={<PageFallback />}>
                <CitizensPage />
              </Suspense>
            ),
          },
          {
            path: '/citizens/:id',
            element: (
              <Suspense fallback={<PageFallback />}>
                <CitizenDetailsPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
]);
