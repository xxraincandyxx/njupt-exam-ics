/**
 * Shared design tokens and drawing helpers for the SVG generators
 * (generate-hero.mjs, generate-promos.mjs). Pure string builders.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
/** White 考 glyph rendered in Songti SC, transparent PNG — embedded instead
 *  of <text> so brand stamps never depend on the viewer's CJK fonts. */
export const KAO_PNG = readFileSync(
  join(here, '..', 'docs', 'images', 'src', 'kao-white.png'),
).toString('base64');

export const T = {
  paperTop: '#f8f6f1',
  paperBottom: '#f0ede5',
  card: '#fffefb',
  ink: '#211e18',
  muted: '#7d7669',
  faint: '#a89f90',
  line: '#e7e2d6',
  lineStrong: '#d6cfc0',
  seal: '#b23a25',
  sealDeep: '#9a3120',
  sealSoft: '#f6eae5',
  onSeal: '#fffdf9',
  amberBg: '#faf1dc',
  amberInk: '#8a6a1f',
  ok: '#3d7a5c',
  bezel: '#17161a',
  bezelEdge: '#3c3a37',
  deckTop: '#3a3835',
  deckBottom: '#23211e',
  sans: `-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif`,
  serif: `Georgia, 'Iowan Old Style', 'Times New Roman', 'Songti SC', serif`,
  mono: `ui-monospace, 'SF Mono', Menlo, Consolas, monospace`,
};

/** <defs> shared by every SVG that pulls in the design system. */
export function defs() {
  return `<defs>
    <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f9f7f1"/>
      <stop offset="1" stop-color="#ebe6da"/>
    </linearGradient>
    <linearGradient id="deckGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${T.deckTop}"/>
      <stop offset="1" stop-color="${T.deckBottom}"/>
    </linearGradient>
    <linearGradient id="bezelGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#302d28"/>
      <stop offset="1" stop-color="#131211"/>
    </linearGradient>
    <linearGradient id="glareGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0.35" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.055"/>
      <stop offset="0.62" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <pattern id="dotGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.7" fill="${T.ink}" opacity="0.1"/>
    </pattern>
    <filter id="lift" x="-25%" y="-25%" width="150%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#2b241c" flood-opacity="0.22"/>
      <feDropShadow dx="0" dy="30" stdDeviation="30" flood-color="#2b241c" flood-opacity="0.30"/>
    </filter>
    <filter id="liftSmall" x="-25%" y="-25%" width="150%" height="160%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#2b241c" flood-opacity="0.10"/>
    </filter>
  </defs>`;
}

/**
 * Page background: gradient paper + dot grid + concentric hairline circles
 * anchored on the device cluster, so the composition has structure.
 */
export function bg(w, h, cx, cy) {
  return `
  <rect width="${w}" height="${h}" fill="url(#paperGrad)"/>
  <rect width="${w}" height="${h}" fill="url(#dotGrid)"/>
  <g fill="none" stroke="${T.seal}" stroke-opacity="0.16">
    <circle cx="${cx}" cy="${cy}" r="230"/>
    <circle cx="${cx}" cy="${cy}" r="420"/>
    <circle cx="${cx}" cy="${cy}" r="640"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="640" fill="${T.seal}" opacity="0.05"/>`;
}

function screenGlare(x, y, w, h) {
  return `<path d="M${x} ${y} L${x + w} ${y} L${x + w * 0.62} ${y + h} L${x} ${y + h} Z" fill="url(#glareGrad)"/>`;
}

/** Phone frame with embedded screenshot. w = outer width. */
export function phone({ x, y, w, href, uid }) {
  const bezel = Math.round(w * 0.05);
  const sw = w - bezel * 2;
  const sh = Math.round((sw * 452) / 209);
  const h = sh + bezel * 2;
  const rx = Math.round(w * 0.17);
  const srx = Math.round(rx - bezel * 0.7);
  return `
  <g transform="translate(${x},${y})" filter="url(#lift)">
    <rect x="${-w * 0.012}" y="${h * 0.18}" width="${w * 0.016}" height="${h * 0.14}" rx="${w * 0.008}" fill="#262523"/>
    <rect x="${-w * 0.012}" y="${h * 0.4}" width="${w * 0.016}" height="${h * 0.2}" rx="${w * 0.008}" fill="#262523"/>
    <rect x="${w * 0.996}" y="${h * 0.28}" width="${w * 0.016}" height="${h * 0.18}" rx="${w * 0.008}" fill="#262523"/>
    <rect width="${w}" height="${h}" rx="${rx}" fill="url(#bezelGrad)" stroke="${T.bezelEdge}" stroke-width="1.5"/>
    <g transform="translate(${bezel},${bezel})">
      <clipPath id="phone-${uid}"><rect width="${sw}" height="${sh}" rx="${srx}"/></clipPath>
      <g clip-path="url(#phone-${uid})">
        <image href="data:image/jpeg;base64,${href}" width="${sw}" height="${sh}" preserveAspectRatio="xMidYMid slice"/>
        ${screenGlare(0, 0, sw, sh)}
      </g>
      <rect width="${sw}" height="${sh}" rx="${srx}" fill="none" stroke="#000" stroke-opacity="0.4"/>
      <rect x="${sw / 2 - sw * 0.16}" y="${sw * 0.05}" width="${sw * 0.32}" height="${sw * 0.082}" rx="${sw * 0.041}" fill="${T.bezel}"/>
    </g>
  </g>`;
}

/** Tablet frame (portrait) with embedded screenshot. w = outer width. */
export function tablet({ x, y, w, href, uid }) {
  const bezel = Math.round(w * 0.035);
  const sw = w - bezel * 2;
  const sh = Math.round((sw * 645) / 484);
  const h = sh + bezel * 2;
  const rx = Math.round(w * 0.06);
  const srx = Math.round(rx - bezel * 0.8);
  return `
  <g transform="translate(${x},${y})" filter="url(#lift)">
    <rect width="${w}" height="${h}" rx="${rx}" fill="url(#bezelGrad)" stroke="${T.bezelEdge}" stroke-width="1.5"/>
    <g transform="translate(${bezel},${bezel})">
      <clipPath id="tablet-${uid}"><rect width="${sw}" height="${sh}" rx="${srx}"/></clipPath>
      <g clip-path="url(#tablet-${uid})">
        <image href="data:image/jpeg;base64,${href}" width="${sw}" height="${sh}" preserveAspectRatio="xMidYMid slice"/>
        ${screenGlare(0, 0, sw, sh)}
      </g>
      <rect width="${sw}" height="${sh}" rx="${srx}" fill="none" stroke="#000" stroke-opacity="0.4"/>
      <circle cx="${sw / 2}" cy="${-bezel / 2}" r="${bezel * 0.22}" fill="#262523" stroke="#3c3a37" stroke-width="1"/>
    </g>
  </g>`;
}

/** Laptop with embedded screenshot. w = screen outer width. Returns body + deck. */
export function laptop({ x, y, w, href, uid }) {
  const bezel = Math.round(w * 0.021);
  const sw = w - bezel * 2;
  const sh = Math.round((sw * 480) / 768);
  const h = sh + bezel * 2;
  const rx = Math.round(w * 0.026);
  const deckH = Math.round(w * 0.026);
  const deckW = Math.round(w * 1.14);
  return `
  <g transform="translate(${x},${y})" filter="url(#lift)">
    <rect width="${w}" height="${h}" rx="${rx}" fill="url(#bezelGrad)" stroke="${T.bezelEdge}" stroke-width="1.5"/>
    <g transform="translate(${bezel},${bezel})">
      <clipPath id="laptop-${uid}"><rect width="${sw}" height="${sh}" rx="${Math.round(w * 0.012)}"/></clipPath>
      <g clip-path="url(#laptop-${uid})">
        <image href="data:image/jpeg;base64,${href}" width="${sw}" height="${sh}" preserveAspectRatio="xMidYMid slice"/>
        ${screenGlare(0, 0, sw, sh)}
      </g>
      <rect width="${sw}" height="${sh}" rx="${Math.round(w * 0.012)}" fill="none" stroke="#000" stroke-opacity="0.4"/>
      <circle cx="${sw / 2}" cy="${-bezel / 2 + 1}" r="${bezel * 0.18}" fill="#262523"/>
    </g>
    <rect x="${(w - deckW) / 2}" y="${h - 2}" width="${deckW}" height="${deckH}" rx="${deckH / 2}" fill="url(#deckGrad)" stroke="#191817" stroke-width="1"/>
    <rect x="${w / 2 - w * 0.09}" y="${h - 2}" width="${w * 0.18}" height="${deckH * 0.42}" rx="${deckH * 0.2}" fill="#191817"/>
  </g>`;
}

/** Small square seal stamp with the 考 glyph (embedded raster, font-free). */
export function seal(x, y, size) {
  const pad = Math.round(size * 0.14);
  const glyph = size - pad * 2;
  return `
  <g transform="translate(${x},${y})">
    <rect width="${size}" height="${size}" rx="${size * 0.21}" fill="${T.seal}"/>
    <image x="${pad}" y="${pad}" width="${glyph}" height="${glyph}" href="data:image/png;base64,${KAO_PNG}"/>
  </g>`;
}

/** Flat-square brand footer used by the promo cards. */
export function brandFooter(w, h, m) {
  return `
  <line x1="${m}" y1="${h - 130}" x2="${w - m}" y2="${h - 130}" stroke="${T.line}"/>
  ${seal(m, h - 98, 56)}
  <text x="${m + 76}" y="${h - 62}" font-size="26" fill="${T.muted}">NJUPT Exams → Calendar</text>
  <text x="${w - m}" y="${h - 62}" text-anchor="end" font-family="${T.mono}" font-size="20" fill="${T.faint}">njupt-exam-ics</text>`;
}

/** Uppercase kicker with a small square bullet. */
export function kicker(x, y, text) {
  return `
  <rect x="${x}" y="${y - 16}" width="12" height="12" rx="3" fill="${T.seal}"/>
  <text x="${x + 24}" y="${y}" font-size="24" font-weight="600" letter-spacing="4" fill="${T.seal}">${text}</text>`;
}
