import { useI18n } from '../lib/i18n';
import type { ThemePref } from '../lib/theme';
import { IconMonitor, IconMoon, IconSun } from './icons';

interface Props {
  themePref: ThemePref;
  onThemePref: (pref: ThemePref) => void;
}

/** Language + theme controls, grouped in the masthead. */
export default function TopControls({ themePref, onThemePref }: Props) {
  const { t, setLang, lang } = useI18n();
  const themeLabel =
    themePref === 'system' ? t('themeSystem') : themePref === 'light' ? t('themeLight') : t('themeDark');
  const ThemeIcon = themePref === 'system' ? IconMonitor : themePref === 'light' ? IconSun : IconMoon;

  return (
    <div className="top-controls">
      <div className="lang-toggle" role="group" aria-label={t('language')}>
        <button
          type="button"
          className={lang === 'en' ? 'is-on' : ''}
          aria-pressed={lang === 'en'}
          onClick={() => setLang('en')}
        >
          EN
        </button>
        <button
          type="button"
          className={lang === 'zh' ? 'is-on' : ''}
          aria-pressed={lang === 'zh'}
          onClick={() => setLang('zh')}
        >
          中文
        </button>
      </div>
      <button
        type="button"
        className="theme-btn"
        onClick={() =>
          onThemePref(themePref === 'system' ? 'light' : themePref === 'light' ? 'dark' : 'system')
        }
        title={themeLabel}
        aria-label={themeLabel}
      >
        <ThemeIcon />
      </button>
    </div>
  );
}
