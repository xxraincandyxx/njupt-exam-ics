import { useEffect, useState } from 'react';

export type ThemePref = 'system' | 'light' | 'dark';

const KEY = 'theme';

export function detectThemePref(): ThemePref {
  const stored = localStorage.getItem(KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

function apply(pref: ThemePref) {
  const dark =
    pref === 'dark' ||
    (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#15130f' : '#f5f2ec');
}

/** Theme preference + side effects (data-theme attr, theme-color meta). */
export function useTheme(): [ThemePref, (p: ThemePref) => void] {
  const [pref, setPref] = useState<ThemePref>(detectThemePref);

  useEffect(() => {
    apply(pref);
    localStorage.setItem(KEY, pref);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (pref === 'system') apply('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pref]);

  const cycle = (next: ThemePref) => setPref(next);

  return [pref, cycle] as const;
}
