import type { Exam } from '../types';
import { buildOverviewSvg } from './overview-svg';

/**
 * Renders the selected exams into a shareable portrait overview image
 * (SVG composed in-browser, rasterized to PNG on a canvas, downloaded).
 */
export async function downloadOverviewPng(
  exams: Exam[],
  opts: { lang: 'en' | 'zh'; title: string; sub: string; theme?: 'light' | 'dark' },
): Promise<void> {
  const { svg, width, height } = buildOverviewSvg(exams, opts);

  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = new Image();
    img.decoding = 'sync';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('overview render failed'));
      img.src = url;
    });
    if (img.decode) {
      try {
        await img.decode();
      } catch {
        /* decode() is best-effort; onload already resolved */
      }
    }

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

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
  } finally {
    URL.revokeObjectURL(url);
  }
}
