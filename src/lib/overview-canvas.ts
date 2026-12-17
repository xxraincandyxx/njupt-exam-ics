import type { Exam } from '../types';
import { formatDay, formatRange, groupByDay } from './format';
import { KAO_PNG } from './brand';

export interface OverviewOptions {
  lang: 'en' | 'zh';
  title: string;
  sub: string;
  /** Include the “涉及班级 / Classes” block in the overview. Disabled by default. */
  showClasses?: boolean;
}

// Keep words and class codes together; split an oversized token at glyph boundaries.
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const token of text.split(/(\s+)/u)) {
    if (ctx.measureText(line + token).width <= width) {
      line += token;
      continue;
    }
    if (line.trim()) lines.push(line.trimEnd());
    line = '';
    for (const char of token.trim()) {
      if (line && ctx.measureText(line + char).width > width) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

export async function renderOverview(exams: Exam[], opts: OverviewOptions): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue('--' + name).trim();
  const ink = token('ink'), muted = token('muted'), rule = token('line-strong');
  const paper = token('paper'), card = token('card'), seal = token('seal');
  const serif = "Georgia, 'Iowan Old Style', 'Songti SC', serif";
  const sans = "-apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif";
  const code = token('font-code');
  const zh = opts.lang === 'zh';

  const width = 900, margin = 48, inset = 24;
  const contentWidth = width - 2 * margin;
  const rowX = margin + inset;
  const courseX = rowX + 180;
  const courseWidth = width - rowX - courseX;
  const classes = opts.showClasses ? [...new Set(exams.flatMap(exam => exam.classes))] : [];
  const codeText = [...classes, ...exams.map(exam => exam.courseCode)].join(' ');
  await document.fonts.load('20px ' + code, codeText);

  const groups = groupByDay(exams).map(group => {
    const rows = group.exams.map(exam => {
      const font = '500 29px ' + (exam.courseName ? serif : code);
      ctx.font = font;
      const title = wrap(ctx, exam.courseName || exam.courseCode || '—', courseWidth);
      ctx.font = '21px ' + sans;
      const place = wrap(ctx, [exam.room, exam.campus].filter(Boolean).join(' · ') || '—', courseWidth);
      return { exam, font, title, place, height: 28 + title.length * 37 + place.length * 28 };
    });
    return { group, rows, height: 58 + rows.reduce((sum, row) => sum + row.height, 0) };
  });

  ctx.font = '20px ' + code;
  const classLines = wrap(ctx, classes.join(' · '), contentWidth);
  const top = 162;
  const footerY = top + groups.reduce((sum, group) => sum + group.height + 20, 0);
  const height = footerY + (classLines.length ? 40 + 29 * classLines.length : 0) + 92;

  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);

  function text(value: string, x: number, y: number, font: string, color: string) {
    ctx!.fillStyle = color;
    ctx!.font = font;
    ctx!.fillText(value, x, y);
  }
  function line(x: number, end: number, y: number) {
    ctx!.fillStyle = rule;
    ctx!.fillRect(x, y, end - x, 1);
  }

  const logo = new Image();
  logo.src = 'data:image/png;base64,' + KAO_PNG;
  await logo.decode();
  ctx.fillStyle = seal;
  ctx.beginPath();
  ctx.roundRect(margin, 40, 66, 66, 12);
  ctx.fill();
  ctx.drawImage(logo, margin + 14, 50, 38, 44);
  text('NJUPT EXAMS', margin + 86, 56, '500 17px ' + sans, muted);
  text(opts.title, margin + 86, 103, '500 43px ' + serif, ink);
  const summary = opts.sub.replace('{n}', String(exams.length)).replace('{d}', String(groups.length));
  text(summary, margin, 140, '22px ' + sans, muted);

  let y = top;
  for (const { group, rows, height: groupHeight } of groups) {
    ctx.fillStyle = card;
    ctx.strokeStyle = rule;
    ctx.beginPath();
    ctx.roundRect(margin, y, contentWidth, groupHeight, 12);
    ctx.fill();
    ctx.stroke();
    text(formatDay(group.date, opts.lang), rowX, y + 38, '27px ' + serif, ink);
    ctx.textAlign = 'right';
    const count = rows.length;
    text(zh ? count + ' 场' : count + (count === 1 ? ' exam' : ' exams'),
      width - rowX, y + 37, '20px ' + sans, muted);
    ctx.textAlign = 'left';
    y += 58;
    for (const row of rows) {
      line(rowX, width - rowX, y);
      text(formatRange(row.exam.start, row.exam.end), rowX, y + 39, '24px ' + sans, ink);
      const minutes = Math.round((row.exam.end.getTime() - row.exam.start.getTime()) / 60000);
      text(minutes + (zh ? ' 分钟' : ' min'), rowX, y + 69, '19px ' + sans, muted);
      row.title.forEach((value, i) => text(value, courseX, y + 39 + i * 37, row.font, ink));
      row.place.forEach((value, i) => text(value, courseX, y + 32 + row.title.length * 37 + i * 28,
        '21px ' + sans, muted));
      y += row.height;
    }
    y += 20;
  }

  if (classLines.length) {
    text(zh ? '涉及班级' : 'Classes', margin, y + 26, '20px ' + sans, muted);
    y += 40;
    for (const value of classLines) {
      text(value, margin, y + 18, '20px ' + code, ink);
      y += 29;
    }
  }
  line(margin, width - margin, y + 20);
  text(zh ? '考试安排以教务处官方通知为准' : 'Check times and rooms against official announcements.',
    margin, y + 57, '18px ' + sans, muted);
  return canvas;
}
