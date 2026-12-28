import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { PRODUCTS_PATH, productSampleAnchor } from '../i18n/content/products';
import { SAMPLE_PACK_PAGES, sampleContactError, samplePackContent } from '../i18n/content/samplePack';
import { STORY_CLUB_ZALO } from '../i18n/content/storyClub';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { glue } from '../i18n/glue';
import { trackCtaClick } from '../lib/analytics';
import { recordClientEvent } from '../lib/tracker';
import { SAMPLE_PACK_ANCHOR } from '../lib/headerCta';
import { readVisitorSource } from '../lib/productsSource';
import { submitSamplePack } from '../lib/samplePackRequest';
import { PhoneNumberField } from './PhoneNumberField';
import { PRIMARY_BTN } from './HomeOverhaul';

const FIELD =
  'mt-1 block w-full min-h-11 rounded-xl border border-sb-field bg-white px-3 py-2 text-base text-sb-ink aria-invalid:border-2 aria-invalid:border-[#8E352A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep';
const LABEL = 'block text-sm font-bold text-sb-forest';
const ERROR = 'mt-1.5 text-sm font-bold text-[#8E352A]';
/** Words whole at the end of a line, and a remark in brackets on one line: "Tên của bạn / (không bắt buộc)". */
const labelText = (text: string) => glue(text).replace(/\([^)]*\)/g, (remark) => remark.replace(/ /g, '\u00a0'));

type Status = 'idle' | 'sending' | 'sent' | 'failed';
/** What stopped a send. The words come from the copy; the kind says which box is wrong. */
type Refusal = 'contact' | 'phone' | 'email' | 'consent' | 'failed';

/** One true page of each sample, above its own name: the picture and the name come from the same entry. */
function SamplePages({ items }: { items: { id: string; label: string; picture?: string }[] }) {
  return (
    <ul className="mt-5 grid grid-cols-3 gap-3 sm:gap-5" data-sample-pack-pages="">
      {SAMPLE_PACK_PAGES.map((page) => {
        const item = items.find((entry) => entry.id === page.id)!;
        return (
          <li key={page.id}>
            <img
              src={`${page.image}-300.webp`}
              srcSet={`${page.image}-300.webp 300w, ${page.image}-600.webp 600w`}
              sizes="(min-width: 1280px) 202px, (min-width: 1024px) calc(18.2vw - 44px), calc(33vw - 30px)"
              alt={item.picture ?? ''}
              width={300}
              height={425}
              loading="lazy"
              decoding="async"
              className="aspect-[300/425] w-full rounded-lg border border-sb-border bg-white object-cover object-top shadow-warm"
            />
            <p className="mt-2 text-balance text-center text-base font-bold leading-snug text-sb-forest">{item.label}</p>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The free sample pack (website assessment, 27 Oct 2026): one form, one offer. Name and age are optional; a Zalo number
 * or an email and an explicit consent tick are required. The thank-you screen opens the view-only samples on /products
 * and offers one next step, Story Club on Zalo. `placement` names where it sits (home, products) for the lead record.
 * A refused send marks the wrong box, writes the reason right under it and puts the reader there (review AC-8).
 */
export function SamplePackForm({ placement }: { placement: 'home' | 'products' }) {
  const locale = getCurrentLocale();
  const copy = samplePackContent[locale];
  const wide = placement === 'home';
  const [status, setStatus] = useState<Status>('idle');
  // A new object for every refused send, so a second try with the same fault moves the reader again.
  const [refusal, setRefusal] = useState<{ kind: Refusal } | null>(null);
  const [startedAt, setStartedAt] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  useEffect(() => setStartedAt(new Date().toISOString()), []);
  // The first wrong box gets the focus; when the server did not take the send, its message does. Nobody hunts for the reason.
  useEffect(() => {
    if (!refusal) return;
    const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? failedRef.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }, [refusal]);
  // The form is gone after a send that worked: the thank-you takes over the focus.
  useEffect(() => {
    if (status === 'sent') thanksRef.current?.focus();
  }, [status]);

  const kind = refusal?.kind;
  const phoneWrong = kind === 'phone' || kind === 'contact';
  const emailWrong = kind === 'email' || kind === 'contact';
  const errorId = (box: 'phone' | 'email' | 'consent') => `${SAMPLE_PACK_ANCHOR}-${box}-error`;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const phone = String(data.get('phone') ?? '');
    const email = String(data.get('email') ?? '');
    const contactError = sampleContactError(phone, email);
    if (contactError) return setRefusal({ kind: contactError });
    if (data.get('consent') !== 'on') return setRefusal({ kind: 'consent' });
    setRefusal(null);
    setStatus('sending');
    let source: string | null = null;
    try {
      source = readVisitorSource(window.location.search, window.sessionStorage);
    } catch {
      source = null;
    }
    try {
      await submitSamplePack({
        name: String(data.get('name') ?? ''),
        phone,
        email,
        childAge: String(data.get('childAge') ?? ''),
        teacher: data.get('teacher') === 'on',
        consent: true,
        locale,
        placement,
        source,
        website: String(data.get('website') ?? ''),
        startedAt,
      });
      setStatus('sent');
      recordClientEvent({ event: 'lead_submit' });
      try {
        trackCtaClick({ label: `sample_pack_submit_${placement}`, type: 'primary', segment: 'parent_student' });
      } catch {
        /* Measurement must not block the thank-you screen. */
      }
    } catch {
      setStatus('failed');
      setRefusal({ kind: 'failed' });
    }
  };

  return (
    <section id={SAMPLE_PACK_ANCHOR} className={`scroll-mt-24 px-4 sm:px-6 ${wide ? 'pb-12 pt-8' : 'bg-sb-cream py-12'}`} aria-labelledby={`${SAMPLE_PACK_ANCHOR}-heading`}>
      <div className={`mx-auto rounded-[1.5rem] border border-sb-border bg-white p-5 shadow-warm sm:p-7 ${wide ? 'max-w-[1240px] lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-x-12 lg:p-9 xl:grid-cols-[1.35fr_1fr]' : 'max-w-2xl'}`}>
        <div>
        <h2 id={`${SAMPLE_PACK_ANCHOR}-heading`} className="text-2xl font-extrabold leading-tight text-sb-forest">{glue(copy.heading)}</h2>
          {wide ? <SamplePages items={copy.thanks.items} /> : null}
        </div>
        {/* min-w-0: the country list's own width must not push the three pages together. */}
        <div className="min-w-0">
        {status === 'sent' ? (
          <div ref={thanksRef} tabIndex={-1} className="mt-4 scroll-mt-28 focus:outline-none" role="status">
            <p className="font-bold text-sb-forest">{copy.thanks.heading}</p>
            <ul className="mt-3 space-y-2">
              {copy.thanks.items.map((item) => (
                <li key={item.id}>
                  <a className="inline-flex items-center gap-2 font-bold text-sb-amber-deep underline underline-offset-4" href={`${getLocalizedHref(PRODUCTS_PATH, locale)}#${productSampleAnchor(item.id)}`} data-sample-pack={item.id}>
                    <Check aria-hidden="true" className="h-4 w-4" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              className={`${PRIMARY_BTN} mt-5`}
              href={STORY_CLUB_ZALO}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="sample-pack-zalo"
              onClick={() => recordClientEvent({ event: 'checkout_start', product_id: 'story-club' })}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              {copy.thanks.next}
            </a>
          </div>
        ) : (
          // Before hydration the submit button is disabled (startedAt is set by the first effect), so an early tap or Enter
          // cannot fall back to a native submit; method="post" keeps the contact out of any URL regardless (QA, 27 Oct 2026).
          // A mark goes as soon as its own box is changed; what is still wrong is said again at the next send.
          <form
            ref={formRef}
            method="post"
            className="mt-4 space-y-4"
            onSubmit={onSubmit}
            onInput={(event) => { if ((event.target as HTMLElement).getAttribute('aria-invalid') === 'true') setRefusal(null); }}
            noValidate
          >
            <div className="space-y-3" data-sample-pack-contact>
              <div>
                <span className={LABEL}>{labelText(copy.phone)}</span>
                <PhoneNumberField id={`${SAMPLE_PACK_ANCHOR}-phone`} name="phone" label={copy.phone} locale={locale} className={`mt-1 ${phoneWrong ? '[&>div]:border-2 [&>div]:border-[#8E352A]' : ''}`} selectClassName="min-[340px]:max-[389px]:max-w-[9rem]" invalid={phoneWrong} describedBy={phoneWrong ? errorId('phone') : undefined} />
                {phoneWrong ? <p id={errorId('phone')} className={ERROR} role="alert">{copy.errors[kind]}</p> : null}
              </div>
              <div>
                <label className={LABEL}>
                  {labelText(copy.email)}
                  <input className={FIELD} name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} aria-invalid={emailWrong || undefined} aria-describedby={emailWrong ? errorId(kind === 'contact' ? 'phone' : 'email') : undefined} />
                </label>
                {kind === 'email' ? <p id={errorId('email')} className={ERROR} role="alert">{copy.errors.email}</p> : null}
              </div>
              <p className="text-sm text-sb-slate">{copy.contactConsent}</p>
            </div>
            <div className="grid grid-cols-2 items-end gap-3 max-[359px]:grid-cols-1 sm:gap-4">
              <label className={LABEL}>
                {labelText(copy.name)}
                <input className={FIELD} name="name" type="text" autoComplete="name" maxLength={120} />
              </label>
              <label className={LABEL}>
                {labelText(copy.childAge)}
                <input className={FIELD} name="childAge" type="text" inputMode="numeric" maxLength={2} pattern="[0-9]*" />
              </label>
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm text-sb-ink">
              <input type="checkbox" name="teacher" className="h-5 w-5 flex-none accent-sb-amber-deep" />
              <span>{copy.teacher}</span>
            </label>
            {/* Honeypot: people never see or fill it. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div>
              <label className="flex min-h-11 items-center gap-3 text-sm text-sb-ink">
                <input type="checkbox" name="consent" required className="h-5 w-5 flex-none rounded-sm accent-sb-amber-deep aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-[#8E352A]" aria-invalid={kind === 'consent' || undefined} aria-describedby={kind === 'consent' ? errorId('consent') : undefined} />
                <span>{glue(copy.consent)}</span>
              </label>
              {kind === 'consent' ? <p id={errorId('consent')} className={ERROR} role="alert">{copy.errors.consent}</p> : null}
            </div>
            {kind === 'failed' ? <p ref={failedRef} tabIndex={-1} className={ERROR} role="alert">{copy.errors.failed}</p> : null}
            <button type="submit" className={PRIMARY_BTN} disabled={!startedAt || status === 'sending'}>
              {glue(status === 'sending' ? copy.sending : copy.submit)}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
            <p className="text-sm text-sb-slate">
              {copy.privacy}{' '}
              <a className="py-3.5 underline underline-offset-2" href={getLocalizedHref('/legal/privacy', locale)}>{glue(copy.privacyLink)}</a>
            </p>
          </form>
        )}
        </div>
      </div>
    </section>
  );
}
