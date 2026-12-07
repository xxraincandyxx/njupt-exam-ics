#!/usr/bin/node
/**
 * Generates four portrait promo cards (900×1600 SVG) for the README and
 * social sharing — docs/images/promo-*.svg.
 *
 * Pure vector: the UI mocks are redrawn in the site's design language, so
 * the cards stay crisp at any size. No dependencies.
 *
 *   node scripts/generate-promos.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'docs', 'images');

const INK = '#211e18';
const MUTED = '#7d7669';
const FAINT = '#a89f90';
const LINE = '#e7e2d6';
const LINE_STRONG = '#d6cfc0';
const SEAL = '#b23a25';
const SEAL_SOFT = '#f6eae5';
const CARD = '#fffefb';
const AMBER_BG = '#faf1dc';
const AMBER_INK = '#8a6a1f';
const PAPER = '#f5f2ec';
const SANS = `-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif`;
const SERIF = `Georgia, 'Iowan Old Style', 'Times New Roman', 'Songti SC', serif`;
const MONO = `ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;

const W = 900;
const H = 1600;
const M = 70; // side margin

/** Shared card scaffold: paper, kicker, headline, body, brand footer. */
function card({ kicker, head, body, art }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <text x="${M}" y="118" font-size="24" font-weight="600" letter-spacing="4" fill="${SEAL}">${kicker}</text>
  ${head
    .map(
      (line, i) =>
        `<text x="${M}" y="${240 + i * 84}" font-family="${SERIF}" font-size="64" font-weight="700" fill="${INK}" letter-spacing="-0.5">${line}</text>`,
    )
    .join('\n  ')}
  ${body
    .map(
      (line, i) =>
        `<text x="${M}" y="${420 + i * 46}" font-size="30" fill="${MUTED}">${line}</text>`,
    )
    .join('\n  ')}
  ${art}
  <line x1="${M}" y1="1470" x2="${W - M}" y2="1470" stroke="${LINE}"/>
  <rect x="${M}" y="1502" width="56" height="56" rx="12" fill="${SEAL}"/>
  <text x="${M + 28}" y="1541" text-anchor="middle" font-family="${SERIF}" font-size="30" font-weight="600" fill="#fffdf9">考</text>
  <text x="${M + 76}" y="1538" font-size="26" fill="${MUTED}">NJUPT Exams → Calendar</text>
</svg>
`;
}

/* ------------------------------- card 1: search ------------------------------- */

const promoSearch = card({
  kicker: '01 · SEARCH',
  head: ['Find your class.'],
  body: ['Type B230101 — see every exam it', 'belongs to. Suggestions as you type.'],
  art: `
  <g>
    <rect x="${M}" y="560" width="${W - 2 * M}" height="110" rx="16" fill="${CARD}" stroke="${LINE_STRONG}" stroke-width="2"/>
    <rect x="${M + 20}" y="586" width="286" height="58" rx="29" fill="${SEAL}"/>
    <text x="${M + 48}" y="625" font-family="${MONO}" font-size="27" font-weight="600" fill="#fffdf9">B230101</text>
    <text x="${M + 172}" y="625" font-size="23" fill="#fffdf9" opacity="0.75">9</text>
    <circle cx="${M + 262}" cy="615" r="13" fill="#fffdf9" opacity="0.2"/>
    <path d="M${M + 256} 609 l12 12 m0 -12 l-12 12" stroke="#fffdf9" stroke-width="2"/>
    <text x="${M + 330}" y="624" font-size="27" fill="${FAINT}">Add another class…</text>
  </g>
  <g>
    <rect x="${M}" y="700" width="${W - 2 * M}" height="86" rx="12" fill="${SEAL_SOFT}"/>
    <text x="${M + 24}" y="752" font-family="${MONO}" font-size="27" font-weight="600" fill="${SEAL}">B230101</text>
    <text x="${W - M - 24}" y="752" text-anchor="end" font-size="25" fill="${SEAL}">9 sessions</text>
    <rect x="${M}" y="796" width="${W - 2 * M}" height="86" rx="12" fill="${CARD}" stroke="${LINE}"/>
    <text x="${M + 24}" y="848" font-family="${MONO}" font-size="27" fill="${INK}">B230105</text>
    <text x="${W - M - 24}" y="848" text-anchor="end" font-size="25" fill="${FAINT}">9 sessions</text>
    <rect x="${M}" y="892" width="${W - 2 * M}" height="86" rx="12" fill="${CARD}" stroke="${LINE}"/>
    <text x="${M + 24}" y="944" font-family="${MONO}" font-size="27" fill="${INK}">B230113</text>
    <text x="${W - M - 24}" y="944" text-anchor="end" font-size="25" fill="${FAINT}">8 sessions</text>
    <text x="${M}" y="1030" font-size="24" fill="${FAINT}">Unknown codes are kept — marked with a dashed outline.</text>
    <rect x="${M}" y="1056" width="150" height="46" rx="10" fill="none" stroke="${LINE_STRONG}" stroke-dasharray="7 6"/>
    <text x="${M + 16}" y="1087" font-family="${MONO}" font-size="24" fill="${MUTED}">B2301</text>
  </g>`,
});

/* -------------------------------- card 2: pick ------------------------------- */

const promoPick = card({
  kicker: '02 · PICK',
  head: ['Keep what', 'you need.'],
  body: ['Exams grouped by day. Uncheck what', 'you don’t — clashes get flagged.'],
  art: `
  <g>
    <text x="${M}" y="600" font-family="${SERIF}" font-size="32" font-weight="700" fill="${INK}">Thursday, Nov 5, 2026</text>
    <text x="${W - M}" y="600" text-anchor="end" font-size="24" fill="${FAINT}">2/3 selected</text>
    <line x1="${M}" y1="622" x2="${W - M}" y2="622" stroke="${LINE}"/>

    <rect x="${M}" y="648" width="34" height="34" rx="8" fill="${SEAL}"/>
    <path d="M${M + 8} 664 l7 8 l12 -14" stroke="#fffdf9" stroke-width="3" fill="none"/>
    <text x="${M + 56}" y="676" font-family="${SERIF}" font-size="31" font-weight="600" fill="${INK}">语音信号与数字音频</text>
    <text x="${M + 56}" y="712" font-size="23" fill="${MUTED}">13:30–15:20 · 锁金-100 · 锁金村</text>
    <rect x="${W - M - 180}" y="654" width="180" height="40" rx="20" fill="${AMBER_BG}"/>
    <text x="${W - M - 90}" y="682" text-anchor="middle" font-size="21" font-weight="600" fill="${AMBER_INK}">overlaps ×1</text>
    <line x1="${M}" y1="742" x2="${W - M}" y2="742" stroke="${LINE}"/>

    <rect x="${M}" y="768" width="34" height="34" rx="8" fill="${CARD}" stroke="${LINE_STRONG}" stroke-width="2"/>
    <text x="${M + 56}" y="796" font-family="${SERIF}" font-size="31" font-weight="600" fill="${MUTED}" text-decoration="line-through">数字信号处理B</text>
    <text x="${M + 56}" y="832" font-size="23" fill="${FAINT}">13:30–15:20 · 教3-202 · 仙林</text>
    <line x1="${M}" y1="862" x2="${W - M}" y2="862" stroke="${LINE}"/>

    <rect x="${M}" y="888" width="34" height="34" rx="8" fill="${SEAL}"/>
    <path d="M${M + 8} 904 l7 8 l12 -14" stroke="#fffdf9" stroke-width="3" fill="none"/>
    <text x="${M + 56}" y="916" font-family="${SERIF}" font-size="31" font-weight="600" fill="${INK}">信息论基础C</text>
    <text x="${M + 56}" y="952" font-size="23" fill="${MUTED}">18:30–20:20 · 教3-201 · 仙林</text>
  </g>
  <g>
    <rect x="${M}" y="1030" width="${W - 2 * M}" height="96" rx="14" fill="${AMBER_BG}"/>
    <text x="${M + 24}" y="1070" font-size="24" font-weight="600" fill="${AMBER_INK}">Two picked exams share a time slot?</text>
    <text x="${M + 24}" y="1104" font-size="24" fill="${AMBER_INK}">You’ll see it before it sees you.</text>
  </g>`,
});

/* ------------------------------- card 3: export ------------------------------- */

const promoExport = card({
  kicker: '03 · EXPORT',
  head: ['One tidy .ics.'],
  body: ['RFC 5545 with Asia/Shanghai time', 'and optional 30-minute alarms.'],
  art: `
  <g>
    <rect x="${M}" y="560" width="${W - 2 * M}" height="250" rx="16" fill="${CARD}" stroke="${LINE_STRONG}"/>
    <rect x="${M}" y="560" width="12" height="250" rx="6" fill="${SEAL}"/>
    <text x="${M + 44}" y="622" font-family="${SERIF}" font-size="34" font-weight="700" fill="${INK}">Exam · 语音信号与数字音频</text>
    <text x="${M + 44}" y="672" font-size="27" fill="${MUTED}">13:30–15:20 · 锁金-100 · 锁金村</text>
    <text x="${M + 44}" y="716" font-size="24" letter-spacing="2" fill="${FAINT}">THURSDAY, NOV 5</text>
    <text x="${W - M - 30}" y="622" text-anchor="end" font-size="23" fill="${FAINT}">30-min alarm ✓</text>
  </g>
  <g>
    <rect x="${M}" y="846" width="${W - 2 * M}" height="170" rx="12" fill="#211e19"/>
    <text x="${M + 28}" y="892" font-family="${MONO}" font-size="25" fill="#ece7db">DTSTART;TZID=Asia/Shanghai:</text>
    <text x="${M + 28}" y="930" font-family="${MONO}" font-size="25" fill="#ece7db">&#160;&#160;20261118T133000</text>
    <text x="${M + 28}" y="968" font-family="${MONO}" font-size="25" fill="#8f8878">TRIGGER:-PT30M &#160;ACTION:DISPLAY</text>
  </g>
  <text x="${M}" y="1078" font-size="24" fill="${FAINT}">Imports cleanly into Apple Calendar, Google</text>
  <text x="${M}" y="1114" font-size="24" fill="${FAINT}">Calendar and Outlook.</text>`,
});

/* ------------------------------- card 4: privacy ------------------------------ */

const promoPrivate = card({
  kicker: '04 · PRIVACY',
  head: ['Private by design.'],
  body: ['No backend. No accounts. No tracking.', 'Your files never leave the device.'],
  art: `
  <g>
    <path d="M450 520 L640 590 V780 Q640 920 450 1010 Q260 920 260 780 V590 Z"
          fill="${CARD}" stroke="${SEAL}" stroke-width="7"/>
    <rect x="405" y="700" width="90" height="90" rx="18" fill="${SEAL}"/>
    <text x="450" y="762" text-anchor="middle" font-family="${SERIF}" font-size="48" font-weight="600" fill="#fffdf9">考</text>
  </g>
  <g font-size="29" fill="${INK}">
    <circle cx="${M + 22}" cy="1120" r="21" fill="${SEAL_SOFT}"/>
    <path d="M${M + 13} 1120 l6 7 l11 -13" stroke="${SEAL}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1130">No backend — the page is static files</text>
    <circle cx="${M + 22}" cy="1190" r="21" fill="${SEAL_SOFT}"/>
    <path d="M${M + 13} 1190 l6 7 l11 -13" stroke="${SEAL}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1200">No accounts — nothing to sign in to</text>
    <circle cx="${M + 22}" cy="1260" r="21" fill="${SEAL_SOFT}"/>
    <path d="M${M + 13} 1260 l6 7 l11 -13" stroke="${SEAL}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1270">No tracking — schedules stay on-device</text>
  </g>`,
});

const cards = [
  ['promo-search.svg', promoSearch],
  ['promo-pick.svg', promoPick],
  ['promo-export.svg', promoExport],
  ['promo-private.svg', promoPrivate],
];

for (const [name, svg] of cards) {
  writeFileSync(join(out, name), svg);
  console.log(`wrote ${name} (${Math.round(svg.length / 1024)} KB)`);
}
