# NJUPT Exams → Calendar

Search exam schedules by administrative class, keep only what you need, and export a
tidy `.ics` calendar — **entirely in your browser**.

![screenshot](docs/screenshot.png)

**https://xxraincandyxx.github.io/njupt-exam-ics/**

## Features

- **Class search** — multiple classes, live suggestions, per-class session counts
- **Pick & export** — day grouping, per-day select-all, time-clash warnings
- **RFC 5545 `.ics`** — `Asia/Shanghai` VTIMEZONE, optional 30-min alarms
- **Bring your own table** — drag in an `.xlsx` / `.xls` / `.csv`; parsed locally
- **EN / 中文 · light / dark** — no backend, no tracking

## Table format

| Column header | Meaning | Required | Example |
|---|---|---|---|
| 课程名称 / 课程代码 | Course name or code | one of them | 高等数学 |
| 班级名称 / 行政班级 | Classes, list allowed | ✓ | `B230101,B230102` |
| 考试时间 / 时间 | Date + time range | ✓ | `2026-11-03(13:30-15:20)` |
| 考试教室 / 教室名称 / 考场 | Room | | 教东-501 |
| 校区 / 开课学院 / 任课教师 / 人数 / 学生所在学院 | Optional context | | 仙林 |

The header row is auto-detected; column order doesn't matter; extra columns are
ignored. Most time spellings work (`2026年11月3日 13:30～15:20`, `2026/11/3 9:00`,
Excel date cells, full-width punctuation…). CSV in UTF-8 / UTF-16 / GBK is fine.
Rows that can't be parsed are listed under **Import notes**, never dropped
silently.

## Develop

Requires Node 20.11+, pnpm (pinned via `packageManager`).

```bash
pnpm install
pnpm dev        # sync data/ → public/data, start Vite
pnpm smoke      # parser + ICS checks against real datasets
pnpm typecheck  # tsc --noEmit
pnpm build      # production build
```

**Add a schedule:** drop an `.xlsx` / `.csv` into [`data/`](data/) named like
`2026-2027-2.xlsx`, optionally set a display label in
[`data/labels.json`](data/labels.json), push. Deploys automatically.

## Deploy

The included workflow publishes on every push to `master`/`main` — just set
**Settings → Pages → Source: GitHub Actions** once. Relative base path, works
under any repo name.

*Unofficial student tool — verify against official announcements. [MIT](LICENSE).*
