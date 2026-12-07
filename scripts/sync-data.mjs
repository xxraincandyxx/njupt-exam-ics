#!/usr/bin/env node
/**
 * Copies exam-schedule tables from data/ into public/data/ and writes an
 * index manifest. Run automatically by `pnpm dev` / `pnpm build`.
 *
 * - Supported: .xlsx, .xls, .csv
 * - Optional labels: data/labels.json → { "<file name>": "Display label" }
 * - Files are copied under their own names; stale outputs are removed.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'data');
const outDir = join(root, 'public', 'data');

const EXT_RE = /\.(xlsx|xls|csv)$/i;
if (!existsSync(srcDir)) {
  console.error('sync-data: data/ directory not found.');
  process.exit(1);
}

// Locale-independent byte order so index.json is reproducible everywhere.
const files = readdirSync(srcDir)
  .filter((f) => EXT_RE.test(f))
  .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

let labels = {};
const labelsPath = join(srcDir, 'labels.json');
if (existsSync(labelsPath)) {
  try {
    labels = JSON.parse(readFileSync(labelsPath, 'utf8'));
  } catch {
    console.error('sync-data: could not parse data/labels.json — ignoring it.');
  }
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) {
  if (EXT_RE.test(f) || f === 'index.json') rmSync(join(outDir, f));
}

const datasets = files.map((f, i) => {
  copyFileSync(join(srcDir, f), join(outDir, f));
  const label = labels[f] ?? defaultLabel(f, i);
  console.log(`sync-data: ${f} → public/data/${f} (${label})`);
  return { file: f, label };
});

writeFileSync(
  join(outDir, 'index.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), datasets }, null, 2) + '\n',
);

function defaultLabel(fileName, index) {
  // "2026-2027-1-supplement.xlsx" → "2026–2027 Sem 1 · Supplement"
  const stem = fileName.replace(/\.[^.]+$/, '');
  const parts = stem.split('-');
  if (parts.length >= 3 && /^\d{4}$/.test(parts[0])) {
    const base = `${parts[0]}–${parts[1]} Sem ${parts[2]}`;
    const suffix = parts.slice(3).join(' ');
    return suffix ? `${base} · ${capitalize(suffix)}` : base;
  }
  return `Dataset ${index + 1}`;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
