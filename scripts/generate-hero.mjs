#!/usr/bin/env node
/**
 * Generates the bilingual hero covers — landscape (hero-en/zh.svg, 2400×1350)
 * and portrait (hero-vertical-en/zh.svg, 900×1600) — using the shared design
 * system in design-system.mjs.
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
    badgeShortW: 430,
    tag1: 'Search your class. Keep what you need.',
    tag2: 'Export a tidy .ics — EN / 中文, light / dark.',
    tag2Short: 'Export a tidy .ics — light / dark.',
    out: 'hero-en.svg',
    badgeTextW: 620,
    title1W: 640,
    title2W: 560,
    tag1W: 640,
    tag2W: 600,
    badgeShortTextW: 360,
    vTitle1W: 470,
    vTitle2W: 400,
    vTagW: 600,
  },
  zh: {
    badge: '100% 浏览器内完成 · 无后端',
    badgeW: 660,
    badgeShort: '100% 浏览器内完成',
    badgeShortW: 420,
    tag1: '按班级查找考试，保留所需场次。',
    tag2: '导出干净的 .ics —— 中英界面，深浅主题。',
    tag2Short: '导出干净的 .ics —— 深浅主题。',
    out: 'hero-zh.svg',
    badgeTextW: 560,
    title1W: 520,
    title2W: 460,
    tag1W: 660,
    tag2W: 640,
    badgeShortTextW: 350,
    vTitle1W: 440,
    vTitle2W: 380,
    vTagW: 520,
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
    <text x="${c.badgeW / 2}" y="61" text-anchor="middle" font-size="38" font-weight="600" fill="${T.onSeal}" letter-spacing="0.5" textLength="${c.badgeTextW}" lengthAdjust="spacingAndGlyphs">${c.badge}</text>
  </g>

  <text x="140" y="725" font-family="${T.serif}" font-size="108" font-weight="700" fill="${T.ink}" letter-spacing="-1.5" textLength="${c.title1W}" lengthAdjust="spacingAndGlyphs">NJUPT Exams</text>
  <text x="140" y="862" font-family="${T.serif}" font-size="108" font-weight="700" fill="${T.ink}" letter-spacing="-1.5" textLength="${c.title2W}" lengthAdjust="spacingAndGlyphs"><tspan fill="${T.seal}">→</tspan> Calendar</text>

  <text x="140" y="975" font-size="46" fill="${T.muted}" textLength="${c.tag1W}" lengthAdjust="spacingAndGlyphs">${c.tag1}</text>
  <text x="140" y="1042" font-size="46" fill="${T.muted}" textLength="${c.tag2W}" lengthAdjust="spacingAndGlyphs">${c.tag2}</text>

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
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1600" viewBox="0 0 900 1600" font-family="${T.sans}">
  ${defs()}
  ${bg(900, 1600, 480, 1080)}

  <!-- copy -->
  <g transform="translate(70,124)">
    <rect width="${c.badgeShortW}" height="80" rx="40" fill="${T.seal}"/>
    <text x="${c.badgeShortW / 2}" y="52" text-anchor="middle" font-size="32" font-weight="600" fill="${T.onSeal}" letter-spacing="0.5">${c.badgeShort}</text>
  </g>

  <text x="70" y="336" font-family="${T.serif}" font-size="72" font-weight="700" fill="${T.ink}" letter-spacing="-1">NJUPT Exams</text>
  <text x="70" y="444" font-family="${T.serif}" font-size="72" font-weight="700" fill="${T.ink}" letter-spacing="-1"><tspan fill="${T.seal}">→</tspan> Calendar</text>

  <text x="70" y="552" font-size="31" fill="${T.muted}">${c.tag1}</text>
  <text x="70" y="602" font-size="31" fill="${T.muted}">${c.tag2Short}</text>

  <!-- tablet, back right -->
  ${tablet({ x: 450, y: 700, w: 390, href: b64('tablet.jpg'), uid: 'vt' })}

  <!-- phone, front between tablet and laptop -->
  ${phone({ x: 492, y: 846, w: 200, href: b64('phone.jpg'), uid: 'vp' })}

  <!-- laptop, bottom -->
  ${laptop({ x: 85, y: 1108, w: 680, href: b64('desktop.jpg'), uid: 'vl' })}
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
