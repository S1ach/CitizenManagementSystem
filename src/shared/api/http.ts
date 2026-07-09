/**
 * HTTP-обёртка над fetch с базовым URL и авторизацией.
 *
 * При подключении реального бэкенда:
 * 1. Установить VITE_API_URL в .env
 * 2. Реализовать получение/обновление Bearer-токена
 * 3. Добавить обработку 401 (refresh token / redirect to login)
 */
import { API_URL } from '@/shared/config/env';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface RequestOptions {
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

// TODO: Заменить на реальное получение токена из auth-провайдера
function getAuthToken(): string | null {
  return null;
}

async function request<T>(method: HttpMethod, path: string, options?: RequestOptions): Promise<T> {
  const url = `${API_URL}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options?.headers,
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: options?.body ? JSON.stringify(options.body) : undefined,
    signal: options?.signal,
  });

  if (!response.ok) {
    // TODO: Обработка 401 — обновление токена или перенаправление на /login
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  // Поддержка ответов без тела (204 No Content)
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),

  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, { ...options, body }),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),

  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
};
