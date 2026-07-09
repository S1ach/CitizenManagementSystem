/**
 * Заготовка слоя авторизации для CitizenManagementSystem.
 * На данном этапе содержит заглушки (mock) для проверки сессии,
 * входа и выхода из системы.
 */

export interface UserSession {
  id: string;
  login: string;
  role: 'admin' | 'operator' | 'viewer';
  name: string;
}

/**
 * Проверяет, авторизован ли пользователь.
 * Сейчас возвращает true для целей демонстрации.
 */
export function isAuthenticated(): boolean {
  // TODO: Реализовать проверку JWT токена в localStorage/cookie
  return true;
}

/**
 * Получает текущую сессию пользователя.
 */
export function getSession(): UserSession | null {
  if (!isAuthenticated()) return null;

  return {
    id: '1',
    login: 'admin',
    role: 'admin',
    name: 'Администратор А.Д.',
  };
}

/**
 * Завершает сессию пользователя.
 */
export function logout(): void {
  // TODO: Удалить токен и очистить состояние авторизации
  console.log('Выход из системы');
}
