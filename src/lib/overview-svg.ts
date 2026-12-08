import type { Exam } from '../types';
import { KAO_PNG } from './brand';

/**
 * Composes the portrait overview image (SVG, 900 × dynamic height) from the
 * selected exams. Pure string building — the caller rasterizes it.
 */
export function buildOverviewSvg(
  exams: Exam[],
  opts: { lang: 'en' | 'zh'; title: string; sub: string },
): { svg: string; width: number; height: number } {
  const W = 900;
  const lang = opts.lang;
  const zh = opts.lang === 'zh';
  const SANS = `-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif`;
  const SERIF = `Georgia, 'Iowan Old Style', 'Songti SC', serif`;
  const MONO = `ui-monospace, 'SF Mono', Menlo, monospace`;

  const pad = 70;
  const headY = 250;

  // group by day (input is already sorted)
  const groups: Array<{ key: string; label: string; exams: Exam[] }> = [];
  for (const e of exams) {
    const d = e.start;
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    let g = groups.find((x) => x.key === key);
    if (!g) {
      const label =
        lang === 'zh'
          ? `${d.getMonth() + 1}月${d.getDate()}日 周${'日一二三四五六'[d.getDay()]}`
          : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      g = { key, label, exams: [] };
      groups.push(g);
    }
    g.exams.push(e);
  }

  const time = (d: Date) =>
    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  let y = headY;
  const parts: string[] = [];

  for (const g of groups) {
    parts.push(`
  <text x="${pad}" y="${y}" font-family="${SERIF}" font-size="34" font-weight="700" fill="#211e18">${g.label}</text>
  <text x="${W - pad}" y="${y}" text-anchor="end" font-size="22" fill="#a89f90">${zh ? '共' : ''} ${g.exams.length} ${zh ? '场' : g.exams.length === 1 ? 'exam' : 'exams'}</text>
  <line x1="${pad}" y1="${y + 22}" x2="${W - pad}" y2="${y + 22}" stroke="#e7e2d6"/>`);
    y += 58;
    for (const e of g.exams) {
      const time_str = `${time(e.start)}–${time(e.end)}`;
      parts.push(`
  <g>
    <rect x="${pad}" y="${y}" width="${W - 2 * pad}" height="118" rx="14" fill="#fffefb" stroke="#e7e2d6"/>
    <rect x="${pad}" y="${y}" width="10" height="118" rx="5" fill="#b23a25"/>
    <text x="${pad + 40}" y="${y + 46}" font-family="${SERIF}" font-size="30" font-weight="700" fill="#211e18">${e.courseName || e.courseCode}</text>
    <text x="${pad + 40}" y="${y + 88}" font-family="${MONO}" font-size="24" font-weight="600" fill="#b23a25">${time_str}</text>
    <text x="${pad + 40 + time_str.length * 14.5 + 20}" y="${y + 88}" font-size="23" fill="#7d7669">${e.room || ''}${e.campus ? ` · ${e.campus}` : ''}</text>
  </g>`);
      y += 140;
    }
    y += 26;
  }

  const height = y + 170;
  const count = exams.length;
  const days = groups.length;
  const classes = [...new Set(exams.flatMap((e) => e.classes))].slice(0, 6).join(' · ');
  const sub =
    opts.sub
      .replace('{n}', String(count))
      .replace('{d}', String(days))
      .replace('{classes}', classes) + (classes.length < 60 ? '' : ' …');

  return {
    width: W,
    height,
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" font-family="${SANS}">
  <defs>
    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f8f6f1"/>
      <stop offset="1" stop-color="#f0ede5"/>
    </linearGradient>
    <pattern id="dg" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.6" fill="#211e18" opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${height}" fill="url(#pg)"/>
  <rect width="${W}" height="${height}" fill="url(#dg)"/>

  <rect x="${pad}" y="96" width="64" height="64" rx="14" fill="#b23a25"/>
  <image x="${pad + 13}" y="107" width="38" height="42" href="data:image/png;base64,${KAO_PNG}"/>
  <text x="${pad + 86}" y="132" font-family="${SERIF}" font-size="50" font-weight="700" fill="#211e18" letter-spacing="-0.5">${opts.title}</text>
  <text x="${pad + 88}" y="176" font-size="26" fill="#7d7669">${sub}</text>
  <line x1="${pad}" y1="212" x2="${W - pad}" y2="212" stroke="#d6cfc0"/>

  ${parts.join('\n')}

  <line x1="${pad}" y1="${height - 118}" x2="${W - pad}" y2="${height - 118}" stroke="#e7e2d6"/>
  <rect x="${pad}" y="${height - 86}" width="44" height="44" rx="10" fill="#b23a25"/>
  <image x="${pad + 9}" y="${height - 77}" width="26" height="28" href="data:image/png;base64,${KAO_PNG}"/>
  <text x="${pad + 60}" y="${height - 56}" font-size="22" fill="#7d7669">NJUPT Exams → Calendar</text>
  <text x="${pad}" y="${height - 26}" font-size="19" fill="#a89f90">${zh ? '由本工具生成 · 时间以教务处官方通知为准' : 'Generated locally · always verify against official announcements'}</text>
</svg>`,
  };
}

