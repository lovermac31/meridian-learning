/**
 * The buyer's payment receipt: one HTML layout for the email and for the copy saved from the page, plus a plain-text version.
 * It states only what the order record holds. It is a payment receipt, not a VAT invoice, and says so.
 * English only until a native reader has approved Vietnamese wording. Tables and inline styles, because mail apps need them.
 */
import type { DigitalProduct } from './digitalDelivery.js';

export type ReceiptData = { code: string; product: DigitalProduct; amount: number; paidAt: Date; name?: string | null; orderUrl?: string; linkUntil?: Date };

export const SUPPORT_EMAIL = 'info@jurassicenglish.com';
const SITE = 'https://jurassicenglish.com';
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** One line, no control characters: a typed name must not shape the email. */
const cleanName = (value?: string | null) => (value ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, 120);
const vnd = (amount: number) => `${new Intl.NumberFormat('en-US').format(amount)}₫`;
const vnDate = (date: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
const vnDateTime = (date: Date) => `${vnDate(date)}, ${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)} (Vietnam time)`;

export const receiptSubject = (code: string) => `Your receipt and download: order ${code}`;

export function receiptText(d: ReceiptData): string {
  const name = cleanName(d.name);
  return [
    'JURASSIC ENGLISH: PAYMENT RECEIPT', '',
    ...(name ? [`Received from: ${name}`] : []),
    `Order code: ${d.code}`, `Paid: ${vnDateTime(d.paidAt)}`, 'Method: bank transfer', '',
    `${d.product.title}: ${vnd(d.amount)}`, ...d.product.files.map((f) => `  - ${f.label} (PDF)`), '',
    `Total paid: ${vnd(d.amount)}`, '',
    ...(d.orderUrl ? ['Download your files:', d.orderUrl, ...(d.linkUntil ? [`This link works until ${vnDate(d.linkUntil)}. Save the PDFs to your device, and keep this email private: the link opens your order.`] : []), ''] : []),
    d.product.licence, '',
    `Need help? Email ${SUPPORT_EMAIL} or message us on Zalo: ${SITE}/go/zalo/${d.product.id}. Quote your order code.`, '',
    'This is a payment receipt, not a VAT invoice.',
  ].join('\n');
}

export function receiptHtml(d: ReceiptData): string {
  const name = cleanName(d.name);
  const font = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;";
  const row = (label: string, value: string) => `<tr><td style="${font}padding:7px 0;font-size:14px;line-height:20px;color:#5b6462;width:38%;vertical-align:top">${label}</td><td style="${font}padding:7px 0;font-size:14px;line-height:20px;color:#1c2526;font-weight:600;vertical-align:top">${value}</td></tr>`;
  const url = d.orderUrl ? escapeHtml(d.orderUrl) : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="light"><title>${escapeHtml(receiptSubject(d.code))}</title>
<style>@media (max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}}@media print{.noprint{display:none!important}body,.bg{background:#fff!important}}</style></head>
<body style="margin:0;padding:0;background:#f3efe6;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden">Payment received: ${vnd(d.amount)}. ${url ? 'Your files are ready to download.' : `Order ${escapeHtml(d.code)}.`}</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe6"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e6dec8;border-radius:14px;overflow:hidden">
<tr><td class="pad" style="background:#1e4d3b;padding:24px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="width:84px;vertical-align:middle"><img src="${SITE}/jurassic-english-logo-200.png" width="76" alt="Jurassic English" style="display:block;border:0;width:76px;height:auto;color:#ffffff;${font}font-size:12px"></td>
<td align="right" style="${font}vertical-align:middle;color:#ffffff"><div style="font-size:24px;line-height:30px;font-weight:700">Receipt</div><div style="font-size:14px;line-height:20px;color:#dfe9e4">${escapeHtml(d.code)}</div></td>
</tr></table></td></tr>
<tr><td class="pad" style="padding:30px 36px 6px;${font}color:#1c2526">
<h1 style="margin:0 0 8px;font-size:22px;line-height:29px;font-weight:700">Thank you${name ? `, ${escapeHtml(name)}` : ''}. We have received your payment.</h1>
<p style="margin:0;font-size:15px;line-height:23px;color:#3c4644">${url ? 'Your files are ready. Use the button below to download them.' : 'Your files are on the page where you saved this receipt.'}</p>
</td></tr>
${url ? `<tr class="noprint"><td class="pad" style="padding:20px 36px 4px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#b45309;border-radius:10px"><a href="${url}" style="${font}display:inline-block;padding:14px 26px;font-size:16px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none">Download your files</a></td></tr></table>
${d.linkUntil ? `<p style="${font}margin:12px 0 0;font-size:13px;line-height:20px;color:#5b6462">This link works until ${vnDate(d.linkUntil)}. Save the PDFs to your device, and keep this email private: the link opens your order.</p>` : ''}</td></tr>` : ''}
<tr><td class="pad" style="padding:22px 36px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6dec8;border-bottom:1px solid #e6dec8">
${name ? row('Received from', escapeHtml(name)) : ''}${row('Order code', escapeHtml(d.code))}${row('Paid', vnDateTime(d.paidAt))}${row('Method', 'Bank transfer')}
</table></td></tr>
<tr><td class="pad" style="padding:20px 36px 0"><table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
<tr><th align="left" style="${font}padding:0 0 8px;font-size:13px;line-height:18px;color:#5b6462;font-weight:600">Item</th><th align="right" style="${font}padding:0 0 8px;font-size:13px;line-height:18px;color:#5b6462;font-weight:600">Amount</th></tr>
<tr><td style="${font}padding:0 12px 14px 0;font-size:15px;line-height:22px;color:#1c2526;vertical-align:top"><strong>${escapeHtml(d.product.title)}</strong><br><span style="font-size:14px;color:#3c4644">Digital download, ${d.product.files.length} PDF files:<br>${d.product.files.map((f) => escapeHtml(f.label)).join('<br>')}</span></td>
<td align="right" style="${font}padding:0 0 14px;font-size:15px;line-height:22px;color:#1c2526;vertical-align:top;white-space:nowrap">${vnd(d.amount)}</td></tr>
<tr><td style="${font}padding:14px 0;border-top:2px solid #1e4d3b;font-size:16px;line-height:24px;font-weight:700;color:#1e4d3b">Total paid</td><td align="right" style="${font}padding:14px 0;border-top:2px solid #1e4d3b;font-size:20px;line-height:24px;font-weight:700;color:#1e4d3b;white-space:nowrap">${vnd(d.amount)}</td></tr>
</table></td></tr>
<tr><td class="pad" style="padding:8px 36px 28px;${font}font-size:14px;line-height:22px;color:#3c4644">
<p style="margin:0 0 14px">${escapeHtml(d.product.licence)}</p>
<p style="margin:0"><strong style="color:#1c2526">Need help?</strong> Email <a href="mailto:${SUPPORT_EMAIL}" style="color:#1e4d3b">${SUPPORT_EMAIL}</a> or <a href="${SITE}/go/zalo/${d.product.id}" style="color:#1e4d3b">message us on Zalo</a>, and quote order code ${escapeHtml(d.code)}.</p>
</td></tr>
<tr><td class="pad" style="background:#faf7f2;border-top:1px solid #e6dec8;padding:16px 36px;${font}font-size:12px;line-height:18px;color:#5b6462">Jurassic English · <a href="${SITE}" style="color:#5b6462">jurassicenglish.com</a><br>This is a payment receipt, not a VAT invoice.</td></tr>
</table></td></tr></table></body></html>`;
}
