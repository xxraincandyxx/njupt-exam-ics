import { useRef, useState } from 'react';
import type { Dataset } from '../types';
import { IconAlert, IconCheck, IconSpinner, IconUpload, IconX } from './icons';

interface Props {
  datasets: Dataset[];
  onRemove: (id: string) => void;
  onFiles: (files: File[]) => void;
}

export default function SourcesBar({ datasets, onRemove, onFiles }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const ready = datasets.filter((d) => d.status === 'ready');
  const total = ready.reduce((n, d) => n + d.exams.length, 0);

  return (
    <section className="card sources">
      <div className="card-head">
        <span className="step-label">Schedules</span>
        <span className="card-side">
          {ready.length > 0
            ? `${ready.length} loaded · ${total} sessions`
            : 'No schedules loaded yet'}
        </span>
      </div>

      {datasets.length > 0 && (
        <div className="source-chips">
          {datasets.map((d) => (
            <span
              key={d.id}
              className={`source-chip is-${d.status}`}
              title={d.status === 'error' ? d.error : `${d.exams.length} exam sessions`}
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
                  aria-label={`Remove ${d.label}`}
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
          <summary>Import notes</summary>
          {datasets
            .filter((d) => d.status === 'ready' && d.skipped.length > 0)
            .map((d) => (
              <div key={d.id} className="import-note">
                <strong>{d.label}</strong>
                <span>
                  {d.exams.length} rows imported · {d.skipped.length} skipped
                </span>
                <ul>
                  {d.skipped.slice(0, 20).map((s) => (
                    <li key={s.row}>row {s.row}: {s.reason}</li>
                  ))}
                  {d.skipped.length > 20 && <li>… and {d.skipped.length - 20} more</li>}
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
          <strong>Drop your own schedule here, or click to browse</strong>
          <span>.xlsx · .xls · .csv — parsed locally, nothing is uploaded</span>
        </span>
      </div>

      <details className="format-guide">
        <summary>Accepted table format</summary>
        <p>
          The first row containing recognizable column names is used as the header; extra
          columns are ignored, and column order does not matter. Required fields are{' '}
          <strong>course</strong>, <strong>class list</strong> and{' '}
          <strong>exam time</strong> — everything else is optional and simply displayed.
        </p>
        <table>
          <thead>
            <tr>
              <th>Column header (Chinese)</th>
              <th>Meaning</th>
              <th>Required</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>课程名称 / 课程代码</td>
              <td>Course name or code</td>
              <td>one of them</td>
              <td>高等数学 / MA1001T0C</td>
            </tr>
            <tr>
              <td>班级名称 / 行政班级</td>
              <td>Administrative classes, list allowed</td>
              <td>✓</td>
              <td>B230101,B230102</td>
            </tr>
            <tr>
              <td>考试时间 / 时间</td>
              <td>Date and time range</td>
              <td>✓</td>
              <td>2026-11-03(13:30-15:20)</td>
            </tr>
            <tr>
              <td>考试教室 / 教室名称 / 考场</td>
              <td>Room</td>
              <td></td>
              <td>教东-501</td>
            </tr>
            <tr>
              <td>校区 / 开课学院 / 任课教师 / 人数 / 学生所在学院</td>
              <td>Optional context columns</td>
              <td></td>
              <td>仙林 / 20130095/李欣</td>
            </tr>
          </tbody>
        </table>
        <p className="format-note">
          Accepted time formats include <code>2026-11-03(13:30-15:20)</code>,{' '}
          <code>2026年11月3日 13:30～15:20</code>, <code>2026/11/3 9:00</code>, plain Excel
          date cells, full-width punctuation, and more. If only a start time is given, a
          standard 110-minute exam is assumed. Rows that cannot be parsed are listed
          under “Import notes” instead of failing silently. CSV files in UTF-8,
          UTF-16 or legacy GBK encodings are all supported.
        </p>
      </details>
    </section>
  );
}
