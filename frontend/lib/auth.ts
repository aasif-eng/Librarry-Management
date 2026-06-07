import api from './api';
import type { Admin } from '@/types';

const TOKEN_KEY = 'token';

function setTokenCookie(token: string) {
  if (typeof document === 'undefined') return;
  // 8h expiry, matches backend JWT_EXPIRES_IN. Not HttpOnly so Next middleware can read it.
  const maxAge = 60 * 60 * 8;
  document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function clearTokenCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

export interface LoginResult {
  token: string;
  admin: Admin;
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const res = await api.post('/auth/login', { email, password });
  const { token, admin } = res.data.data as LoginResult;
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem('admin', JSON.stringify(admin));
  }
  setTokenCookie(token);
  return { token, admin };
}

export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('admin');
  }
  clearTokenCookie();
  api.post('/auth/logout').catch(() => {});
  if (typeof window !== 'undefined') window.location.href = '/login';
}

export async function getMe(): Promise<Admin> {
  const res = await api.get('/auth/me');
  return res.data.data as Admin;
}

export function getStoredAdmin(): Admin | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('admin');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Admin;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}
