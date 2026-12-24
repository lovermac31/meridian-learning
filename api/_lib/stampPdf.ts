/** Prints one line at the bottom of every page, so each copy shows which order it belongs to. */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/** The standard PDF fonts hold plain Latin letters only; anything else is folded or dropped instead of failing the download. */
const plain = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\x20-\x7e]/g, '').trim();

export async function stampPdf(master: Uint8Array, email: string, code: string): Promise<Uint8Array> {
  const doc = await PDFDocument.load(master, { updateMetadata: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const line = `Licensed to ${plain(email)} - Order ${plain(code)} - Please do not share or resell`;
  for (const page of doc.getPages()) {
    const { width } = page.getSize();
    const size = Math.min(7, (7 * (width - 40)) / font.widthOfTextAtSize(line, 7));
    page.drawText(line, { x: (width - font.widthOfTextAtSize(line, size)) / 2, y: 6, size, font, color: rgb(0.45, 0.45, 0.45) });
  }
  return doc.save({ useObjectStreams: true });
}
