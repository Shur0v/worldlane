'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    mediaQuery.removeEventListener('change', callback);
  };
}

function getSnapshot(): Theme {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem('icona-theme') as Theme | null;
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getServerSnapshot(): Theme {
  return 'light';
}

export function useTheme(preview = false) {
  const storedTheme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [previewTheme, setPreviewTheme] = useState<Theme>();
  const theme = preview && previewTheme ? previewTheme : storedTheme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    if (preview) { setPreviewTheme(nextTheme); return; }
    localStorage.setItem('icona-theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    window.dispatchEvent(new Event('storage'));
  };

  return { theme, toggleTheme };
}
