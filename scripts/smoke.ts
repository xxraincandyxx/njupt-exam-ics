/**
 * Smoke test for the exam-table parser.
 *   pnpm smoke
 * Runs the parser against the real datasets in data/ plus a few synthetic
 * messy tables, and fails loudly if expectations break.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseExamTime, parseWorkbookData, splitList, ParseError } from '../src/lib/parse';
import { buildIcs } from '../src/lib/ics';
import { cohortOf, cohortOffers, findConflicts, groupByDay, dayKey } from '../src/lib/format';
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

const t6 = parseExamTime('2026年1月12日 下午2:00-4:00');
check('下午 shifts +12h', !!t6 && t6.start.getHours() === 14 && t6.end.getHours() === 16);

const t7 = parseExamTime('2026-1-13 上午12:30');
check('上午12 → 00:30', !!t7 && t7.start.getHours() === 0 && t7.start.getMinutes() === 30);

const t8 = parseExamTime('2026-11-03 13:3-15:20');
check('malformed minutes rejected, not invented', t8 === null);

const t9 = parseExamTime('2026-11-031 13:30-15:20');
check('trailing day digit rejected', t9 === null);

const t10 = parseExamTime('2026-11-03(13:30-15:20)');
check('standard time still parses after tightening', !!t10 && t10.start.getHours() === 13);

check('splitList full-width separators', JSON.stringify(splitList('B230101，B230102；B240103')) === JSON.stringify(['B230101', 'B230102', 'B240103']));
check('splitList keeps (CW) suffix', JSON.stringify(splitList('B220604(CW),B230101')) === JSON.stringify(['B220604(CW)', 'B230101']));

// ---------- real data ----------
const dataDir = join(import.meta.dirname, '..', 'data');
const files = readdirSync(dataDir)
  .filter((f) => /\.(xlsx|xls|csv)$/i.test(f))
  .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
check('datasets present', files.length >= 1, String(files));

let totalExams = 0;
for (const f of files) {
  const res = parseWorkbookData(readFileSync(join(dataDir, f)), f, f);
  totalExams += res.exams.length;
  console.log(`\n${f}: ${res.exams.length} exams, ${res.skipped.length} skipped of ${res.totalRows} rows`);
  console.log('  mapping:', JSON.stringify(res.mapping));
  check(`${f}: parsed most rows`, res.exams.length > 0);
  check(`${f}: skip rate ≤5% (bundled-data quality gate)`, res.skipped.length <= res.totalRows * 0.05, `${res.skipped.length}/${res.totalRows}`);
  const bad = res.exams.filter(
    (e: Exam) => !(e.start instanceof Date) || !(e.end instanceof Date) || e.classes.length === 0 || !(e.courseName || e.courseCode),
  );
  check(`${f}: all exams well-formed`, bad.length === 0, JSON.stringify(bad[0]));

  // ids must not collide inside one file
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

// legacy GBK-encoded CSV (typical Chinese Excel export) — the fixture is
// real GBK bytes committed to the repo, so this path is tested everywhere
{
  const fixture = join(import.meta.dirname, 'fixtures', 'gbk-fixture.csv');
  const gbkRes = parseWorkbookData(fileBytes(fixture), 'gbk', 'gbk-fixture.csv');
  check(
    'GBK csv decodes',
    gbkRes.exams.length === 5 &&
      gbkRes.exams.every(
        (e) => e.courseName.length > 0 && e.campus.length > 0 && e.classes.length > 0,
      ),
    String(gbkRes.exams.length),
  );
}

// ---------- official university-wide table (学校组织19-20周) ----------
// Its class column is 教学班组成, lists mix “,” and “;”, rooms carry a
// full-width dash, and whole-cohort teaching classes sit under the cohort
// year alone — all of which must parse without dropping a row.
const uni = [
  ['校区', '开课学院', '课程代码', '课程名称', '教学班组成', '任课教师', '人数', '考试时间', '考试教室', '学生学院', '年级'],
  ['仙林', '外国语学院', 'WY150700S', '综合英语I-B（托福上）', 'Q250101,Q250102;Q250103', '20130461/孙崀', '73', '2027-01-08(08:00-09:50)', '教2－512', '贝尔英才学院', '2025'],
  ['仙林', '外国语学院', 'WY1012T0S', '大学英语II', '2026', '20130489/霍丹', '51', '2027-01-06(16:00-18:00)', '教2－303', '', '2026'],
  ['三牌楼', '理学院', 'LX1042F4S', '大学物理（下）', 'B230103,B230116', '20050057/陈伟(理学院)', '15', '2027-01-06(18:30-20:20)', '无1', '通信与信息工程学院', '2023'],
]
  // Fields are quoted so the “,” inside a class list stays in one cell.
  .map((r) => r.map((c) => `"${c}"`).join(','))
  .join('\n');
const uniRes = parseWorkbookData(bytesOf(uni), 'uni', 'uni.csv');
check(
  'uni: 教学班组成 / 学生学院 mapped, 年级 ignored',
  uniRes.mapping.classes === '教学班组成' &&
    uniRes.mapping.studentColleges === '学生学院' &&
    Object.keys(uniRes.mapping).length === 10,
  JSON.stringify(uniRes.mapping),
);
check('uni: 3 exams, none skipped', uniRes.exams.length === 3 && uniRes.skipped.length === 0, JSON.stringify(uniRes.skipped));
check(
  'uni: mixed , and ; class separators',
  JSON.stringify(uniRes.exams[0].classes) === JSON.stringify(['Q250101', 'Q250102', 'Q250103']),
  JSON.stringify(uniRes.exams[0].classes),
);
check(
  'uni: cohort-year class kept as a searchable token',
  JSON.stringify(uniRes.exams[1].classes) === JSON.stringify(['2026']) && uniRes.exams[1].studentColleges.length === 0,
  JSON.stringify(uniRes.exams[1].classes),
);
check(
  'uni: full-width room dash normalised, teacher note kept',
  uniRes.exams[0].room === '教2-512' && uniRes.exams[2].room === '无1' && uniRes.exams[2].teachers[0] === '陈伟(理学院)',
  `${uniRes.exams[0].room} / ${uniRes.exams[2].room} / ${uniRes.exams[2].teachers[0]}`,
);
check(
  'uni: 2-hour slot kept as given',
  uniRes.exams[1].end.getTime() - uniRes.exams[1].start.getTime() === 120 * 60_000,
);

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

// ---------- format.ts: conflicts / grouping ----------
const mkExam = (id: string, start: Date, end: Date): Exam => ({
  id,
  key: id,
  campus: '',
  college: '',
  courseCode: '',
  courseName: 'X',
  classes: ['B000000'],
  teachers: [],
  studentCount: '',
  start,
  end,
  room: '',
  studentColleges: [],
  sources: [],
});
const f1 = mkExam('a', new Date(2026, 0, 5, 9, 0), new Date(2026, 0, 5, 10, 50));
const f2 = mkExam('b', new Date(2026, 0, 5, 10, 30), new Date(2026, 0, 5, 12, 0)); // overlaps f1
const f3 = mkExam('c', new Date(2026, 0, 5, 10, 50), new Date(2026, 0, 5, 12, 20)); // back-to-back f1
check('conflict: overlapping pair detected', findConflicts([f1, f2]).size === 2);
check('conflict: back-to-back is clean', findConflicts([f1, f3]).size === 0);
const days = groupByDay([
  f1,
  mkExam('d', new Date(2026, 0, 6, 9, 0), new Date(2026, 0, 6, 10, 50)),
]);
check(
  'groupByDay: splits days in order',
  days.length === 2 && dayKey(days[0].date) === '2026-01-05',
);

// The university-wide table keys some whole-cohort teaching classes by year alone.
check(
  'cohortOf: letter + yy + 4 digits → year, suffix tolerated',
  cohortOf('B260401') === '2026' &&
    cohortOf('Q240101(RZ)') === '2024' &&
    cohortOf('2026') === undefined &&
    cohortOf('CS2101') === undefined,
);
const yearExam: Exam = {
  ...mkExam('y', new Date(2027, 0, 6, 16, 0), new Date(2027, 0, 6, 18, 0)),
  courseName: '大学英语I',
  classes: ['2026'],
};
check(
  'cohortOffers: year-keyed sessions offered once per cohort',
  JSON.stringify(cohortOffers([yearExam, f1], ['B260401', 'B260402'], new Set(['B260401', 'B260402']))) ===
    JSON.stringify([{ year: '2026', count: 1, courses: '大学英语I' }]),
);
check(
  'cohortOffers: silent when the year is already chosen or has no sessions',
  cohortOffers([yearExam], ['B260401'], new Set(['B260401', '2026'])).length === 0 &&
    cohortOffers([yearExam], ['B230101'], new Set(['B230101'])).length === 0,
);

console.log(`\n${failures === 0 ? 'ALL PASS' : `${failures} FAILURE(S)`} — ${totalExams} real exams parsed`);
process.exit(failures === 0 ? 0 : 1);
