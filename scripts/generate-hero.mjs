#!/usr/bin/env node
/**
 * Generates the bilingual hero covers — docs/images/hero-en.svg,
 * hero-zh.svg (landscape 2400×1350) and hero-vertical-en.svg,
 * hero-vertical-zh.svg (portrait 900×1500, matches the promo card set).
 *
 * Source JPEGs live in docs/images/src/. No dependencies.
 *
 *   node scripts/generate-hero.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, defs, bg, phone, tablet, laptop, seal, KAO_PNG } from './design-system.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', 'docs', 'images', 'src');
const b64 = (f) => readFileSync(join(src, f)).toString('base64');

const COPY = {
  en: {
    badge: '100% in your browser · no backend',
    badgeW: 710,
    badgeShort: '100% in your browser',
    tag1: 'Search your class. Keep what you need.',
    tag2: 'Export a tidy .ics — EN / 中文, light / dark.',
    tag2Short: 'Export a tidy .ics — light / dark.',
    out: 'hero-en.svg',
  },
  zh: {
    badge: '100% 浏览器内完成 · 无后端',
    badgeW: 660,
    badgeShort: '100% 浏览器内完成',
    tag1: '按班级查找考试，保留所需场次。',
    tag2: '导出干净的 .ics —— 中英界面，深浅主题。',
    tag2Short: '导出干净的 .ics —— 深浅主题。',
    out: 'hero-zh.svg',
  },
};

function heroLandscape(c) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1350" viewBox="0 0 2400 1350" font-family="${T.sans}">
  ${defs()}
  ${bg(2400, 1350, 1720, 760)}

  <!-- tablet, back right -->
  ${tablet({ x: 1800, y: 150, w: 530, href: b64('tablet.jpg'), uid: 't1' })}

  <!-- laptop, center -->
  ${laptop({ x: 890, y: 325, w: 810, href: b64('desktop.jpg'), uid: 'l1' })}

  <!-- phone, front left of the tablet -->
  ${phone({ x: 1702, y: 618, w: 215, href: b64('phone.jpg'), uid: 'p1' })}

  <!-- copy (left) -->
  <g transform="translate(140,440)">
    <rect width="${c.badgeW}" height="92" rx="46" fill="${T.seal}"/>
    <text x="${c.badgeW / 2}" y="61" text-anchor="middle" font-size="38" font-weight="600" fill="${T.onSeal}" letter-spacing="0.5">${c.badge}</text>
  </g>

  <text x="140" y="725" font-family="${T.serif}" font-size="92" font-weight="700" fill="${T.ink}" letter-spacing="-1">NJUPT Exams</text>
  <text x="140" y="862" font-family="${T.serif}" font-size="92" font-weight="700" fill="${T.ink}" letter-spacing="-1"><tspan fill="${T.seal}">→</tspan> Calendar</text>

  <text x="140" y="972" font-size="34" fill="${T.muted}">${c.tag1}</text>
  <text x="140" y="1038" font-size="34" fill="${T.muted}">${c.tag2}</text>

  <g transform="translate(140,1120)" font-size="30" fill="${T.muted}">
    ${seal(0, -26, 40)}
    <text x="64" y="10" font-weight="600" fill="${T.ink}">NJUPT Exams → Calendar</text>
    <text x="64" y="52" font-size="26" fill="${T.faint}">RFC 5545 · Asia/Shanghai · optional alarms</text>
  </g>
</svg>
`;
}

function heroVertical(c) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1500" viewBox="0 0 900 1500" font-family="${T.sans}">
  <defs>
    <filter id="lift" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#2b241c" flood-opacity="0.18"/>
    </filter>
    <clipPath id="vTabletScreen"><rect x="0" y="0" width="356" height="474" rx="14"/></clipPath>
    <clipPath id="vPhoneScreen"><rect x="0" y="0" width="306" height="661" rx="38"/></clipPath>
  </defs>

  <rect width="900" height="1500" fill="${T.paperTop}"/>

  <!-- copy -->
  <g transform="translate(70,140)">
    <rect width="640" height="80" rx="40" fill="${T.seal}"/>
    <text x="320" y="52" text-anchor="middle" font-size="34" font-weight="600" fill="${T.onSeal}" letter-spacing="0.5">${c.badgeShort}</text>
  </g>

  <text x="70" y="360" font-family="${T.serif}" font-size="76" font-weight="700" fill="${T.ink}" letter-spacing="-1">NJUPT Exams</text>
  <text x="70" y="478" font-family="${T.serif}" font-size="76" font-weight="700" fill="${T.ink}" letter-spacing="-1"><tspan fill="${T.seal}">→</tspan> Calendar</text>

  <text x="70" y="585" font-size="34" fill="${T.muted}">${c.tag1}</text>
  <text x="70" y="639" font-size="34" fill="${T.muted}">${c.tag2Short}</text>

  <!-- tablet, behind right -->
  <g transform="translate(430,470) scale(0.8)" filter="url(#lift)">
    <rect width="520" height="681" rx="34" fill="${T.bezel}"/>
    <g transform="translate(18,18)">
      <g clip-path="url(#vTabletScreen)">
        <image href="data:image/jpeg;base64,${b64('tablet.jpg')}" width="484" height="645" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect width="484" height="645" rx="18" fill="none" stroke="#000" stroke-opacity="0.35"/>
    </g>
    <circle cx="260" cy="9" r="5" fill="#262523"/>
  </g>

  <!-- phone, large front center -->
  <g transform="translate(270,560)" filter="url(#lift)">
    <rect width="340" height="695" rx="52" fill="${T.bezel}"/>
    <g transform="translate(17,17)">
      <g clip-path="url(#vPhoneScreen)">
        <image href="data:image/jpeg;base64,${b64('phone.jpg')}" width="306" height="661" preserveAspectRatio="xMidYMid slice"/>
        <path d="M0 0 L306 0 L190 661 L0 661 Z" fill="#ffffff" opacity="0.045"/>
      </g>
      <rect width="306" height="661" rx="38" fill="none" stroke="#000" stroke-opacity="0.4"/>
      <rect x="100" y="16" width="106" height="26" rx="13" fill="${T.bezel}"/>
    </g>
    <rect x="-7" y="150" width="7" height="110" rx="3.5" fill="#262523"/>
    <rect x="340" y="180" width="7" height="70" rx="3.5" fill="#262523"/>
  </g>

  <!-- brand footer -->
  <line x1="70" y1="1380" x2="830" y2="1380" stroke="${T.line}"/>
  <g transform="translate(70,1412)">
    <rect width="56" height="56" rx="12" fill="${T.seal}"/>
    <image x="12" y="12" width="32" height="34" href="data:image/png;base64,${KAO_PNG}"/>
  </g>
  <text x="146" y="1448" font-size="26" fill="${T.muted}">NJUPT Exams → Calendar</text>
  <text x="830" y="1448" text-anchor="end" font-family="${T.mono}" font-size="20" fill="${T.faint}">njupt-exam-ics</text>
</svg>
`;
}

for (const c of Object.values(COPY)) {
  const landscape = heroLandscape(c);
  writeFileSync(join(here, '..', 'docs', 'images', c.out), landscape);
  console.log(`wrote ${c.out} (${Math.round(landscape.length / 1024)} KB)`);

  const verticalName = c.out.replace('hero-', 'hero-vertical-');
  const vertical = heroVertical(c);
  writeFileSync(join(here, '..', 'docs', 'images', verticalName), vertical);
  console.log(`wrote ${verticalName} (${Math.round(vertical.length / 1024)} KB)`);
}

// Favicon: seal square + the embedded raster glyph — no font dependency.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${T.seal}"/>
  <image x="12" y="9" width="40" height="42" href="data:image/png;base64,${KAO_PNG}"/>
</svg>
`;
writeFileSync(join(here, '..', 'public', 'favicon.svg'), favicon);
console.log('wrote public/favicon.svg');
