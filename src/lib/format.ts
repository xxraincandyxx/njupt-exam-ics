import type { Exam } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');

/** "2026-11-03" — stable key for grouping by calendar day. */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const fmtDayLong = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const fmtDayLongZh = new Intl.DateTimeFormat('zh-CN', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});
const fmtDayShortEn = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fmtDayShortZh = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' });
const fmtWeekdayShortZh = new Intl.DateTimeFormat('zh-CN', { weekday: 'short' });
const fmtTimeFmt = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** "Tuesday, Nov 3, 2026" / "2026年11月3日星期二" */
export const formatDay = (d: Date, lang: 'en' | 'zh' = 'en') =>
  lang === 'zh' ? fmtDayLongZh.format(d) : fmtDayLong.format(d);

/** "11月5日 周三" (zh) / "Nov 5" (en) — inline next to the time. */
export const formatDayShort = (d: Date, lang: 'en' | 'zh') =>
  lang === 'zh'
    ? `${fmtDayShortZh.format(d)} ${fmtWeekdayShortZh.format(d)}`
    : fmtDayShortEn.format(d);

const formatTime = (d: Date) => fmtTimeFmt.format(d);

export const formatRange = (a: Date, b: Date) =>
  `${formatTime(a)}–${formatTime(b)}`;

/** True when two exam sessions share any wall-clock time. */
const overlaps = (a: Exam, b: Exam) =>
  a.start.getTime() < b.end.getTime() && b.start.getTime() < a.end.getTime();

/**
 * Detect time clashes among the given selection.
 * Returns Map<examId, other exams it overlaps with>.
 */
export function findConflicts(exams: Exam[]): Map<string, Exam[]> {
  const map = new Map<string, Exam[]>();
  for (let i = 0; i < exams.length; i++) {
    for (let j = i + 1; j < exams.length; j++) {
      if (overlaps(exams[i], exams[j])) {
        const a = map.get(exams[i].id) ?? [];
        const b = map.get(exams[j].id) ?? [];
        a.push(exams[j]);
        b.push(exams[i]);
        map.set(exams[i].id, a);
        map.set(exams[j].id, b);
      }
    }
  }
  return map;
}

export interface DayGroup {
  key: string;
  date: Date;
  exams: Exam[];
}

/** Group exams by calendar day, preserving the given (sorted) exam order. */
export function groupByDay(exams: Exam[]): DayGroup[] {
  const groups = new Map<string, DayGroup>();
  for (const e of exams) {
    const key = dayKey(e.start);
    let g = groups.get(key);
    if (!g) {
      g = { key, date: new Date(e.start.getFullYear(), e.start.getMonth(), e.start.getDate()), exams: [] };
      groups.set(key, g);
    }
    g.exams.push(e);
  }
  return [...groups.values()];
}
