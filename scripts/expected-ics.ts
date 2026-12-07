/**
 * Builds the ICS the app would produce for a given selection and writes it to
 * stdout, so it can be byte-diffed against a browser download:
 *   tsx scripts/expected-ics.ts B230101 B231803 > expected.ics
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseWorkbookData, mergeExams } from '../src/lib/parse';
import { buildIcs } from '../src/lib/ics';

const labels: Record<string, string> = {};
for (const d of JSON.parse(readFileSync('public/data/index.json', 'utf8')).datasets) {
  labels[d.file] = d.label;
}

const exams = mergeExams(
  Object.entries(labels).flatMap(([f, label]) =>
    parseWorkbookData(readFileSync(join('public/data', f)), label, f).exams,
  ),
);

const wanted = process.argv.slice(2).map((c) => c.toUpperCase());
const selected = exams
  .filter((e) => e.classes.some((c) => wanted.includes(c.toUpperCase())))
  .sort(
    (a, b) =>
      a.start.getTime() - b.start.getTime() ||
      a.courseName.localeCompare(b.courseName, 'zh') ||
      a.room.localeCompare(b.room, 'zh'),
  );

writeFileSync(
  process.env.OUT ?? 'shots/expected-combined.ics',
  buildIcs(selected, { calendarName: 'NJUPT Exams' }),
);
console.error(`wrote ${selected.length} exams`);
