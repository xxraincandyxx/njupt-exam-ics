import { useRef, useState } from 'react';
import type { Dataset } from '../types';
import { useI18n } from '../lib/i18n';
import { IconAlert, IconCheck, IconSpinner, IconUpload, IconX } from './icons';

interface Props {
  datasets: Dataset[];
  onRemove: (id: string) => void;
  onFiles: (files: File[]) => void;
}

export default function SourcesBar({ datasets, onRemove, onFiles }: Props) {
  const { t, tr } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const ready = datasets.filter((d) => d.status === 'ready');
  const total = ready.reduce((n, d) => n + d.exams.length, 0);

  return (
    <section className="card sources">
      <div className="card-head">
        <span className="step-label">{t('schedules')}</span>
        <span className="card-side">
          {ready.length > 0
            ? t('loadedSummary', { ready: ready.length, total })
            : t('noneLoaded')}
        </span>
      </div>

      {datasets.length > 0 && (
        <div className="source-chips">
          {datasets.map((d) => (
            <span
              key={d.id}
              className={`source-chip is-${d.status}`}
              title={d.status === 'error' ? d.error : t('chipSessions', { n: d.exams.length })}
              aria-label={d.status === 'error' ? `${d.label}: ${d.error}` : undefined}
            >
              {d.status === 'loading' && <IconSpinner />}
              {d.status === 'ready' && <IconCheck className="ok" />}
              {d.status === 'error' && <IconAlert />}
              <span className="source-label">{d.label}</span>
              {d.status === 'ready' && <em>{d.exams.length}</em>}
              {d.kind === 'upload' && (
                <button
                  type="button"
                  className="chip-x"
                  aria-label={t('removeDataset', { label: d.label })}
                  onClick={() => onRemove(d.id)}
                >
                  <IconX />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {datasets.some((d) => d.status === 'ready' && d.skipped.length > 0) && (
        <details className="import-summary">
          <summary>{t('importNotes')}</summary>
          {datasets
            .filter((d) => d.status === 'ready' && d.skipped.length > 0)
            .map((d) => (
              <div key={d.id} className="import-note">
                <strong>{d.label}</strong>
                <span>
                  {t('importedLine', { imported: d.exams.length, skipped: d.skipped.length })}
                </span>
                <ul>
                  {d.skipped.slice(0, 20).map((s) => (
                    <li key={s.row}>
                      {t('rowLabel', { n: s.row })} {tr(s.reason)}
                    </li>
                  ))}
                  {d.skipped.length > 20 && <li>{t('moreRows', { n: d.skipped.length - 20 })}</li>}
                </ul>
              </div>
            ))}
        </details>
      )}

      <div
        className={`dropzone ${dragging ? 'is-drag' : ''}`}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          onFiles([...e.dataTransfer.files]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple
          accept=".xlsx,.xls,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(e) => {
            onFiles([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
        <IconUpload className="dz-icon" />
        <span className="dz-text">
          <strong>{t('dropTitle')}</strong>
          <span>{t('dropSub')}</span>
        </span>
      </div>

      <details className="format-guide">
        <summary>{t('formatGuide')}</summary>
        <p>{t('formatIntro')}</p>
        <table>
          <thead>
            <tr>
              <th>{t('thColumn')}</th>
              <th>{t('thMeaningExample')}</th>
            </tr>
          </thead>
          <tbody>
            {t('formatRows')
              .split('\n')
              .map((line) => {
                const [col, rest] = line.split('::');
                const [meaning, example] = rest.split('::');
                return (
                  <tr key={col}>
                    <td>{col}</td>
                    <td>
                      {meaning}
                      {example ? <> · <span className="format-example">{example}</span></> : null}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
        <p className="format-note">
          {t('formatNote', {
            t1: '2026-11-03(13:30-15:20)',
            t2: '2026年11月3日 13:30～15:20',
            t3: '2026/11/3 9:00',
          })}
        </p>
      </details>
    </section>
  );
}
