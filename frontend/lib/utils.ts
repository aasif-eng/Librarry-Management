import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a date as DD-MMM-YYYY, e.g. 05-Jun-2024 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  const day = String(d.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day}-${months[d.getMonth()]}-${d.getFullYear()}`;
}

/** Format a datetime as DD-MMM-YYYY hh:mm A */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${formatDate(dateStr)} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

/** Format a time-only value (HH:mm or full datetime) as hh:mm A */
export function formatTime(value?: string | null): string {
  if (!value) return '—';
  // value could be "HH:mm:ss" or a full datetime
  let date: Date;
  if (/^\d{2}:\d{2}/.test(value)) {
    date = new Date(`1970-01-01T${value}`);
  } else {
    date = new Date(value);
  }
  if (isNaN(date.getTime())) return '—';
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

/** Format an amount in Pakistani Rupees, e.g. "₨ 1,500" */
export function formatCurrency(amount?: number | string | null): string {
  const num = Number(amount ?? 0);
  if (isNaN(num)) return '₨ 0';
  return `₨ ${num.toLocaleString('en-PK')}`;
}

/** Current month as YYYY-MM */
export function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Today as YYYY-MM-DD (local) */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Extract a human-readable error message from an axios error */
export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (typeof err === 'object' && err !== null) {
    const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
    return anyErr.response?.data?.message || anyErr.message || fallback;
  }
  return fallback;
}
