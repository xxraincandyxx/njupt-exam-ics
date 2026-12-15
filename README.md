<p align="center">
  <img src="docs/images/hero-en.svg" alt="NJUPT Exams → Calendar, on a laptop, tablet and phone" width="100%">
</p>

<h1 align="center">NJUPT Exams → Calendar</h1>

<p align="center">
  Search exam schedules by administrative class, keep what you need, export a tidy <code>.ics</code> —<br>
  entirely in your browser. <b>No backend. No tracking.</b>
</p>

<p align="center">
  <a href="https://xxraincandyxx.github.io/njupt-exam-ics/"><img alt="Live site" src="https://img.shields.io/badge/live-njupt--exam--ics-b23a25?style=flat-square"></a>
  <a href="https://github.com/xxraincandyxx/njupt-exam-ics/actions/workflows/deploy.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/xxraincandyxx/njupt-exam-ics/deploy.yml?branch=master&style=flat-square&label=deploy"></a>
  <img alt="EN · 中文" src="https://img.shields.io/badge/EN-%C2%B7%20%E4%B8%AD%E6%96%87-211e18?style=flat-square">
  <img alt="light · dark" src="https://img.shields.io/badge/light-%C2%B7%20dark-211e18?style=flat-square">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/images/promo-search.svg" width="23.5%" alt="Find your class — search with live suggestions">
  <img src="docs/images/promo-pick.svg" width="23.5%" alt="Keep what you need — day grouping and clash warnings">
  <img src="docs/images/promo-export.svg" width="23.5%" alt="One tidy .ics — RFC 5545 with alarms">
  <img src="docs/images/promo-private.svg" width="23.5%" alt="Private by design — no backend, no tracking">
</p>

## What it does

- **Class search** — one or more administrative classes, live suggestions, per-class session counts.
- **Pick what you need** — exams grouped by day, per-day select-all, time-clash warnings.
- **Export `.ics`** — RFC 5545 with `Asia/Shanghai` VTIMEZONE and optional 30-min alarms; imports
  cleanly into Apple Calendar, Google Calendar and Outlook.
- **Bring your own table** — drag in an `.xlsx` / `.xls` / `.csv`; the parser auto-detects headers,
  tolerates reordered/extra columns, `2026年11月3日 13:30～15:20`-style times, Excel date cells and
  GBK-encoded CSV. Rows that can't be parsed are reported, never dropped silently.
- **Private & bilingual** — everything runs locally; EN / 中文, light / dark.

## Table format

| Column header | Meaning | Required | Example |
|---|---|---|---|
| 课程名称 / 课程代码 | Course name or code | one of them | 高等数学 |
| 班级名称 / 教学班组成 / 行政班级 | Classes, list allowed | ✓ | `B230101,B230102` |
| 考试时间 / 时间 | Date + time range | ✓ | `2026-11-03(13:30-15:20)` |
| 考试教室 / 教室名称 / 考场 | Room | | 教东-501 |
| 校区 / 开课学院 / 任课教师 / 人数 / 学生所在学院 / 学生学院 | Optional context | | 仙林 |

Class lists may mix `,` and `;`. Whole-cohort teaching classes (College English in the weeks 19–20 table)
are listed under the cohort year alone — the search box points at them when your class belongs to such
a cohort, or type the year (e.g. `2026`) and look for your teacher.

## Media assets

The hero covers, vertical covers and promo cards in this README are regenerable
SVGs — see [`docs/images/`](docs/images/). Rebuild with
`node scripts/generate-hero.mjs && node scripts/generate-promos.mjs`.

## Develop

Requires Node 20.11+ and pnpm (pinned via `packageManager`).

```bash
pnpm install
pnpm dev        # sync data/ → public/data, start Vite
pnpm smoke      # parser + ICS checks against real datasets
pnpm typecheck  # tsc --noEmit
pnpm build      # production build
```

**Add a schedule:** drop an `.xlsx` / `.csv` into [`data/`](data/) named like `2026-2027-2.xlsx`,
optionally set a label in [`data/labels.json`](data/labels.json), push.

## Deploy

The included workflow builds and publishes on every push to `master`/`main` — set
**Settings → Pages → Source: GitHub Actions** once.

<p align="center">
  <a href="https://buymeacoffee.com/xxraincandyxx"><img src="docs/images/bmc-button.svg" alt="Buy me a coffee" width="220"></a>
</p>

## Support

If this tool saved you some time, consider
[buying me a coffee](https://buymeacoffee.com/xxraincandyxx) ☕

Found a bug or have an idea? [Email me](mailto:xxraincandyxx@gmail.com?subject=NJUPT%20Exams%20%E2%86%92%20Calendar%20feedback)
or [open an issue](https://github.com/xxraincandyxx/njupt-exam-ics/issues).

---

*Unofficial student tool — always verify against official announcements.*
