#!/usr/bin/env node
/**
 * Generates four portrait promo cards (900×1600 SVG) — docs/images/promo-*.svg
 * — using the shared design system in design-system.mjs.
 *
 *   node scripts/generate-promos.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, defs, bg, kicker, brandFooter } from './design-system.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'docs', 'images');

const W = 900;
const H = 1600;
const M = 70;

function card({ kickerText, head, body, art }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${T.sans}">
  ${defs()}
  ${bg(W, H, W / 2, 900)}
  ${kicker(M, 118, kickerText)}
  ${head
    .map(
      (line, i) =>
        `<text x="${M}" y="${252 + i * 82}" font-family="${T.serif}" font-size="60" font-weight="700" fill="${T.ink}" letter-spacing="-0.5" textLength="560" lengthAdjust="spacingAndGlyphs">${line}</text>`,
    )
    .join('\n  ')}
  ${body
    .map(
      (line, i) =>
        `<text x="${M}" y="${424 + i * 44}" font-size="29" fill="${T.muted}" textLength="620" lengthAdjust="spacingAndGlyphs">${line}</text>`,
    )
    .join('\n  ')}
  ${art}
  ${brandFooter(W, H, M)}
</svg>
`;
}

/* ------------------------------- card 1: search ------------------------------- */

const promoSearch = card({
  kickerText: '01 · SEARCH',
  head: ['Find your class.'],
  body: ['Type B230101 — see every exam it', 'belongs to. Suggestions as you type.'],
  art: `
  <g filter="url(#liftSmall)">
    <rect x="${M}" y="540" width="${W - 2 * M}" height="112" rx="16" fill="${T.card}" stroke="${T.lineStrong}" stroke-width="1.5"/>
    <rect x="${M + 20}" y="568" width="286" height="56" rx="28" fill="${T.seal}"/>
    <text x="${M + 46}" y="605" font-family="${T.mono}" font-size="26" font-weight="600" fill="${T.onSeal}">B230101</text>
    <text x="${M + 168}" y="605" font-size="22" fill="${T.onSeal}" opacity="0.75">9</text>
    <circle cx="${M + 258}" cy="596" r="13" fill="${T.onSeal}" opacity="0.2"/>
    <path d="M${M + 252} 590 l12 12 m0 -12 l-12 12" stroke="${T.onSeal}" stroke-width="2"/>
    <text x="${M + 326}" y="604" font-size="26" fill="${T.faint}">Add another class…</text>
  </g>
  <g filter="url(#liftSmall)">
    <rect x="${M}" y="688" width="${W - 2 * M}" height="84" rx="12" fill="${T.sealSoft}" stroke="${T.seal}" stroke-opacity="0.25"/>
    <text x="${M + 24}" y="740" font-family="${T.mono}" font-size="26" font-weight="600" fill="${T.seal}">B230101</text>
    <text x="${W - M - 24}" y="740" text-anchor="end" font-size="24" fill="${T.seal}">9 sessions</text>
  </g>
  <g>
    <rect x="${M}" y="784" width="${W - 2 * M}" height="84" rx="12" fill="${T.card}" stroke="${T.line}"/>
    <text x="${M + 24}" y="836" font-family="${T.mono}" font-size="26" fill="${T.ink}">B230105</text>
    <text x="${W - M - 24}" y="836" text-anchor="end" font-size="24" fill="${T.faint}">9 sessions</text>
    <rect x="${M}" y="880" width="${W - 2 * M}" height="84" rx="12" fill="${T.card}" stroke="${T.line}"/>
    <text x="${M + 24}" y="932" font-family="${T.mono}" font-size="26" fill="${T.ink}">B230113</text>
    <text x="${W - M - 24}" y="932" text-anchor="end" font-size="24" fill="${T.faint}">8 sessions</text>
  </g>
  <text x="${M}" y="1024" font-size="23" fill="${T.faint}">Unknown codes are kept — marked with a dashed outline.</text>
  <rect x="${M}" y="1050" width="150" height="46" rx="10" fill="none" stroke="${LINE_STRONG_DASH()}"/>
  <text x="${M + 16}" y="1081" font-family="${T.mono}" font-size="24" fill="${T.muted}">B2301</text>`,
});

function LINE_STRONG_DASH() {
  return `${T.lineStrong}`;
}

/* -------------------------------- card 2: pick ------------------------------- */

const promoPick = card({
  kickerText: '02 · PICK',
  head: ['Keep what', 'you need.'],
  body: ['Exams grouped by day. Uncheck what', 'you don’t — clashes get flagged.'],
  art: `
  <g>
    <text x="${M}" y="596" font-family="${T.serif}" font-size="32" font-weight="700" fill="${T.ink}">Thursday, Nov 5, 2026</text>
    <text x="${W - M}" y="596" text-anchor="end" font-size="24" fill="${T.faint}">2/3 selected</text>
    <line x1="${M}" y1="620" x2="${W - M}" y2="620" stroke="${T.line}"/>

    <g filter="url(#liftSmall)">
      <rect x="${M - 8}" y="640" width="${W - 2 * M + 16}" height="104" rx="12" fill="${T.card}"/>
    </g>
    <rect x="${M}" y="672" width="34" height="34" rx="8" fill="${T.seal}"/>
    <path d="M${M + 8} 688 l7 8 l12 -14" stroke="${T.onSeal}" stroke-width="3" fill="none"/>
    <text x="${M + 56}" y="700" font-family="${T.serif}" font-size="30" font-weight="600" fill="${T.ink}">语音信号与数字音频</text>
    <text x="${M + 56}" y="734" font-size="22" fill="${T.muted}">13:30–15:20 · 锁金-100 · 锁金村</text>
    <rect x="${W - M - 178}" y="676" width="178" height="40" rx="20" fill="${T.amberBg}"/>
    <text x="${W - M - 89}" y="703" text-anchor="middle" font-size="20" font-weight="600" fill="${T.amberInk}">overlaps ×1</text>

    <rect x="${M}" y="766" width="34" height="34" rx="8" fill="${T.card}" stroke="${T.lineStrong}" stroke-width="2"/>
    <text x="${M + 56}" y="794" font-family="${T.serif}" font-size="30" font-weight="600" fill="${T.muted}" text-decoration="line-through">数字信号处理B</text>
    <text x="${M + 56}" y="828" font-size="22" fill="${T.faint}">13:30–15:20 · 教3-202 · 仙林</text>
    <line x1="${M}" y1="858" x2="${W - M}" y2="858" stroke="${T.line}"/>

    <rect x="${M}" y="884" width="34" height="34" rx="8" fill="${T.seal}"/>
    <path d="M${M + 8} 900 l7 8 l12 -14" stroke="${T.onSeal}" stroke-width="3" fill="none"/>
    <text x="${M + 56}" y="916" font-family="${T.serif}" font-size="30" font-weight="600" fill="${T.ink}">信息论基础C</text>
    <text x="${M + 56}" y="950" font-size="22" fill="${T.muted}">18:30–20:20 · 教3-201 · 仙林</text>
  </g>
  <g filter="url(#liftSmall)">
    <rect x="${M}" y="1024" width="${W - 2 * M}" height="100" rx="14" fill="${T.amberBg}"/>
    <text x="${M + 24}" y="1066" font-size="24" font-weight="600" fill="${T.amberInk}">Two picked exams share a time slot?</text>
    <text x="${M + 24}" y="1100" font-size="24" fill="${T.amberInk}">You’ll see it before it sees you.</text>
  </g>`,
});

/* ------------------------------- card 3: export ------------------------------- */

const promoExport = card({
  kickerText: '03 · EXPORT',
  head: ['One tidy .ics.'],
  body: ['RFC 5545 with Asia/Shanghai time', 'and optional 30-minute alarms.'],
  art: `
  <g filter="url(#liftSmall)">
    <rect x="${M}" y="540" width="${W - 2 * M}" height="250" rx="16" fill="${T.card}" stroke="${T.lineStrong}"/>
    <rect x="${M}" y="540" width="12" height="250" rx="6" fill="${T.seal}"/>
    <text x="${M + 44}" y="602" font-family="${T.serif}" font-size="33" font-weight="700" fill="${T.ink}">Exam · 语音信号与数字音频</text>
    <text x="${M + 44}" y="652" font-size="26" fill="${T.muted}">13:30–15:20 · 锁金-100 · 锁金村</text>
    <text x="${M + 44}" y="696" font-size="23" letter-spacing="2" fill="${T.faint}">THURSDAY, NOV 5</text>
    <text x="${W - M - 30}" y="602" text-anchor="end" font-size="22" fill="${T.faint}">30-min alarm ✓</text>
  </g>
  <g filter="url(#liftSmall)">
    <rect x="${M}" y="836" width="${W - 2 * M}" height="170" rx="12" fill="#211e19"/>
    <text x="${M + 28}" y="882" font-family="${T.mono}" font-size="25" fill="#ece7db">DTSTART;TZID=Asia/Shanghai:</text>
    <text x="${M + 28}" y="920" font-family="${T.mono}" font-size="25" fill="#ece7db">&#160;&#160;20261118T133000</text>
    <text x="${M + 28}" y="958" font-family="${T.mono}" font-size="25" fill="#8f8878">TRIGGER:-PT30M &#160;ACTION:DISPLAY</text>
  </g>
  <text x="${M}" y="1078" font-size="24" fill="${T.faint}">Imports cleanly into Apple Calendar, Google</text>
  <text x="${M}" y="1114" font-size="24" fill="${T.faint}">Calendar and Outlook.</text>`,
});

/* ------------------------------- card 4: privacy ------------------------------ */

const promoPrivate = card({
  kickerText: '04 · PRIVACY',
  head: ['Private by design.'],
  body: ['No backend. No accounts. No tracking.', 'Your files never leave the device.'],
  art: `
  <g filter="url(#liftSmall)">
    <path d="M450 540 L648 612 V806 Q648 950 450 1042 Q252 950 252 806 V612 Z"
          fill="${T.card}" stroke="${T.seal}" stroke-width="7"/>
    <rect x="404" y="726" width="92" height="92" rx="18" fill="${T.seal}"/>
    <text x="450" y="789" text-anchor="middle" font-family="${T.serif}" font-size="48" font-weight="600" fill="${T.onSeal}">考</text>
  </g>
  <g font-size="28" fill="${T.ink}">
    <circle cx="${M + 22}" cy="1128" r="21" fill="${T.sealSoft}"/>
    <path d="M${M + 13} 1128 l6 7 l11 -13" stroke="${T.seal}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1138">No backend — the page is static files</text>
    <circle cx="${M + 22}" cy="1196" r="21" fill="${T.sealSoft}"/>
    <path d="M${M + 13} 1196 l6 7 l11 -13" stroke="${T.seal}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1206">No accounts — nothing to sign in to</text>
    <circle cx="${M + 22}" cy="1264" r="21" fill="${T.sealSoft}"/>
    <path d="M${M + 13} 1264 l6 7 l11 -13" stroke="${T.seal}" stroke-width="3" fill="none"/>
    <text x="${M + 62}" y="1274">No tracking — schedules stay on-device</text>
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
