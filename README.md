# NJUPT Exams → Calendar

**Search a university exam schedule by administrative class, pick only the exams
you need, and export a clean `.ics` calendar file — entirely in your browser.**

![screenshot](docs/screenshot.png)

Built for NJUPT (南京邮电大学) students, for any school whose exam table looks
similar. No backend, no accounts, no tracking: schedules are fetched as static
files and everything else happens client-side.

## Features

- **Class search** — type one or more class codes (`B230101, B230102`) with
  live suggestions and per-class session counts.
- **Pick & choose** — exams grouped by day; uncheck anything you don't need;
  per-day select-all; time-clash warnings when two selected exams overlap.
- **ICS export** — RFC 5545-compliant calendar with a static
  `Asia/Shanghai` VTIMEZONE, 75-octet line folding, text escaping, optional
  30-minute alarms. Imports cleanly into Apple Calendar, Google Calendar,
  Outlook and most calendar apps.
- **Bring your own table** — drag in an `.xlsx` / `.xls` / `.csv` schedule; the
  parser is deliberately forgiving (see below). Files never leave your device.
- **Elegant, quiet UI** — paper-and-seal visual theme, serif display type,
  light & dark mode, reduced-motion friendly.

## Development

Requires Node 20.11+ (see `engines`) and pnpm (version pinned via
`packageManager` — Corepack handles it).

```bash
pnpm install
pnpm dev        # sync data/ → public/data, then start Vite
pnpm smoke      # parser + ICS unit checks against the real datasets
pnpm build      # sync data, type-check, produce dist/
pnpm preview    # serve the production build locally
```

## Adding a new exam schedule

1. Drop the table into `data/` as `.xlsx`, `.xls` or `.csv`.
2. Name it after the term, e.g. `2026-2027-2.xlsx` (convention:
   `<year>-<year>-<term>[-suffix].xlsx`). Any name works — this one just reads
   well and drives the default display label.
3. Optionally pin a nicer label in `data/labels.json`:

   ```json
   { "2026-2027-2.xlsx": "2026–2027 Spring Semester" }
   ```

4. Run `pnpm sync-data` (or just `pnpm dev` / `pnpm build` — they sync
   automatically) and commit. The site reads `public/data/index.json` and
   serves every table found.

## Expected table format

The parser scans the first rows for a header it recognizes, so title/banner
rows above the table are fine. Column order doesn't matter and extra columns
are ignored.

| Column header (Chinese)    | Meaning                    | Required    | Example                    |
| -------------------------- | -------------------------- | ----------- | -------------------------- |
| 课程名称 / 课程代码        | Course name or code        | one of them | 高等数学 / MA1001T0C       |
| 班级名称 / 行政班级        | Classes, list allowed      | ✓           | `B230101,B230102`          |
| 考试时间 / 时间            | Date + time range          | ✓           | `2026-11-03(13:30-15:20)`  |
| 考试教室 / 教室名称 / 考场 | Room                       |             | 教东-501                   |
| 校区 / 开课学院 / 任课教师 / 人数 / 学生所在学院 | Optional context |  | 仙林 / 20130095/李欣 |

Accepted time spellings include `2026-11-03(13:30-15:20)`,
`2026年11月3日 13:30～15:20`, `2026/11/3 9:00`, plain Excel date cells,
full-width punctuation, and more. If only a start time is given, a standard
110-minute exam is assumed. Class lists may use `,` `，` `;` `；` `、` or line
breaks as separators. Rows that cannot be parsed are listed under “Import
notes” in the schedules card instead of failing silently. CSV files in UTF-8,
UTF-16 or legacy GBK encodings are all supported.

## Deploying to GitHub Pages

A workflow at `.github/workflows/deploy.yml` builds and publishes the site on
every push to `master`/`main`:

1. Push this repository to GitHub.
2. In **Settings → Pages**, set **Source** to *GitHub Actions*.
3. Done — the site builds at `https://<user>.github.io/<repo>/`.

The build uses a relative base path, so it works under any repo name or
project path without configuration.

## Privacy & disclaimer

All parsing, selection and calendar generation happen locally in your
browser. Uploaded files are never sent anywhere. This is an unofficial tool —
always verify times and rooms against official university announcements.

## License

[MIT](LICENSE)
