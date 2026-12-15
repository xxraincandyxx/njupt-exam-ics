import * as XLSX from 'xlsx';
import type { Exam, ExamField, ParseResult, SkippedRow } from '../types';

/**
 * Robust parser for exam-schedule tables (.xlsx / .xls / .csv).
 *
 * Design goals:
 *  - Find the header row even if the sheet has title/banner rows above it.
 *  - Map columns by Chinese/English synonyms, tolerant of extra columns,
 *    reordered columns, stray whitespace and full-width punctuation.
 *  - Parse many time spellings: `2026-11-03(13:30-15:20)`, `2026年11月3日
 *    13:30~15:20`, `2026/11/3 9:00-10:50`, pure Excel date cells, etc.
 *  - Never crash on a bad row: skip it and report why.
 */

export class ParseError extends Error {}

const UTF8_DECODER = new TextDecoder('utf-8');

/** Decode CSV/TSV bytes, tolerating UTF-8/UTF-16 and legacy GBK encodings. */
function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Not valid UTF-8 — very likely a GBK export from Chinese Excel.
    try {
      return new TextDecoder('gbk').decode(bytes);
    } catch {
      return UTF8_DECODER.decode(bytes);
    }
  }
}

/** Default exam length when the source only gives a start time. */
const DEFAULT_DURATION_MIN = 110;

/** Lookup order matters for the fuzzy pass: first match claims the cell. */
const FIELD_SYNONYMS: Array<[ExamField, string[]]> = [
  ['time', ['考试时间', '时间', '考试日期时间', '日期时间', 'exam time', 'time']],
  ['room', ['考试教室', '教室名称', '考场名称', '考试地点', '考场', '教室', '地点', 'room', 'location']],
  // 教学班组成 is how the university-wide table (e.g. the “学校组织19-20周” /
  // weeks 19–20 schedule) labels the administrative classes of a teaching class.
  ['classes', ['班级名称', '教学班组成', '行政班级', '考试班级', '上课班级', '班级列表', '班级', 'class', 'classes']],
  ['courseCode', ['课程代码', '课程编号', '课程号', 'course code', 'code']],
  ['courseName', ['课程名称', '课程名', '课程', '科目', 'course name', 'course']],
  ['teachers', ['任课教师', '任课老师', '监考教师', '教师', '老师', '监考', 'teacher', 'teachers']],
  ['studentCount', ['考试人数', '选课人数', '学生人数', '人数', 'students', 'count']],
  ['campus', ['校区', '校园', 'campus']],
  ['college', ['开课学院', '开课单位', '开设学院', '学院', 'college', 'school']],
  ['studentColleges', ['学生所在学院', '学生学院', '学生院系', '所在学院']],
];

const REQUIRED_FIELDS: ExamField[] = ['classes', 'time'];

/** Lowercase and strip spaces/punctuation so header matching is forgiving. */
function normHeader(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\s:：*（）()、,，.·．\-_—–=[\]{}"'「」『』【】]/g, '')
    .trim();
}

function toHalfWidth(s: string): string {
  return s.replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  );
}

function cellText(v: unknown): string {
  if (v == null) return '';
  if (v instanceof Date) {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
  }
  return toHalfWidth(String(v)).trim();
}

/** Split a list cell ("A,B，C；D") into clean tokens. */
export function splitList(v: unknown): string[] {
  const s = cellText(v);
  if (!s) return [];
  return s
    .split(/[,，;；、|\n\r\t]+| {2,}/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** `"20130095/李欣"` → `"李欣"`; plain names pass through. */
function parseTeachers(v: unknown): string[] {
  return splitList(v).map((t) => {
    const m = /^\d+\/(.+)$/.exec(t);
    return m ? m[1].trim() : t;
  });
}

interface TimeInterval {
  start: Date;
  end: Date;
}

const DATE_RE =
  /(\d{4})\s*[年./\-]\s*(\d{1,2})\s*[月./\-]\s*(\d{1,2})\s*日?(?!\d)/;

/** Parse the many time spellings exam tables use. Returns null if hopeless. */
export function parseExamTime(v: unknown): TimeInterval | null {
  const endFrom = (start: Date) =>
    new Date(start.getTime() + DEFAULT_DURATION_MIN * 60_000);

  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return { start: v, end: endFrom(v) };
  }

  if (typeof v === 'number' && Number.isFinite(v)) {
    // Excel serial date (days since 1899-12-30, may carry a time fraction).
    const ms = Math.round((v - 25569) * 86_400_000);
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    const local = new Date(
      d.getUTCFullYear(),
      d.getUTCMonth(),
      d.getUTCDate(),
      d.getUTCHours(),
      d.getUTCMinutes(),
    );
    return { start: local, end: endFrom(local) };
  }

  const s = toHalfWidth(cellText(v));
  if (!s) return null;

  // A cell like "13:3-15:20" is corrupted, not a 13:03 exam — reject it
  // instead of silently inventing an instant.
  if (/\d{1,2}\s*:\s*\d(\D|$)/.test(s)) return null;

  const dm = DATE_RE.exec(s);
  const times = [...s.matchAll(/(\d{1,2})\s*:\s*(\d{2})(?!\d)/g)].map((m) => ({
    h: Number(m[1]),
    m: Number(m[2]),
  }));

  const validTime = (t: { h: number; m: number }) =>
    t.h >= 0 && t.h <= 23 && t.m >= 0 && t.m <= 59;
  const okTimes = times.filter(validTime);
  if (!dm || okTimes.length === 0) return null;

  // 上午/下午 (AM/PM): 下午 shifts hours 1–11 by +12; 上午12 is midnight.
  const isAM = /(?:上午|am)/i.test(s);
  const isPM = /(?:下午|pm)/i.test(s);
  const applyMeridiem = (h: number): number => {
    if (isPM && h >= 1 && h <= 11) return h + 12;
    if (isAM && h === 12) return 0;
    return h;
  };

  const y = Number(dm[1]);
  const mo = Number(dm[2]);
  const d = Number(dm[3]);
  const startH = applyMeridiem(okTimes[0].h);
  if (startH > 23) return null; // e.g. “下午13:00” is contradictory
  const start = new Date(y, mo - 1, d, startH, okTimes[0].m);
  // Local construction can land in a DST gap outside China; harmless for
  // China-schedule use, which is this tool's only scope.
  if (
    start.getFullYear() !== y ||
    start.getMonth() !== mo - 1 ||
    start.getDate() !== d
  ) {
    return null;
  }

  let end: Date;
  if (okTimes.length >= 2) {
    const endH = applyMeridiem(okTimes[1].h);
    if (endH > 23) return null;
    end = new Date(y, mo - 1, d, endH, okTimes[1].m);
    if (end.getTime() <= start.getTime()) end = endFrom(start);
  } else {
    end = endFrom(start);
  }
  return { start, end };
}

/** FNV-1a 32-bit hash → stable short id. Collision odds stay negligible at
 *  exam-table scale (~n²/2³³); a collision would merge two calendar events. */
function hashId(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function mapHeaderRow(cells: unknown[]): Partial<Record<ExamField, number>> {
  const texts = cells.map((c) => normHeader(cellText(c)));
  const used = new Set<number>();
  const map: Partial<Record<ExamField, number>> = {};

  // Pass 1: exact synonym match — unambiguous.
  for (const [field, syns] of FIELD_SYNONYMS) {
    for (let c = 0; c < texts.length; c++) {
      if (used.has(c)) continue;
      if (syns.includes(texts[c])) {
        map[field] = c;
        used.add(c);
        break;
      }
    }
  }

  // Pass 2: substring match for near-miss headers ("期末考试时间" etc.),
  // longest synonym wins; each cell is claimed by at most one field.
  for (const [field, syns] of FIELD_SYNONYMS) {
    if (map[field] !== undefined) continue;
    let bestCol = -1;
    let bestSyn = '';
    for (let c = 0; c < texts.length; c++) {
      if (used.has(c) || !texts[c]) continue;
      for (const syn of syns) {
        if (texts[c].includes(syn) && syn.length > bestSyn.length) {
          bestCol = c;
          bestSyn = syn;
        }
      }
    }
    if (bestCol >= 0) {
      map[field] = bestCol;
      used.add(bestCol);
    }
  }

  return map;
}

export function parseWorkbookData(
  data: ArrayBuffer,
  sourceLabel: string,
  fileName: string,
): ParseResult {
  let wb: XLSX.WorkBook;
  const bytes = new Uint8Array(data);
  const magic32 = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b; // “PK” zip — .xlsx
  const isOle = magic32 === 0xd0cf11e0; // OLE2 compound file — legacy .xls
  try {
    if (isZip || isOle) {
      wb = XLSX.read(bytes, { type: 'array', cellDates: true });
    } else {
      // Text table (CSV / TSV) — decode ourselves so GBK exports work.
      wb = XLSX.read(decodeText(bytes), { type: 'string', cellDates: true });
    }
  } catch (err) {
    throw new ParseError(
      `Could not read “${fileName}” — is it a valid .xlsx / .xls / .csv file? (${String(err)})`,
    );
  }

  const ws = wb.Sheets[wb.SheetNames[0]];
  if (!ws) throw new ParseError(`“${fileName}” has no sheets.`);
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, {
    header: 1,
    defval: null,
    raw: true,
  });
  if (rows.length === 0) {
    throw new ParseError(`“${fileName}” is empty.`);
  }

  // Scan the first rows for the most convincing header.
  let headerIdx = -1;
  let headerMap: Partial<Record<ExamField, number>> = {};
  let bestScore = -1;
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    const m = mapHeaderRow(rows[i]);
    const score = Object.keys(m).length;
    if (score > bestScore) {
      bestScore = score;
      headerIdx = i;
      headerMap = m;
    }
    if (score >= 7) break;
  }

  const missing = REQUIRED_FIELDS.filter((f) => headerMap[f] === undefined);
  const hasCourse =
    headerMap.courseName !== undefined || headerMap.courseCode !== undefined;
  if (headerIdx < 0 || missing.length > 0 || !hasCourse) {
    throw new ParseError(
      `Could not find the required columns in “${fileName}”. ` +
        `Need at least: 考试时间 (exam time), 班级 (classes) and 课程 (course name or code).`,
    );
  }

  const exams: Exam[] = [];
  const skipped: SkippedRow[] = [];
  const seenKeys = new Set<string>();
  const mapping: Partial<Record<ExamField, string>> = {};
  for (const [field, col] of Object.entries(headerMap)) {
    mapping[field as ExamField] = cellText(rows[headerIdx][col as number]);
  }

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    const rowNo = i + 1;
    const isEmpty = (row ?? []).every((c) => cellText(c) === '');
    if (isEmpty) continue;

    const courseName = headerMap.courseName !== undefined
      ? cellText(row[headerMap.courseName])
      : '';
    const courseCode = headerMap.courseCode !== undefined
      ? cellText(row[headerMap.courseCode])
      : '';
    const classes = headerMap.classes !== undefined
      ? splitList(row[headerMap.classes])
      : [];
    const time = headerMap.time !== undefined
      ? parseExamTime(row[headerMap.time])
      : null;

    if (!courseName && !courseCode) {
      skipped.push({ row: rowNo, reason: 'No course name or code' });
      continue;
    }
    if (classes.length === 0) {
      skipped.push({ row: rowNo, reason: 'No class (班级) listed' });
      continue;
    }
    if (!time) {
      skipped.push({ row: rowNo, reason: `Unparseable exam time: “${cellText(row[headerMap.time!])}”` });
      continue;
    }

    const room = headerMap.room !== undefined
      ? cellText(row[headerMap.room])
      : '';
    const campus = headerMap.campus !== undefined
      ? cellText(row[headerMap.campus])
      : '';
    const college = headerMap.college !== undefined
      ? cellText(row[headerMap.college])
      : '';
    const studentCount = headerMap.studentCount !== undefined
      ? cellText(row[headerMap.studentCount])
      : '';
    const studentColleges = headerMap.studentColleges !== undefined
      ? splitList(row[headerMap.studentColleges])
      : [];

    const key = [
      courseCode,
      courseName,
      time.start.getTime(),
      time.end.getTime(),
      room,
      campus,
      classes.map((c) => c.toUpperCase()).sort().join('|'),
    ].join('#');

    if (seenKeys.has(key)) {
      skipped.push({ row: rowNo, reason: 'Duplicate row (ignored)' });
      continue;
    }
    seenKeys.add(key);

    exams.push({
      id: hashId(key),
      key,
      campus,
      college,
      courseCode,
      courseName,
      classes,
      teachers: headerMap.teachers !== undefined
        ? parseTeachers(row[headerMap.teachers])
        : [],
      studentCount,
      start: time.start,
      end: time.end,
      room,
      studentColleges,
      sources: [sourceLabel],
    });
  }

  return {
    exams,
    skipped,
    totalRows: Math.max(0, rows.length - headerIdx - 1),
    mapping,
  };
}

/** Merge exams from several datasets, collapsing identical rows. */
export function mergeExams(all: Exam[]): Exam[] {
  const byKey = new Map<string, Exam>();
  for (const e of all) {
    const existing = byKey.get(e.key);
    if (existing) {
      for (const s of e.sources) {
        if (!existing.sources.includes(s)) existing.sources.push(s);
      }
    } else {
      byKey.set(e.key, {
        ...e,
        classes: [...e.classes],
        teachers: [...e.teachers],
        studentColleges: [...e.studentColleges],
        sources: [...e.sources],
      });
    }
  }
  return [...byKey.values()];
}
