import { RouterProvider } from 'react-router-dom';
import { AppQueryClientProvider } from '@/app/providers/query-client-provider';
import { Toaster } from '@/shared/ui/sonner';
import { router } from '@/app/router/router';

export function App() {
  return (
    <AppQueryClientProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </AppQueryClientProvider>
  );
}
