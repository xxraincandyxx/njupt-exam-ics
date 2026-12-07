#!/usr/bin/env node
/**
 * Generates the bilingual hero covers — docs/images/hero-en.svg and
 * docs/images/hero-zh.svg: laptop / tablet / phone frames embedding real
 * screenshots, beside the copy block.
 *
 * Source JPEGs live in docs/images/src/ (see the repo README). No deps.
 *
 *   node scripts/generate-hero.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'docs', 'images', 'src');
const b64 = (f) => readFileSync(join(src, f)).toString('base64');

const INK = '#211e18';
const MUTED = '#7d7669';
const SEAL = '#b23a25';
const PAPER = '#f5f2ec';
const BEZEL = '#1a1917';
const SANS = `-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif`;
const SERIF = `Georgia, 'Iowan Old Style', 'Times New Roman', serif`;

const COPY = {
  en: {
    badge: '100% in your browser · no backend',
    badgeW: 710,
    tag1: 'Search your class. Keep what you need.',
    tag2: 'Export a tidy .ics — EN / 中文, light / dark.',
    out: 'hero-en.svg',
  },
  zh: {
    badge: '100% 浏览器内完成 · 无后端',
    badgeW: 660,
    tag1: '按班级查找考试，保留所需场次。',
    tag2: '导出干净的 .ics —— 中英界面，深浅主题。',
    out: 'hero-zh.svg',
  },
};

function hero(c) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1350" viewBox="0 0 2400 1350" font-family="${SANS}">
  <defs>
    <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="16" stdDeviation="22" flood-color="#2b241c" flood-opacity="0.18"/>
    </filter>
    <clipPath id="laptopScreen"><rect x="0" y="0" width="768" height="480" rx="10"/></clipPath>
    <clipPath id="tabletScreen"><rect x="0" y="0" width="484" height="645" rx="18"/></clipPath>
    <clipPath id="phoneScreen"><rect x="0" y="0" width="209" height="452" rx="26"/></clipPath>
  </defs>

  <rect width="2400" height="1350" fill="${PAPER}"/>

  <!-- ==================== devices (right) ==================== -->

  <!-- tablet, back right -->
  <g transform="translate(1810,150)" filter="url(#lift)">
    <rect width="520" height="681" rx="34" fill="${BEZEL}"/>
    <g transform="translate(18,18)">
      <g clip-path="url(#tabletScreen)">
        <image href="data:image/jpeg;base64,${b64('tablet.jpg')}" width="484" height="645" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="484" height="645" rx="18" fill="none" stroke="#000" stroke-opacity="0.35"/>
    </g>
  </g>

  <!-- laptop, center -->
  <g transform="translate(900,330)" filter="url(#lift)">
    <rect width="800" height="512" rx="20" fill="${BEZEL}"/>
    <g transform="translate(16,16)">
      <g clip-path="url(#laptopScreen)">
        <image href="data:image/jpeg;base64,${b64('desktop.jpg')}" width="768" height="480" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="768" height="480" rx="10" fill="none" stroke="#000" stroke-opacity="0.35"/>
    </g>
    <path d="M-52 512 h904 a10 10 0 0 1 -10 14 h-884 a10 10 0 0 1 -10 -14 Z" fill="#33312e"/>
  </g>

  <!-- phone, front left of the tablet -->
  <g transform="translate(1640,600)" filter="url(#lift)">
    <rect width="233" height="476" rx="40" fill="${BEZEL}"/>
    <g transform="translate(12,12)">
      <g clip-path="url(#phoneScreen)">
        <image href="data:image/jpeg;base64,${b64('phone.jpg')}" width="209" height="452" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="209" height="452" rx="26" fill="none" stroke="#000" stroke-opacity="0.35"/>
      <rect x="70" y="10" width="69" height="18" rx="9" fill="${BEZEL}"/>
    </g>
  </g>

  <!-- ==================== copy (left) ==================== -->

  <g transform="translate(140,430)">
    <rect width="${c.badgeW}" height="92" rx="46" fill="${SEAL}"/>
    <text x="${c.badgeW / 2}" y="60" text-anchor="middle" font-size="38" font-weight="600" fill="#fffdf9" letter-spacing="0.5">${c.badge}</text>
  </g>

  <text x="140" y="700" font-family="${SERIF}" font-size="104" font-weight="700" fill="${INK}" letter-spacing="-1">NJUPT Exams</text>
  <text x="140" y="830" font-family="${SERIF}" font-size="104" font-weight="700" fill="${INK}" letter-spacing="-1">→ Calendar</text>

  <text x="140" y="935" font-size="46" fill="${MUTED}">${c.tag1}</text>
  <text x="140" y="1000" font-size="46" fill="${MUTED}">${c.tag2}</text>
</svg>
`;
}

for (const c of Object.values(COPY)) {
  const out = join(here, '..', 'docs', 'images', c.out);
  const svg = hero(c);
  writeFileSync(out, svg);
  console.log(`wrote ${c.out} (${Math.round(svg.length / 1024)} KB)`);
}
