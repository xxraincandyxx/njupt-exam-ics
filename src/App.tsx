import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dataset, Exam } from './types';
import { mergeExams, parseWorkbookData } from './lib/parse';
import { buildIcs, icsFileName } from './lib/ics';
import { downloadOverviewPng } from './lib/overview-image';
import { downloadOverviewPdf } from './lib/overview-pdf';
import { findConflicts, groupByDay, dayKey } from './lib/format';
import { I18nProvider, useI18n } from './lib/i18n';
import { useTheme } from './lib/theme';
import { BUY_ME_A_COFFEE_URL, FEEDBACK_EMAIL, REPO_URL, WECHAT_QR_PATH } from './lib/config';
import SearchPanel, { type ClassStat } from './components/SearchPanel';
import SourcesBar from './components/SourcesBar';
import ExamList from './components/ExamList';
import ActionBar from './components/ActionBar';
import TopControls from './components/TopControls';
import { IconAlert, IconCalendar, IconCoffee, IconMail } from './components/icons';

function upsert(list: Dataset[], next: Dataset): Dataset[] {
  const i = list.findIndex((d) => d.id === next.id);
  if (i >= 0) {
    const copy = [...list];
    copy[i] = next;
    return copy;
  }
  return [...list, next];
}

export default function App() {
  return (
    <I18nProvider>
      <AppBody />
    </I18nProvider>
  );
}

function AppBody() {
  const { t, lang } = useI18n();
  const [theme, setThemePref] = useTheme();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [chips, setChips] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [reminder, setReminder] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const inFlight = useRef(false);

  // Localize the document alongside the UI.
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title =
      lang === 'zh' ? 'NJUPT 考试安排 → 日历 (.ics)' : 'NJUPT Exams → Calendar (.ics)';
  }, [lang]);

  // Load bundled schedules. The in-flight guard keeps StrictMode's
  // double-invoked effect from fetching twice.
  useEffect(() => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoadError(null);
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}data/index.json`);
        if (!res.ok) throw new Error(`schedule index HTTP ${res.status}`);
        const manifest = (await res.json()) as {
          datasets: Array<{ file: string; label: string }>;
        };

        setDatasets((ds) => [
          ...ds,
          ...manifest.datasets.map((entry) => ({
            id: `bundled:${entry.file}`,
            label: entry.label,
            kind: 'bundled' as const,
            status: 'loading' as const,
            exams: [],
            skipped: [],
          })),
        ]);

        await Promise.all(
          manifest.datasets.map(async (entry) => {
            const base: Dataset = {
              id: `bundled:${entry.file}`,
              label: entry.label,
              kind: 'bundled',
              status: 'loading',
              exams: [],
              skipped: [],
            };
            try {
              const res = await fetch(`${import.meta.env.BASE_URL}data/${entry.file}`);
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const parsed = parseWorkbookData(await res.arrayBuffer(), entry.label, entry.file);
              setDatasets((ds) =>
                upsert(ds, {
                  ...base,
                  status: 'ready',
                  exams: parsed.exams,
                  skipped: parsed.skipped,
                }),
              );
            } catch (err) {
              setDatasets((ds) =>
                upsert(ds, {
                  ...base,
                  status: 'error',
                  error: err instanceof Error ? err.message : String(err),
                }),
              );
            }
          }),
        );
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : String(err));
      } finally {
        inFlight.current = false;
      }
    })();
  }, [reloadTick]);

  const ready = datasets.filter((d) => d.status === 'ready');
  const allExams = useMemo(
    () => mergeExams(datasets.filter((d) => d.status === 'ready').flatMap((d) => d.exams)),
    [datasets],
  );

  const classStats = useMemo<ClassStat[]>(() => {
    const map = new Map<string, ClassStat>();
    for (const e of allExams) {
      for (const c of e.classes) {
        const key = c.toUpperCase();
        const stat = map.get(key);
        if (stat) stat.count += 1;
        else map.set(key, { name: c, count: 1 });
      }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [allExams]);

  const matched = useMemo(() => {
    if (chips.length === 0) return [];
    const wanted = new Set(chips.map((c) => c.toUpperCase()));
    return allExams
      .filter((e) => e.classes.some((c) => wanted.has(c.toUpperCase())))
      .sort(
        (a, b) =>
          a.start.getTime() - b.start.getTime() ||
          a.courseName.localeCompare(b.courseName, 'zh') ||
          a.room.localeCompare(b.room, 'zh'),
      );
  }, [allExams, chips]);

  const selected = useMemo(
    () => matched.filter((e) => !excluded.has(e.id)),
    [matched, excluded],
  );

  const conflicts = useMemo(() => findConflicts(selected), [selected]);
  // Render every matched exam — excluded ones stay visible (struck through)
  // so they can be re-checked. Only the export uses the selected subset.
  const groups = useMemo(() => groupByDay(matched), [matched]);
  const matchedDays = useMemo(() => new Set(matched.map((e) => dayKey(e.start))).size, [matched]);

  const chipSet = useMemo(() => new Set(chips.map((c) => c.toUpperCase())), [chips]);

  const handleFiles = useCallback(async (files: File[]) => {
    for (const file of files) {
      const id = `upload:${file.name}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
      const base: Dataset = {
        id,
        label: file.name,
        kind: 'upload',
        status: 'loading',
        exams: [],
        skipped: [],
      };
      setDatasets((ds) => upsert(ds, base));
      try {
        const parsed = parseWorkbookData(await file.arrayBuffer(), file.name, file.name);
        setDatasets((ds) =>
          upsert(ds, {
            ...base,
            status: 'ready',
            exams: parsed.exams,
            skipped: parsed.skipped,
          }),
        );
      } catch (err) {
        setDatasets((ds) =>
          upsert(ds, {
            ...base,
            status: 'error',
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }
    }
  }, []);

  const toggleExam = useCallback((id: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleDay = useCallback((dayExams: Exam[]) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      const anyExcluded = dayExams.some((e) => next.has(e.id));
      for (const e of dayExams) {
        if (anyExcluded) next.delete(e.id);
        else next.add(e.id);
      }
      return next;
    });
  }, []);

  const handleDownload = useCallback(() => {
    if (selected.length === 0) return;
    const ics = buildIcs(selected, {
      calendarName: 'NJUPT Exams',
      reminderMinutes: reminder ? 30 : null,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = icsFileName(selected);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [selected, reminder]);

  const handleSaveImage = useCallback(() => {
    if (selected.length === 0) return;
    downloadOverviewPng(selected, {
      lang,
      theme,
      title: t('overviewTitle'),
      sub: t('overviewSub', {
        n: selected.length,
        d: matchedDays,
        classes: [...new Set(selected.flatMap((e) => e.classes))].slice(0, 6).join(' · '),
      }),
    }).catch((err) => console.error('overview export failed', err));
  }, [selected, lang, t, matchedDays]);

  const handleExportPdf = useCallback(() => {
    if (selected.length === 0) return;
    downloadOverviewPdf(selected, {
      lang,
      theme,
      title: t('overviewTitle'),
      sub: t('overviewSub', {
        n: selected.length,
        d: matchedDays,
        classes: [...new Set(selected.flatMap((e) => e.classes))].slice(0, 6).join(' · '),
      }),
    }).catch((err) => console.error('pdf export failed', err));
  }, [selected, lang, t, matchedDays]);

  const hasChips = chips.length > 0;
  const noMatch = hasChips && matched.length === 0;

  return (
    <div className="page">
      <header className="masthead">
        <span className="seal" aria-hidden="true">
          考
        </span>
        <div>
          <p className="masthead-kicker">{t('kicker')}</p>
          <h1>
            NJUPT Exams <span className="masthead-arrow">→</span> Calendar
          </h1>
          <p className="tagline">{t('tagline')}</p>
        </div>
        <TopControls theme={theme} onThemePref={setThemePref} />
      </header>

      <main className="stack">
        <SourcesBar
          datasets={datasets}
          onRemove={(id) => setDatasets((ds) => ds.filter((d) => d.id !== id))}
          onFiles={handleFiles}
        />

        <section className="card">
          <div className="card-head">
            <span className="step-label">{t('stepFind')}</span>
          </div>
          <SearchPanel
            chips={chips}
            onChipsChange={setChips}
            classStats={classStats}
            chipSet={chipSet}
            matchedCount={matched.length}
            matchedDays={matchedDays}
          />
        </section>

        {hasChips && !noMatch && (
          <section className="card exam-card">
            <div className="card-head">
              <span className="step-label">{t('stepChoose')}</span>
              <span className="card-side">{t('chooseHint')}</span>
            </div>
            <ExamList
              groups={groups}
              excluded={excluded}
              conflicts={conflicts}
              chipSet={chipSet}
              showSources={ready.length > 1}
              onToggleExam={toggleExam}
              onToggleDay={toggleDay}
            />
          </section>
        )}

        {!hasChips && !loadError && datasets.length > 0 && (
          <section className="card empty-card">
            <IconCalendar className="empty-icon" />
            <p>
              <strong>{t('emptySessions', { n: allExams.length })}</strong>{' '}
              {t('emptyLoaded', { m: ready.length, s: ready.length === 1 ? '' : 's' })}{' '}
              <code>B230101</code>.
            </p>
            <p className="empty-sub">{t('emptySub')}</p>
          </section>
        )}

        {loadError && (
          <section className="card empty-card" role="alert">
            <IconAlert className="empty-icon" />
            <p>
              {t('errorLead')} <strong>{loadError}</strong>
            </p>
            <p className="empty-sub">{t('errorSub')}</p>
            <button
              type="button"
              className="btn-retry"
              onClick={() => setReloadTick((t) => t + 1)}
            >
              {t('retry')}
            </button>
          </section>
        )}
      </main>

      {hasChips && matched.length > 0 && (
        <ActionBar
          selectedCount={selected.length}
          matchedCount={matched.length}
          conflictCount={conflicts.size}
          reminder={reminder}
          onReminder={setReminder}
          theme={theme}
          onThemePref={setThemePref}
          onDownload={handleDownload}
          onSaveImage={handleSaveImage}
          onExportPdf={handleExportPdf}
          onReset={() => setExcluded(new Set())}
        />
      )}

      <footer className="footer">
        {BUY_ME_A_COFFEE_URL && (
          lang === 'zh' && WECHAT_QR_PATH ? (
            <button type="button" className="coffee-link" onClick={() => setShowQr(true)}>
              <IconCoffee className="coffee-icon" />
              {t('buyMeACoffee')}
            </button>
          ) : (
            <a className="coffee-link" href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noreferrer">
              <IconCoffee className="coffee-icon" />
              {t('buyMeACoffee')}
            </a>
          )
        )}
        <p>{t('footerNote')}</p>
        <p className="footer-links">
          <a className="footer-feedback" href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(t('feedbackSubject'))}`}>
            <IconMail className="footer-feedback-icon" />
            {t('feedback')}
          </a>{' '}
          ·{' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          · MIT License
        </p>
      </footer>

      {showQr && (
        <div className="qr-overlay" onClick={() => setShowQr(false)}>
          <div
            className="qr-card"
            role="dialog"
            aria-modal="true"
            aria-label={t('buyMeACoffee')}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={`${import.meta.env.BASE_URL}${WECHAT_QR_PATH}`} alt="WeChat QR" />
            <p className="qr-tip">{t('qrTip')}</p>
            <button type="button" className="qr-close" onClick={() => setShowQr(false)}>
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
