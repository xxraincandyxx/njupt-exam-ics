import type { Exam } from '../types';
import { renderOverview } from './overview-svg';

/**
 * Exports the selected exams as a single-page PDF: the overview is composed
 * as SVG, rasterized on a canvas at 2×, and the JPEG is wrapped in a
 * hand-rolled PDF (DCTDecode image XObject) — zero dependencies, and the
 * CJK text renders identically to the on-screen version.
 */
export async function downloadOverviewPdf(
  exams: Exam[],
  opts: { lang: 'en' | 'zh'; title: string; sub: string; theme?: 'light' | 'dark' },
): Promise<void> {
  const canvas = await renderOverview(exams, opts);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.9),
  );
  if (!blob) throw new Error('JPEG encoding failed');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  const pdfBlob = wrapJpegInPdf(jpeg, canvas.width, canvas.height);
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  const first = exams[0]?.start;
  const stamp = first
    ? `${first.getFullYear()}${String(first.getMonth() + 1).padStart(2, '0')}${String(
        first.getDate(),
      ).padStart(2, '0')}`
    : 'schedule';
  a.href = url;
  a.download = `exam-overview-${stamp}-${exams.length}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Minimal but spec-conforming single-page PDF wrapping a JPEG as an image
 * XObject. Page size in points preserves the image aspect ratio.
 */
function wrapJpegInPdf(jpeg: Uint8Array, imgW: number, imgH: number): Blob {
  const pageW = 450; // pt
  const pageH = Math.round((pageW * imgH) / imgW);
  const enc = new TextEncoder();

  const chunks: Uint8Array[] = [];
  let offset = 0;
  const push = (part: string | Uint8Array) => {
    const data = typeof part === 'string' ? enc.encode(part) : part;
    chunks.push(data);
    offset += data.length;
  };

  const objOffsets: number[] = new Array(6).fill(0);
  push('%PDF-1.4\n');

  const obj = (n: number, body: string) => {
    objOffsets[n] = offset;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };

  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R >>`,
  );

  objOffsets[4] = offset;
  const imgHead =
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH}` +
    ` /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`;
  push(imgHead);
  push(jpeg);
  push('\nendstream\nendobj\n');

  const content = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`;
  const contentLen = enc.encode(content).length;
  obj(5, `<< /Length ${contentLen} >>\nstream\n${content}\nendstream`);

  const xrefStart = offset;
  let xref = 'xref\n0 6\n0000000000 65535 f \n';
  for (let n = 1; n <= 5; n++) {
    xref += `${String(objOffsets[n]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  push(xref);

  return new Blob(chunks, { type: 'application/pdf' });
}
