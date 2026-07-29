/**
 * Utility helper for merging Tailwind class names.
 * Uses clsx for conditional logic and tailwind-merge to resolve conflicts.
 * Usage: cn('px-4', isActive && 'bg-soc-primary', 'text-white')
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a UTC timestamp string into a human-readable local format.
 */
export function formatTimestamp(ts: string): string {
  if (!ts) return '—';
  try {
    const d = new Date(ts.replace(' ', 'T'));
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return ts;
  }
}

/**
 * Truncate a string to a max length with ellipsis.
 */
export function truncate(str: string, maxLength = 80): string {
  if (!str) return '';
  return str.length > maxLength ? str.slice(0, maxLength) + '…' : str;
}

/**
 * Left-pad a number with zeros. Used for formatting IDs like #AL-004.
 */
export function padId(id: number, length = 3): string {
  return String(id).padStart(length, '0');
}
