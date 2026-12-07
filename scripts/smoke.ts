/**
 * Smoke test for the exam-table parser.
 *   pnpm smoke
 * Runs the parser against the real datasets in data/ plus a few synthetic
 * messy tables, and fails loudly if expectations break.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseExamTime, parseWorkbookData, splitList, ParseError } from '../src/lib/parse';
import { buildIcs } from '../src/lib/ics';
import type { Exam } from '../src/types';

let failures = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) {
    console.log(`  ok  ${name}`);
  } else {
    failures++;
    console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

// ---------- unit-ish checks on helpers ----------
const t1 = parseExamTime('2026-11-03(13:30-15:20)');
check('standard NJUPT time string', !!t1 && t1.start.getHours() === 13 && t1.end.getHours() === 15);

const t2 = parseExamTime('２０２６年１１月３日 １３：３０～１５：２０');
check('full-width 年月日 with wave dash', !!t2 && t2.start.getDate() === 3);

const t3 = parseExamTime('2026/1/13 9:00');
check('single time → default duration', !!t3 && t3.end.getTime() - t3.start.getTime() === 110 * 60_000);

const t4 = parseExamTime(new Date(2026, 0, 12, 9, 0));
check('Excel date cell', !!t4 && t4.start.getFullYear() === 2026);

const t5 = parseExamTime('no time here');
check('garbage returns null', t5 === null);

check('splitList full-width separators', JSON.stringify(splitList('B230101，B230102；B240103')) === JSON.stringify(['B230101', 'B230102', 'B240103']));
check('splitList keeps (CW) suffix', JSON.stringify(splitList('B220604(CW),B230101')) === JSON.stringify(['B220604(CW)', 'B230101']));

// ---------- real data ----------
const dataDir = join(import.meta.dirname, '..', 'data');
const files = readdirSync(dataDir).filter((f) => /\.(xlsx|xls|csv)$/i.test(f));
check('datasets present', files.length >= 1, String(files));

let totalExams = 0;
for (const f of files) {
  const res = parseWorkbookData(readFileSync(join(dataDir, f)), f, f);
  totalExams += res.exams.length;
  console.log(`\n${f}: ${res.exams.length} exams, ${res.skipped.length} skipped of ${res.totalRows} rows`);
  console.log('  mapping:', JSON.stringify(res.mapping));
  check(`${f}: parsed most rows`, res.exams.length > 0);
  check(`${f}: low skip rate`, res.skipped.length <= res.totalRows * 0.05, `${res.skipped.length}/${res.totalRows}`);
  const bad = res.exams.filter(
    (e: Exam) => !(e.start instanceof Date) || !(e.end instanceof Date) || e.classes.length === 0 || !(e.courseName || e.courseCode),
  );
  check(`${f}: all exams well-formed`, bad.length === 0, JSON.stringify(bad[0]));

  // ids must be unique within a file
  const ids = new Set(res.exams.map((e) => e.id));
  check(`${f}: unique ids`, ids.size === res.exams.length, `${ids.size} vs ${res.exams.length}`);
}

// stability: same input → same ids
{
  const f = files[0];
  const a = parseWorkbookData(readFileSync(join(dataDir, f)), f, f);
  const b = parseWorkbookData(readFileSync(join(dataDir, f)), f, f);
  check('ids stable across runs', a.exams.every((e, i) => e.id === b.exams[i].id));
}

// ---------- synthetic messy table (simulates a user upload) ----------
const messy = [
  ['某学期考试安排'].join(','),
  ['课程名称', '考试时间', '教室', '班级名称', '任课教师', '校区', '人数', '备注'].join(','),
  ['高等数学', '2026年1月12日 上午9:00-11:00', '教2-101', 'B240101；B240102', '20240001/张三', '仙林', '120', '闭卷'].join(','),
  ['大学英语', '2026-1-13 9:00', '教2-102', 'B240103 , B240104', '李四', '仙林', '90', ''].join(','),
  ['物理实验', '时间待定', '教2-103', 'B240105', '王五', '仙林', '30', ''].join(','),
  ['', '', '', '', '', '', '', ''].join(','),
  ['软件工程', '2026/01/15 14:00~15:50', '教3-201', '', '赵六', '仙林', '60', ''].join(','),
  ['高等数学', '2026年1月12日 上午9:00-11:00', '教2-101', 'B240101；B240102', '20240001/张三', '仙林', '120', '闭卷'].join(','),
].join('\n');

/** Exact-size ArrayBuffer for a string (Buffer's .buffer is pooled!). */
const bytesOf = (s: string): ArrayBuffer => new TextEncoder().encode(s).buffer as ArrayBuffer;
const fileBytes = (p: string): ArrayBuffer => {
  const b = readFileSync(p);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};

const messyRes = parseWorkbookData(bytesOf(messy), 'messy', 'messy.csv');
check('messy: header row found below banner', messyRes.mapping.courseName === '课程名称', JSON.stringify(messyRes.mapping));
check('messy: 2 good exams', messyRes.exams.length === 2, String(messyRes.exams.length));
check(
  'messy: skip reasons recorded',
  messyRes.skipped.length === 3 &&
    messyRes.skipped.some((s) => s.reason.includes('time')) &&
    messyRes.skipped.some((s) => s.reason.includes('class')) &&
    messyRes.skipped.some((s) => s.reason.includes('Duplicate')),
  JSON.stringify(messyRes.skipped),
);
check('messy: am/pm prefix tolerated', messyRes.exams[0]?.start.getHours() === 9, String(messyRes.exams[0]?.start));
check('messy: teacher id stripped', messyRes.exams[0]?.teachers[0] === '张三', String(messyRes.exams[0]?.teachers[0]));
check('messy: duplicate row collapsed', messyRes.exams.filter((e) => e.courseName === '高等数学').length === 1);

// missing required columns must raise ParseError
try {
  parseWorkbookData(bytesOf('a,b,c\n1,2,3'), 'x', 'bad.csv');
  check('missing headers → ParseError', false, 'no error thrown');
} catch (err) {
  check('missing headers → ParseError', err instanceof ParseError);
}

// legacy GBK-encoded CSV (typical Chinese Excel export)
try {
  const gbkPath = '/tmp/messy_gbk.csv';
  if (existsSync(gbkPath)) {
    const gbkRes = parseWorkbookData(fileBytes(gbkPath), 'gbk', 'gbk.csv');
    check('GBK csv decodes', gbkRes.exams.length === 5 && gbkRes.exams[0].courseName.length > 0, String(gbkRes.exams.length));
  }
} catch (err) {
  check('GBK csv decodes', false, String(err));
}

// ---------- ICS generation ----------
{
  const f = files[0];
  const res = parseWorkbookData(readFileSync(join(dataDir, f)), f, f);
  const ics = buildIcs(res.exams.slice(0, 5), { calendarName: 'NJUPT Exams', reminderMinutes: 30 });
  const lines = ics.split('\r\n');
  check('ics: VTIMEZONE block', ics.includes('BEGIN:VTIMEZONE') && ics.includes('TZID:Asia/Shanghai'));
  check('ics: TZID datetimes', ics.includes('DTSTART;TZID=Asia/Shanghai:'));
  check('ics: UID + DTSTAMP present', lines.some((l) => l.startsWith('UID:')) && lines.some((l) => l.startsWith('DTSTAMP:')));
  check('ics: VALARM emitted', ics.includes('BEGIN:VALARM') && ics.includes('TRIGGER:-PT30M'));
  check('ics: text escaping', ics.includes('\\,') || ics.includes('\\;') || ics.includes('\\n'));
  check('ics: no line exceeds 75 octets', lines.every((l) => new TextEncoder().encode(l).length <= 75));
  check('ics: ends with CRLF', ics.endsWith('END:VCALENDAR\r\n'));
  check('ics: five VEVENTs', (ics.match(/BEGIN:VEVENT/g) ?? []).length === 5);
}

console.log(`\n${failures === 0 ? 'ALL PASS' : `${failures} FAILURE(S)`} — ${totalExams} real exams parsed`);
process.exit(failures === 0 ? 0 : 1);
