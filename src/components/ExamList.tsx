import type { Exam } from '../types';
import { formatDay, formatDayShort, formatRange, type DayGroup } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { IconAlert, IconClock, IconPin } from './icons';

/** Max class chips shown per row before collapsing into "+N more". */
const MAX_CLASSES = 10;

interface Props {
  groups: DayGroup[];
  excluded: Set<string>;
  conflicts: Map<string, Exam[]>;
  chipSet: Set<string>;
  /** Show the per-exam source label (only useful with multiple datasets). */
  showSources: boolean;
  onToggleExam: (id: string) => void;
  onToggleDay: (exams: Exam[]) => void;
}

export default function ExamList({
  groups,
  excluded,
  conflicts,
  chipSet,
  showSources,
  onToggleExam,
  onToggleDay,
}: Props) {
  const { t, lang } = useI18n();
  return (
    <div className="exam-list">
      {groups.map((g) => {
        const excludedCount = g.exams.filter((e) => excluded.has(e.id)).length;
        const allSelected = excludedCount === 0;
        const someSelected = excludedCount > 0 && excludedCount < g.exams.length;
        return (
          <div key={g.key} id={'exams-' + g.key} className="day-group" tabIndex={-1}>
            <div className="day-head">
              <label className="day-head-label">
                <input
                  type="checkbox"
                  className="check"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={() => onToggleDay(g.exams)}
                  aria-label={t('dayToggleAria', { d: formatDay(g.date, lang) })}
                />
                <span className="day-title">{formatDay(g.date, lang)}</span>
              </label>
              <span className="day-count">
                {t('daySelected', { sel: g.exams.length - excludedCount, total: g.exams.length })}
              </span>
            </div>
            {g.exams.map((e) => (
              <ExamRow
                key={e.id}
                exam={e}
                selected={!excluded.has(e.id)}
                conflictWith={conflicts.get(e.id) ?? []}
                chipSet={chipSet}
                showSource={showSources}
                onToggle={() => onToggleExam(e.id)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

interface RowProps {
  exam: Exam;
  selected: boolean;
  conflictWith: Exam[];
  chipSet: Set<string>;
  showSource: boolean;
  onToggle: () => void;
}

function ExamRow({ exam: e, selected, conflictWith, chipSet, showSource, onToggle }: RowProps) {
  const { t, lang } = useI18n();
  const shownClasses = e.classes.slice(0, MAX_CLASSES);
  const hidden = e.classes.length - shownClasses.length;
  const minutes = Math.max(1, Math.round((e.end.getTime() - e.start.getTime()) / 60000));

  return (
    <label className={`exam-row ${selected ? 'is-selected' : ''}`}>
      <input
        type="checkbox"
        className="check"
        checked={selected}
        onChange={onToggle}
        aria-label={
          selected
            ? t('excludeExam', { name: e.courseName || e.courseCode || t('thisExam') })
            : t('includeExam', { name: e.courseName || e.courseCode || t('thisExam') })
        }
      />
      <span className="exam-main">
        <span className="exam-top">
          <span className="exam-title">
            {e.courseName || (e.courseCode && <span className="code-font">{e.courseCode}</span>) || 'Untitled exam'}
          </span>
          {conflictWith.length > 0 && (
            <span
              className="badge-warn"
              title={t('overlapsTitle', {
                names: conflictWith.map((c) => c.courseName).filter(Boolean).join(', '),
              })}
            >
              <IconAlert />
              {t('overlaps', { n: conflictWith.length })}
            </span>
          )}
        </span>
        <span className="exam-meta">
          <span className="exam-time">
            <IconClock />
            <span className="exam-date">{formatDayShort(e.start, lang)}</span>
            <span className="exam-sep">·</span>
            {formatRange(e.start, e.end)}
            <span className="exam-dur"> · {t('durationMin', { n: minutes })}</span>
          </span>
          <span className="exam-room">
            <IconPin />
            {e.room || 'TBA'}
          </span>
          {e.campus && <span className="exam-campus">{e.campus}</span>}
        </span>
        <span className="exam-sub">
          {e.courseCode && <span className="exam-code">{e.courseCode}</span>}
          {e.college && <span>{e.college}</span>}
          {e.teachers.length > 0 && <span>{e.teachers.join(', ')}</span>}
          {e.studentCount && <span>{t('students', { n: e.studentCount })}</span>}
          {showSource && e.sources.length > 0 && (
            <span className="exam-src">{e.sources.join(' · ')}</span>
          )}
        </span>
        <span className="exam-classes">
          {shownClasses.map((c) => (
            <span key={c} className={`cls ${chipSet.has(c.toUpperCase()) ? 'cls-hl' : ''}`}>
              {c}
            </span>
          ))}
          {hidden > 0 && (
            <span className="cls-more" title={e.classes.slice(MAX_CLASSES).join(' ')}>
              {t('clsMore', { n: hidden })}
            </span>
          )}
        </span>
      </span>
    </label>
  );
}
