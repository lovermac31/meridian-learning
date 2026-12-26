import { useEffect, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { captureReferral } from '../lib/referralCode';
import { submitSchoolDemoRequest } from '../lib/schoolDemoRequestClient';
import { readFirstTouch, utmFromSearch } from '../lib/utmFirstTouch';
import type { SchoolDemoField } from '../lib/schoolDemoRequestSchema';

// Unlisted school demo request page (drafted 29 Nov 2026 for Ali's Pakistan schools trip). English only, noindex,
// linked from nowhere on the site: schools reach it from a printed QR code or a link a partner gives them. It asks what
// the school needs and shows no price. The site header and footer are off (see App.tsx), so the form is the one thing here.

export const SCHOOL_DEMO_PATH = '/schools/demo-request';

const FIELD =
  'mt-1 block w-full min-h-11 rounded-xl border border-sb-border bg-white px-3 py-2 text-base text-sb-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber';
const LABEL = 'block text-sm font-bold text-sb-forest';

const GRADES: Array<{ id: string; label: string }> = [
  { id: 'nursery_prep', label: 'Nursery, KG or prep' },
  { id: 'grade_1_2', label: 'Grades 1 to 2' },
  { id: 'grade_3_4', label: 'Grades 3 to 4' },
  { id: 'grade_5_6', label: 'Grades 5 to 6' },
  { id: 'grade_7_8', label: 'Grades 7 to 8' },
  { id: 'other', label: 'Other' },
];

const PRODUCTS: Array<{ id: string; label: string }> = [
  { id: 'coursebooks', label: 'English coursebooks (Student Book and Workbook)' },
  { id: 'phonics', label: 'Phonics books' },
  { id: 'teacher_kit', label: 'Teacher kit' },
  { id: 'not_sure', label: 'Not sure yet' },
];

const ROLES: Array<{ id: string; label: string }> = [
  { id: 'owner', label: 'Owner or director' },
  { id: 'principal', label: 'Principal or head' },
  { id: 'head_of_primary', label: 'Head of primary' },
  { id: 'academic_coordinator', label: 'Academic coordinator' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'other', label: 'Other' },
];

const ERRORS: Record<SchoolDemoField, string> = {
  schoolName: 'Please enter the school name.',
  city: 'Please enter the city.',
  region: 'Please enter the province or region.',
  country: 'Please enter the country.',
  contactName: 'Please enter your name.',
  contactEmail: 'Please enter a valid email address.',
  studentCount: 'Please enter the number of students as a whole number.',
  gradeLevels: 'Please choose at least one grade level.',
  consentContact: 'Please tick the box so we may contact you about this request.',
};

type Status = 'idle' | 'sending' | 'sent' | 'failed';

export function SchoolDemoRequestPage() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorField, setErrorField] = useState<SchoolDemoField | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState('');
  const [referrer, setReferrer] = useState('');

  useEffect(() => {
    setStartedAt(new Date().toISOString());
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    setReferrer(captureReferral(window.location.search, storage) ?? '');
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setErrorField(null);
    setErrorText(null);
    setStatus('sending');

    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    const touch = { ...readFirstTouch(storage), ...utmFromSearch(window.location.search) };

    const result = await submitSchoolDemoRequest({
      schoolName: String(data.get('schoolName') ?? ''),
      city: String(data.get('city') ?? ''),
      region: String(data.get('region') ?? ''),
      country: String(data.get('country') ?? ''),
      contactName: String(data.get('contactName') ?? ''),
      contactRole: String(data.get('contactRole') ?? ''),
      contactEmail: String(data.get('contactEmail') ?? ''),
      contactPhone: String(data.get('contactPhone') ?? ''),
      studentCount: String(data.get('studentCount') ?? ''),
      gradeLevels: data.getAll('gradeLevels').map(String),
      productsInterest: data.getAll('productsInterest').map(String),
      message: String(data.get('message') ?? ''),
      referrerCode: String(data.get('referrerCode') ?? ''),
      utmSource: touch.utm_source,
      utmMedium: touch.utm_medium,
      utmCampaign: touch.utm_campaign,
      utmContent: touch.utm_content,
      consentContact: data.get('consentContact') === 'on',
      website: String(data.get('website') ?? ''),
      startedAt,
    });

    if (result.ok) return setStatus('sent');
    setStatus('failed');
    if (result.field && ERRORS[result.field]) {
      setErrorField(result.field);
      setErrorText(ERRORS[result.field]);
    } else if (result.error === 'rate_limited') {
      setErrorText('Too many requests from this connection. Please wait a few minutes and try again.');
    } else {
      setErrorText('We could not send your request. Please try again in a moment.');
    }
  };

  const invalid = (field: SchoolDemoField) => errorField === field;

  return (
    <>
      <div className="border-b border-sb-border bg-sb-cream">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-5">
          <a href="/" className="font-wordmark text-[1.05rem] text-sb-forest" dir="ltr">
            Jurassic Learning<sup className="text-sb-amber-deep">™</sup>
          </a>
        </div>
      </div>
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-sb-cream px-4 py-10 sm:px-6" lang="en">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-extrabold leading-tight text-sb-forest">Request a demo for your school</h1>
          <p className="mt-3 text-base text-sb-ink">
            Tell us about your school and we will contact you to arrange a demonstration of the Jurassic Learning
            coursebooks and phonics books for young learners.
          </p>

          {status === 'sent' ? (
            <div className="mt-8 rounded-[1.5rem] border border-sb-border bg-white p-6 shadow-warm" role="status" data-school-demo="sent">
              <p className="flex items-center gap-2 text-lg font-bold text-sb-forest">
                <Check aria-hidden="true" className="h-5 w-5" />
                Thank you. Your request has been received.
              </p>
              <p className="mt-2 text-base text-sb-ink">We will contact you by email to arrange the demo.</p>
            </div>
          ) : (
            // method="post" keeps the contact details out of any address even if the form is submitted before the page
            // has loaded; the button stays disabled until the first effect has set the start time.
            <form method="post" className="mt-8 space-y-6 rounded-[1.5rem] border border-sb-border bg-white p-5 shadow-warm sm:p-7" onSubmit={onSubmit} noValidate data-school-demo="form">
              <fieldset className="space-y-4">
                <legend className="text-lg font-bold text-sb-forest">The school</legend>
                <label className={LABEL}>
                  School name
                  <input className={FIELD} name="schoolName" type="text" autoComplete="organization" maxLength={200} required aria-invalid={invalid('schoolName')} />
                </label>
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className={LABEL}>
                    City
                    <input className={FIELD} name="city" type="text" autoComplete="address-level2" maxLength={200} required aria-invalid={invalid('city')} />
                  </label>
                  <label className={LABEL}>
                    Province or region
                    <input className={FIELD} name="region" type="text" autoComplete="address-level1" maxLength={200} required aria-invalid={invalid('region')} />
                  </label>
                  <label className={LABEL}>
                    Country
                    <input className={FIELD} name="country" type="text" autoComplete="country-name" maxLength={200} required aria-invalid={invalid('country')} />
                  </label>
                </div>
                <label className={LABEL}>
                  Number of students who would use the books
                  <input className={FIELD} name="studentCount" type="text" inputMode="numeric" maxLength={7} required aria-invalid={invalid('studentCount')} />
                </label>
              </fieldset>

              <fieldset aria-invalid={invalid('gradeLevels')}>
                <legend className="text-lg font-bold text-sb-forest">Grade levels</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {GRADES.map((grade) => (
                    <label key={grade.id} className="flex items-center gap-3 text-base text-sb-ink">
                      <input type="checkbox" name="gradeLevels" value={grade.id} className="h-5 w-5 flex-none accent-sb-amber-deep" />
                      <span>{grade.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-lg font-bold text-sb-forest">Interested in</legend>
                <div className="mt-2 grid gap-2">
                  {PRODUCTS.map((product) => (
                    <label key={product.id} className="flex items-center gap-3 text-base text-sb-ink">
                      <input type="checkbox" name="productsInterest" value={product.id} className="h-5 w-5 flex-none accent-sb-amber-deep" />
                      <span>{product.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-4">
                <legend className="text-lg font-bold text-sb-forest">Your contact details</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={LABEL}>
                    Your name
                    <input className={FIELD} name="contactName" type="text" autoComplete="name" maxLength={200} required aria-invalid={invalid('contactName')} />
                  </label>
                  <label className={LABEL}>
                    Your role
                    <select className={FIELD} name="contactRole" defaultValue="">
                      <option value="">Choose</option>
                      {ROLES.map((role) => (
                        <option key={role.id} value={role.id}>{role.label}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={LABEL}>
                    Email
                    <input className={FIELD} name="contactEmail" type="email" inputMode="email" autoComplete="email" maxLength={254} required aria-invalid={invalid('contactEmail')} />
                  </label>
                  <label className={LABEL}>
                    Phone or WhatsApp (optional)
                    <input className={FIELD} name="contactPhone" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} />
                  </label>
                </div>
                <label className={LABEL}>
                  Anything we should know (optional)
                  <textarea className={FIELD} name="message" rows={3} maxLength={2000} />
                </label>
                <label className={LABEL}>
                  Referrer code (optional)
                  <input className={FIELD} name="referrerCode" type="text" maxLength={16} autoCapitalize="characters" value={referrer} onChange={(event) => setReferrer(event.target.value)} />
                  <span className="mt-1 block text-xs font-normal text-sb-slate">If someone from Jurassic Learning gave you a code, it is filled in for you. Leave it empty if you have none.</span>
                </label>
              </fieldset>

              {/* Honeypot: people never see or fill it. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <label className="flex items-start gap-3 text-sm text-sb-ink">
                <input type="checkbox" name="consentContact" required className="mt-0.5 h-5 w-5 flex-none accent-sb-amber-deep" aria-invalid={invalid('consentContact')} />
                <span>I agree that Jurassic Learning may contact me about this request. We use these details only to arrange the demo and follow up.</span>
              </label>

              {errorText ? (
                <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-bold text-red-800" data-school-demo="error">
                  {errorText}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={status === 'sending' || startedAt === ''}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-sb-forest px-6 py-3 text-base font-bold text-white disabled:opacity-60"
                data-cta="school-demo-submit"
              >
                {status === 'sending' ? 'Sending…' : 'Request the demo'}
              </button>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
