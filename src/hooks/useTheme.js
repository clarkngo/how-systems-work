import { useSyncExternalStore } from 'react';

// 'dark' or 'light', kept as a class on <html> (set before first paint by index.html)
// and remembered in localStorage once the reader picks one.
const listeners = new Set();
const read = () => (document.documentElement.classList.contains('light') ? 'light' : 'dark');

export function setTheme(theme) {
  document.documentElement.classList.toggle('light', theme === 'light');
  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* private mode: it just won't be remembered */
  }
  listeners.forEach((fn) => fn());
}

export function useTheme() {
  return useSyncExternalStore((fn) => (listeners.add(fn), () => listeners.delete(fn)), read);
}
