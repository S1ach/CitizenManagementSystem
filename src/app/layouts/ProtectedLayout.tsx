import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated } from '@/shared/api/auth';

/**
 * Защищенный layout-роут, проверяющий наличие сессии.
 * Если пользователь не авторизован, перенаправляет на страницу входа.
 * На текущем этапе авторизация всегда мокается как успешная (true).
 */
export function ProtectedLayout() {
  const authorized = isAuthenticated();

  if (!authorized) {
    // В будущем перенаправит на '/login', пока оставляем заготовку
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
