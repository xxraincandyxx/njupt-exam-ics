import type { Exam } from '../types';
import { KAO_PNG } from './brand';

/**
 * Composes the portrait overview image (SVG, 900 × dynamic height) from the
 * selected exams. The caller rasterizes it.
 */
export type OverviewTheme = 'light' | 'dark';

const PALETTES = {
  light: {
    bgTop: '#f8f6f1', bgBottom: '#f0ede5', card: '#fffefb', line: '#e7e2d6',
    ink: '#211e18', muted: '#7d7669', faint: '#a89f90', seal: '#b23a25',
    dotInk: '#211e18', codeBg: '#211e19', codeInk: '#ece7db', codeDim: '#8f8878',
  },
  dark: {
    bgTop: '#1e1b16', bgBottom: '#141210', card: '#26221c', line: '#37332a',
    ink: '#ece7db', muted: '#a59d8d', faint: '#8f8878', seal: '#c4472f',
    dotInk: '#ece7db', codeBg: '#211e19', codeInk: '#ece7db', codeDim: '#8f8878',
  },
} as const;

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wrapClasses(classes: string[], font: string, available: number): string[] {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.font = font;
  const lines: string[] = [];
  let line = '';
  for (const code of classes) {
    const next = line ? line + ' · ' + code : code;
    if (ctx.measureText(next).width <= available) {
      line = next;
      continue;
    }

    if (line) lines.push(line);
    line = '';
    for (const char of code) {
      if (line && ctx.measureText(line + char).width > available) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function buildOverviewSvg(
  exams: Exam[],
  opts: { lang: 'en' | 'zh'; title: string; sub: string; theme?: OverviewTheme },
): Promise<{ svg: string; width: number; height: number }> {
  const W = 900;
  const lang = opts.lang;
  const zh = opts.lang === 'zh';
  const C = PALETTES[opts.theme ?? 'light'];
  const SANS = `-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif`;
  const SERIF = `Georgia, 'Iowan Old Style', 'Songti SC', serif`;
  const MONO = `ui-monospace, 'SF Mono', Menlo, monospace`;

  const codeFont = getComputedStyle(document.documentElement).getPropertyValue('--font-code').trim();

  const pad = 70;
  const classFontSize = 23;
  const classLineHeight = 32;
  const classes = [...new Set(exams.flatMap((e) => e.classes))];
  const classFont = classFontSize + 'px ' + codeFont;
  await document.fonts.load(classFont, classes.join(' · '));
  const classLines = wrapClasses(classes, classFont, W - 2 * pad);
  const classHeight = classLines.length * classLineHeight;
  const headY = 250 + classHeight;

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
  <text x="${pad}" y="${y}" font-family="${escapeText(SERIF)}" font-size="34" font-weight="700" fill="${C.ink}">${g.label}</text>
  <text x="${W - pad}" y="${y}" text-anchor="end" font-size="22" fill="${C.faint}">${zh ? '共' : ''} ${g.exams.length} ${zh ? '场' : g.exams.length === 1 ? 'exam' : 'exams'}</text>
  <line x1="${pad}" y1="${y + 22}" x2="${W - pad}" y2="${y + 22}" stroke="${C.line}"/>`);
    y += 58;
    for (const e of g.exams) {
      const time_str = `${time(e.start)}–${time(e.end)}`;
      parts.push(`
  <g>
    <rect x="${pad}" y="${y}" width="${W - 2 * pad}" height="118" rx="14" fill="${C.card}" stroke="${C.line}"/>
    <rect x="${pad}" y="${y}" width="10" height="118" rx="5" fill="${C.seal}"/>
    <text x="${pad + 40}" y="${y + 46}" font-family="${escapeText(e.courseName ? SERIF : codeFont)}" ${e.courseName ? '' : 'data-code=""'} font-size="30" font-weight="700" fill="${C.ink}">${escapeText(e.courseName || e.courseCode)}</text>
    <text x="${pad + 40}" y="${y + 88}" font-family="${escapeText(MONO)}" font-size="24" font-weight="600" fill="${C.seal}">${time_str}</text>
    <text x="${pad + 40 + time_str.length * 14.5 + 20}" y="${y + 88}" font-size="23" fill="${C.muted}">${escapeText(e.room || '')}${e.campus ? ` · ${escapeText(e.campus)}` : ''}</text>
  </g>`);
      y += 140;
    }
    y += 26;
  }

  const height = y + 170;
  const count = exams.length;
  const days = groups.length;
  const sub = opts.sub.replace('{n}', String(count)).replace('{d}', String(days));

  return {
    width: W,
    height,
    svg: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" font-family="${escapeText(SANS)}">
  <defs>
    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.bgTop}"/>
      <stop offset="1" stop-color="${C.bgBottom}"/>
    </linearGradient>
    <pattern id="dg" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.6" fill="${C.dotInk}" opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${height}" fill="url(#pg)"/>
  <rect width="${W}" height="${height}" fill="url(#dg)"/>

  <rect x="${pad}" y="96" width="64" height="64" rx="14" fill="${C.seal}"/>
  <image x="${pad + 13}" y="107" width="38" height="42" href="data:image/png;base64,${KAO_PNG}"/>
  <text x="${pad + 86}" y="132" font-family="${escapeText(SERIF)}" font-size="50" font-weight="700" fill="${C.ink}" letter-spacing="-0.5">${escapeText(opts.title)}</text>
  <text x="${pad + 88}" y="176" font-size="26" fill="${C.muted}">${escapeText(sub)}</text>
  ${classLines.map((line, i) =>
    `<text x="${pad}" y="${212 + i * classLineHeight}" data-code="" font-family="${escapeText(codeFont)}" font-size="${classFontSize}" fill="${C.muted}">${escapeText(line)}</text>`
  ).join('\n')}
  <line x1="${pad}" y1="${212 + classHeight}" x2="${W - pad}" y2="${212 + classHeight}" stroke="${C.line}"/>

  ${parts.join('\n')}

  <line x1="${pad}" y1="${height - 118}" x2="${W - pad}" y2="${height - 118}" stroke="${C.line}"/>
  <rect x="${pad}" y="${height - 86}" width="44" height="44" rx="10" fill="${C.seal}"/>
  <image x="${pad + 9}" y="${height - 77}" width="26" height="28" href="data:image/png;base64,${KAO_PNG}"/>
  <text x="${pad + 60}" y="${height - 56}" font-size="22" fill="${C.muted}">NJUPT Exams → Calendar</text>
  <text x="${pad}" y="${height - 26}" font-size="19" fill="${C.faint}">${zh ? '由本工具生成 · 时间以教务处官方通知为准' : 'Generated locally · always verify against official announcements'}</text>
</svg>`,
  };
}


/** SVG images cannot access the page's web fonts. Draw code labels on the
 * document canvas so they can use the loaded Source Code Pro face. */
export async function renderOverview(
  ...args: Parameters<typeof buildOverviewSvg>
): Promise<HTMLCanvasElement> {
  const { svg, width, height } = await buildOverviewSvg(...args);
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw new Error('Invalid overview SVG');
  const root = doc.documentElement;
  const labels = Array.from(root.querySelectorAll('text[data-code]'), el => {
    const family = el.getAttribute('font-family') ?? root.getAttribute('font-family');
    const font = `${el.getAttribute('font-weight') ?? 400} ${el.getAttribute('font-size')}px ${family}`;
    el.remove();
    return { el, font, text: el.textContent ?? '' };
  });
  await Promise.all(labels.map(({ font, text }) => document.fonts.load(font, text)));

  const background = new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(background);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.scale(2, 2);
    ctx.drawImage(image, 0, 0, width, height);
    for (const { el, font, text } of labels) {
      ctx.font = font;
      ctx.fillStyle = el.getAttribute('fill') ?? 'black';
      ctx.textAlign = el.getAttribute('text-anchor') === 'end' ? 'right' : 'left';
      ctx.letterSpacing = (el.getAttribute('letter-spacing') ?? '0') + 'px';
      ctx.fillText(text, Number(el.getAttribute('x')), Number(el.getAttribute('y')));
    }
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
