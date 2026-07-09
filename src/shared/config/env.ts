/**
 * Типизированное чтение env-переменных Vite.
 *
 * Все переменные считываются один раз при загрузке модуля.
 * При подключении реального бэкенда здесь же можно добавить
 * дополнительные переменные (VITE_AUTH_URL, VITE_SENTRY_DSN и т.д.).
 */

/** Базовый URL бэкенда */
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

/** Использовать моки вместо реального API */
export const USE_MOCKS: boolean = import.meta.env.VITE_USE_MOCKS !== 'false';
