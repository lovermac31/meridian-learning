/**
 * The buyer's payment receipt (one layout for the email and for the copy saved from the page) and the one-time code email.
 * It states only what the order record holds. It is a payment receipt, not a VAT invoice, and says so.
 * Tables and inline styles, because mail apps need them.
 */
import type { DigitalProduct } from './digitalDelivery.js';

export type ReceiptData = { code: string; product: DigitalProduct; amount: number; paidAt: Date; orderUrl?: string; openUntil?: Date };

export const SUPPORT_EMAIL = 'info@jurassiclearning.com';
const SITE = 'https://jurassiclearning.com';
/** The Vietnamese lines are part of the design but stay out until a native reader has approved them. */
const VIETNAMESE_APPROVED = false;
const vi = (text: string) => VIETNAMESE_APPROVED ? text : '';
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const vnd = (amount: number) => `${new Intl.NumberFormat('en-US').format(amount)}₫`;
// Every price shows VND and US$ (owner rule). These are the same US$ figures as the product pages (src/money/currency.ts);
// a serverless function cannot import that module, so tests/digital-delivery.test.ts holds the two together.
const NO_APPROVED_USD = new Set(['rr-l1-wind-sun-yellow-coat', 'mango-l2', 'thinking-expeditions-l1', 'thinking-expeditions-l2']);
const FIXED_USD: Record<string, number> = { 'story-workbooks-l1': 15, 'story-workbooks-l2': 10, 'story-workbooks-l3': 10, 'story-workbooks-l4': 10, 'story-workbooks-l5': 10 };
/** The dong paid, with US$ beside it: the approved figure at the list price, otherwise a conversion marked ≈. */
function price({ amount, product }: ReceiptData): string {
  const approved = amount === product.amount && !NO_APPROVED_USD.has(product.id);
  return `${vnd(amount)} (${approved ? `US$${FIXED_USD[product.id] ?? Math.ceil(amount / 25_897)}` : `≈ US$${Math.round(amount / 26_250)}`})`;
}
const vnDate = (date: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
const vnDateTime = (date: Date) => `${vnDate(date)}, ${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)} (Vietnam time)`;
const LICENCE = "The licence is inside each file. Each copy carries your email address and order code; please do not share or resell it.";

export const receiptSubject = (code: string) => `Your files are ready: order ${code}`;

export function receiptText(d: ReceiptData): string {
  return [
    'PAYMENT RECEIVED', 'Your files are ready.', '',
    ...(d.orderUrl ? ['Open this page, then enter the code we send to this email address:', d.orderUrl, ...(d.openUntil ? [`Open until ${vnDateTime(d.openUntil)}: 24 hours. After that, request new access on the same page.`] : []), ''] : []),
    'RECEIPT', `Product: ${d.product.title} (${d.product.prefix})`, `Order: ${d.code}`, `Paid: ${vnDateTime(d.paidAt)}, by bank transfer`, `Total: ${price(d)}`, '',
    'This is a payment receipt, not a VAT invoice.', '',
    `In your download: ${d.product.files.map((f) => f.label).join(', ')} (PDF)`, LICENCE, '',
    `Need help? Reply to this email or write to ${SUPPORT_EMAIL}.`,
  ].join('\n');
}

function layout(title: string, preview: string, rows: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="light"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#f4efe6;font-family:Arial,Helvetica,sans-serif;color:#2b2418;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe6;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4d9c5;">
<tr><td align="center" style="background:#1f1a12;padding:28px 20px 20px;border-bottom:4px solid #c89b4a;"><img src="${SITE}/jurassic-english-logo-200.png" width="150" alt="Jurassic Learning" style="display:block;border:0;width:150px;height:auto;color:#ffffff;"></td></tr>
${rows}
<tr><td align="center" style="background:#1f1a12;padding:18px;color:#cfc3ab;font-size:12px;line-height:1.6;">Jurassic Learning · <a href="${SITE}" style="color:#e2b866;text-decoration:none;">jurassiclearning.com</a></td></tr>
</table></td></tr></table></body></html>`;
}
const heading = (small: string, big: string, text: string) => `<tr><td style="padding:30px 32px 8px;">
<p style="margin:0 0 6px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#8a611b;font-weight:bold;">${small}</p>
<h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;color:#1f1a12;">${big}</h1>
<p style="margin:0;font-size:16px;line-height:1.55;">${text}</p>`;

export function receiptHtml(d: ReceiptData): string {
  const url = d.orderUrl ? escapeHtml(d.orderUrl) : '';
  const row = (label: string, value: string) => `<tr><td style="padding:5px 18px;color:#6b6152;vertical-align:top;">${label}</td><td align="right" style="padding:5px 18px;">${value}</td></tr>`;
  return layout(receiptSubject(d.code), url ? `Payment received. Your download is open for 24 hours.${vi(' / Đã nhận thanh toán. Link tải mở trong 24 giờ.')}` : `Payment received: ${price(d)}.`, `${heading(`Payment received${vi(' · Đã nhận thanh toán')}`, url ? 'Your files are ready.' : 'Thank you.',
    url ? 'Thank you. Press the button, then enter the code we send to this email address. Only this email address can open your download.' : 'We have received your payment.')}
${url ? vi('<p style="margin:8px 0 0;font-size:14px;line-height:1.55;color:#6b6152;">Cảm ơn quý phụ huynh. Bấm nút bên dưới, rồi nhập mã được gửi đến email này. Chỉ email này mới tải được sách.</p>') : ''}</td></tr>
${url ? `<tr><td align="center" style="padding:22px 32px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#8a611b" style="border-radius:8px;"><a href="${url}" style="display:inline-block;padding:16px 34px;font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;">Get my files${vi(' · Tải sách')}</a></td></tr></table>
${d.openUntil ? `<p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#6b6152;">Open until <strong>${vnDateTime(d.openUntil)}</strong>: 24 hours. After that, request new access on the same page.${vi('<br>Mở trong 24 giờ. Hết hạn, quý phụ huynh có thể yêu cầu cấp lại.')}</p>` : ''}</td></tr>` : ''}
<tr><td style="padding:${url ? 0 : 18}px 32px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf6ee;border:1px solid #e4d9c5;border-radius:10px;font-size:14px;line-height:1.45;">
<tr><td colspan="2" style="padding:14px 18px 6px;font-weight:bold;font-size:15px;">Receipt${vi(' · Biên nhận')}</td></tr>
${row('Product', `${escapeHtml(d.product.title)} (${escapeHtml(d.product.prefix)})`)}${row('Order', escapeHtml(d.code))}${row('Paid', vnDateTime(d.paidAt))}${row('Method', 'Bank transfer')}
<tr><td style="padding:10px 18px 14px;border-top:1px solid #e4d9c5;font-weight:bold;">Total</td><td align="right" style="padding:10px 18px 14px;border-top:1px solid #e4d9c5;font-weight:bold;font-size:18px;">${price(d)}</td></tr></table>
<p style="margin:10px 0 0;font-size:12px;color:#6b6152;">This is a payment receipt, not a VAT invoice.${vi(' · Đây là biên nhận thanh toán, không phải hóa đơn GTGT.')}</p></td></tr>
<tr><td style="padding:0 32px 26px;font-size:14px;line-height:1.6;"><p style="margin:0 0 6px;font-weight:bold;">In your download</p><p style="margin:0;">${d.product.files.map((f) => escapeHtml(f.label)).join(' · ')} (PDF)</p>
<p style="margin:14px 0 0;color:#6b6152;">${LICENCE}</p><p style="margin:14px 0 0;">Need help? ${url ? 'Reply to this email.' : `Email <a href="mailto:${SUPPORT_EMAIL}" style="color:#8a611b;">${SUPPORT_EMAIL}</a>.`}</p></td></tr>`);
}

/** The code is not in the subject line, so it does not show on a locked phone. */
export function codeEmail(code: string, otp: string, openUntil: Date): { subject: string; html: string; text: string } {
  const subject = `Your download code: order ${code}`;
  const spaced = `${otp.slice(0, 3)} ${otp.slice(3)}`;
  return {
    subject,
    text: [`Your download code is ${spaced}`, '', 'Enter it on your order page. It works once, for 10 minutes.', `Your files stay open until ${vnDateTime(openUntil)}.`, '', 'If you did not ask for this code, ignore this email. We never ask for it by phone or chat.', '', `Order ${code}. Need help? Reply to this email.`].join('\n'),
    html: layout(subject, 'Enter this code on your order page.', `${heading(`Order ${escapeHtml(code)}`, 'Your download code', 'Enter this code on your order page. It works once, for 10 minutes.')}</td></tr>
<tr><td align="center" style="padding:18px 32px;"><div style="display:inline-block;background:#faf6ee;border:1px solid #e4d9c5;border-radius:10px;padding:16px 28px;font-size:34px;font-weight:bold;letter-spacing:4px;color:#1f1a12;">${spaced}</div></td></tr>
<tr><td style="padding:0 32px 26px;font-size:14px;line-height:1.6;"><p style="margin:0;">Your files stay open until <strong>${vnDateTime(openUntil)}</strong>.</p><p style="margin:14px 0 0;color:#6b6152;">If you did not ask for this code, ignore this email. We never ask for it by phone or chat.</p><p style="margin:14px 0 0;">Need help? Reply to this email.</p></td></tr>`),
  };
}
