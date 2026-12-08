import { useI18n } from '../lib/i18n';
import { REPO_URL } from '../lib/config';
import type { Theme } from '../lib/theme';
import { IconGitHub, IconMoon, IconSun } from './icons';

interface Props {
  theme: Theme;
  onThemePref: (next: Theme) => void;
}

/** Language, theme and repository controls, grouped in the masthead. */
export default function TopControls({ theme, onThemePref }: Props) {
  const { t, setLang, lang } = useI18n();

  return (
    <div className="top-controls">
      <div className="lang-toggle" role="group" aria-label={t('language')}>
        <button
          type="button"
          className={lang === 'en' ? 'is-on' : ''}
          aria-pressed={lang === 'en'}
          onClick={(e) => {
            setLang('en');
            noPointerFocus(e);
          }}
        >
          EN
        </button>
        <button
          type="button"
          className={lang === 'zh' ? 'is-on' : ''}
          aria-pressed={lang === 'zh'}
          onClick={(e) => {
            setLang('zh');
            noPointerFocus(e);
          }}
        >
          中文
        </button>
      </div>
      <button
        type="button"
        className="icon-btn"
        onClick={(e) => {
          onThemePref(theme === 'dark' ? 'light' : 'dark');
          noPointerFocus(e);
        }}
        title={theme === 'dark' ? t('themeToLight') : t('themeToDark')}
        aria-label={theme === 'dark' ? t('themeToLight') : t('themeToDark')}
      >
        {theme === 'dark' ? <IconSun /> : <IconMoon />}
      </button>
      <a
        className="icon-btn"
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        title="GitHub"
        aria-label="GitHub"
      >
        <IconGitHub />
      </a>
    </div>
  );
}

/** Pointer clicks leave the ring behind in some browsers; keyboard focus
 *  (e.detail === 0) keeps it — that's the accessibility indicator. */
function noPointerFocus(e: React.MouseEvent<HTMLButtonElement>) {
  if (e.detail > 0) e.currentTarget.blur();
}
