import { useI18n } from '../lib/i18n';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconAlert, IconCalendar, IconChevronUp, IconDownload, IconFileText, IconPhoto } from './icons';

import type { Theme } from '../lib/theme';

interface Props {
  selectedCount: number;
  matchedCount: number;
  conflictCount: number;
  reminder: boolean;
  theme: Theme;
  onThemePref: (next: Theme) => void;
  onReminder: (on: boolean) => void;
  onDownload: () => void;
  onSaveImage: () => void;
  onExportPdf: () => void;
  onReset: () => void;
}

export default function ActionBar({
  selectedCount,
  matchedCount,
  conflictCount,
  reminder,
  onReminder,
  onDownload,
  onSaveImage,
  onExportPdf,
  onReset,
}: Props) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !navigator.maxTouchPoints) return;
    const update = () => {
      // Normalize pinch zoom. A docked keyboard shortens the visual viewport
      // while the layout viewport keeps its full height.
      const covered = document.documentElement.clientHeight - viewport.height * viewport.scale;
      setKeyboardOpen(covered > 100 && document.activeElement?.matches('.chipbox-input') === true);
    };
    // Selecting the first class can mount this bar with the keyboard already up.
    update();
    viewport.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', update);
    return () => {
      viewport.removeEventListener('resize', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', update);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const runExport = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  return (
    <div className="action-bar" hidden={keyboardOpen}>
      <div className="action-bar-inner">
        <div className="ab-info">
          <span className="step-label">{t('stepExport')}</span>
          <span className="ab-count">
            {t('selectedCount', { sel: selectedCount, total: matchedCount })}
          </span>
          {conflictCount > 0 && (
            <span className="ab-conflict" title={t('conflictTitle')}>
              <IconAlert />{' '}
              {t('conflict', { n: conflictCount, s: conflictCount === 1 ? '' : 's' })}
            </span>
          )}
        </div>
        <div className="ab-actions">
          <button
            type="button"
            className="ab-reset"
            onClick={onReset}
            title={t('recheckAllTitle')}
          >
            {t('recheckAll')}
          </button>
          <label className="ab-reminder">
            <input
              type="checkbox"
              className="check check-sm"
              checked={reminder}
              onChange={(e) => onReminder(e.target.checked)}
            />
            {t('reminder')}
          </label>
          <div className="export-wrap">
            <button
              type="button"
              className="btn-primary"
              disabled={selectedCount === 0}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <IconDownload />
              {t('exportBtn')} · {selectedCount}
              <IconChevronUp className="btn-caret" />
            </button>
            {menuOpen && (
              <div className="export-menu" role="menu">
                <button type="button" role="menuitem" data-export="ics" onClick={() => runExport(onDownload)}>
                  <IconCalendar className="mi-icon" />
                  <span className="mi-text">
                    <span className="mi-title">{t('exportIcs')}</span>
                    <span className="mi-desc">{t('exportIcsDesc')}</span>
                  </span>
                </button>
                <button type="button" role="menuitem" data-export="png" onClick={() => runExport(onSaveImage)}>
                  <IconPhoto className="mi-icon" />
                  <span className="mi-text">
                    <span className="mi-title">{t('saveImage')}</span>
                    <span className="mi-desc">{t('saveImageDesc')}</span>
                  </span>
                </button>
                <button type="button" role="menuitem" data-export="pdf" onClick={() => runExport(onExportPdf)}>
                  <IconFileText className="mi-icon" />
                  <span className="mi-text">
                    <span className="mi-title">{t('exportPdf')}</span>
                    <span className="mi-desc">{t('exportPdfDesc')}</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
