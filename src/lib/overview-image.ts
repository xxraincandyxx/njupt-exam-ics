import type { Exam } from '../types';
import { renderOverview, type OverviewOptions } from './overview-canvas';

export async function downloadOverviewPng(
  exams: Exam[],
  opts: OverviewOptions,
): Promise<void> {
  const canvas = await renderOverview(exams, opts);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) throw new Error('PNG encoding failed');

  const a = document.createElement('a');
  const pngUrl = URL.createObjectURL(blob);
  a.href = pngUrl;
  const first = exams[0]?.start;
  const stamp = first
    ? `${first.getFullYear()}${String(first.getMonth() + 1).padStart(2, '0')}${String(
        first.getDate(),
      ).padStart(2, '0')}`
    : 'schedule';
  a.download = `exam-overview-${stamp}-${exams.length}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(pngUrl), 4000);
}
