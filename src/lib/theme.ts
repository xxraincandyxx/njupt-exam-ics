import { useEffect, useRef, useState } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'theme';

function detect(): Theme {
  const stored = localStorage.getItem(KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  // No override yet: follow the system preference.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#15130f' : '#f5f2ec');
}

/** Binary light/dark theme; first visit follows the system preference. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(detect);
  const overridden = useRef<boolean>(!!localStorage.getItem(KEY));

  useEffect(() => {
    apply(theme);
    if (overridden.current) localStorage.setItem(KEY, theme);
  }, [theme]);

  // Follow live system changes until the user picks a theme themselves.
  useEffect(() => {
    if (overridden.current) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setTheme(detect());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    overridden.current = true;
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  return [theme, toggle];
}
