import { GscEditorial } from './GscEditorial';
import { ContactChannelLinks } from './ContactChannelLinks';
import { HeroColumns, HeroPicture } from './HeroPicture';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { trackFormStart, trackFormSubmit, trackLowFrictionClick } from '../lib/analytics';
import { getGetStartedContent } from '../i18n/content/getStarted';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getUiString } from '../i18n/ui';
import {
  decisionStageOptions,
  getStartedLabel,
  initialGetStartedValues,
  normalizeGetStartedPayload,
  organizationTypeOptions,
  pilotAccessRequestOptions,
  primaryInterestOptions,
  timelineOptions,
  type GetStartedFormValues,
  validateGetStartedPayload,
} from '../lib/getStartedSchema';

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; submissionId: string }
  | { status: 'error'; message: string };

const requiredFieldClass =
  'min-h-12 w-full rounded-xl border border-sb-field bg-white px-4 py-3 text-base text-sb-ink outline-none transition focus:border-sb-forest focus-visible:ring-2 focus-visible:ring-sb-forest';

const FAMILY_LINK = 'font-semibold text-sb-forest underline decoration-sb-amber decoration-2 underline-offset-4 hover:text-sb-amber-deep';
const FAMILY_LINK_ON_FOREST = 'font-semibold text-white underline decoration-sb-amber decoration-2 underline-offset-4 hover:text-[#ead7a8]';
const FAMILY_WAY = {
  en: { before: 'Looking for lessons or books for a child? See', lessons: 'private lessons', or: 'or', books: 'books and prices', write: 'A question about lessons, books or an order? Write to us:' },
  vi: { before: 'Phụ huynh tìm lớp học hoặc sách cho con? Xem', lessons: 'lớp học 1 kèm 1', or: 'hoặc', books: 'sách và bảng giá', write: 'Bạn muốn hỏi về lớp học, sách hoặc đơn hàng? Hãy nhắn cho chúng tôi:' },
};

export const GetStartedPortal = () => {
  const locale = getCurrentLocale();
  const pageContent = getGetStartedContent(locale);
  const family = FAMILY_WAY[locale === 'vi' ? 'vi' : 'en'];
  const [values, setValues] = useState<GetStartedFormValues>({
    ...initialGetStartedValues,
    startedAt: new Date().toISOString(),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' });
  const hasTrackedFormStart = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const isPilotAccessFlow = values.source === 'pilot-programme';

  const interestLabel = useMemo(
    () =>
      values.primaryInterest
        ? getStartedLabel(values.primaryInterest, locale)
        : locale === 'vi'
          ? 'yêu cầu của bạn'
          : 'your enquiry',
    [locale, values.primaryInterest]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('interest');
    const source = params.get('source');
    const access = params.get('access');

    // Alias map: URL params that don't map 1:1 to a primaryInterestOption.
    // audit_sprint and discovery_call both resolve to curriculum_review as the
    // closest intake category — operators see the full context in the CRM intake email.
    const INTEREST_ALIASES: Record<string, string> = {
      audit_sprint:    'curriculum_review',
      discovery_call:  'curriculum_review',
      curriculum_overview: 'curriculum_review',
    };

    const ACCESS_ALIASES: Record<string, GetStartedFormValues['accessRequest']> = {
      pilot_pack: 'pilot_overview_pack',
      full_pilot_pack: 'pilot_overview_pack',
      consultation: 'pilot_consultation',
      discovery: 'pilot_consultation',
      reporting_sample: 'reporting_sample',
      readiness_checklist: 'readiness_checklist',
      implementation_scope: 'implementation_scope_overview',
      institutional_pack: 'institutional_programme_pack',
    };

    const interest = raw ? (INTEREST_ALIASES[raw] ?? raw) : null;
    const accessRequest = access ? (ACCESS_ALIASES[access] ?? access) : '';
    const safeAccessRequest = pilotAccessRequestOptions.includes(
      accessRequest as (typeof pilotAccessRequestOptions)[number]
    )
      ? accessRequest as GetStartedFormValues['accessRequest']
      : '';

    setValues((current) => {
      const nextInterest =
        interest && primaryInterestOptions.includes(interest as (typeof primaryInterestOptions)[number])
          ? interest as GetStartedFormValues['primaryInterest']
          : current.primaryInterest;
      const nextSource = source === 'pilot-programme' ? source : current.source;

      if (
        current.primaryInterest === nextInterest &&
        current.source === nextSource &&
        current.accessRequest === (safeAccessRequest || current.accessRequest)
      ) {
        return current;
      }

      return {
        ...current,
        primaryInterest: nextInterest,
        source: nextSource,
        accessRequest: safeAccessRequest || current.accessRequest,
      };
    });
  }, []);

  // A refused send puts the reader in the first wrong box; a send that fails at the server keeps them at its message.
  useEffect(() => {
    if (submitState.status !== 'error') return;
    const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? errorRef.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }, [submitState]);

  const updateValue = <K extends keyof GetStartedFormValues>(key: K, value: GetStartedFormValues[K]) => {
    if (!hasTrackedFormStart.current) {
      hasTrackedFormStart.current = true;
      trackFormStart('/get-started');
    }
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateGetStartedPayload(values, locale);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmitState({
        status: 'error',
        message: getUiString(locale, 'getStarted.status.reviewFields'),
      });
      return;
    }

    setSubmitState({ status: 'submitting' });

    try {
      const payload = normalizeGetStartedPayload(values);
      const response = await fetch('/api/get-started', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          startedAt: values.startedAt,
          website: values.website,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || getUiString(locale, 'getStarted.status.submitFailed'));
      }

      trackFormSubmit(data.submissionId);
      setSubmitState({
        status: 'success',
        submissionId: data.submissionId,
      });
    } catch (error: any) {
      setSubmitState({
        status: 'error',
        // Only our own sentence is shown: a lost connection or a broken answer carries the browser's technical text.
        message: (error?.name === 'Error' && error.message) || getUiString(locale, 'getStarted.status.submitFailedShortly'),
      });
    }
  };

  return (
    <main className="min-h-screen bg-sb-cream pb-20">
      <section className="bg-jurassic-dark text-white">
        <div className="mx-auto max-w-7xl px-6 pt-32 pb-16">
          <HeroColumns picture={<HeroPicture slug="teacher-guided-dialogue" />}>
            <span className="atlas-eyebrow mb-3">
              {pageContent.badge}
            </span>
            <h1 className="mb-5 text-[2rem] font-semibold leading-[1.15] break-words sm:text-[2.75rem]">{glue(pageContent.title)}</h1>
            <p className="max-w-2xl text-lg leading-relaxed text-white/90">
              {pageContent.intro}
            </p>
            {/* Families and buyers do not need the school form: where to go, and the same five ways to write as in the menu. */}
            <p className="mt-5 max-w-2xl leading-relaxed text-white/90" data-family-way>
              {family.before}{' '}
              <a href={getLocalizedHref('/private-lessons', locale)} className={FAMILY_LINK_ON_FOREST}>{family.lessons}</a>{' '}
              {family.or}{' '}
              <a href={getLocalizedHref('/products', locale)} className={FAMILY_LINK_ON_FOREST}>{family.books}</a>.
            </p>
            <div className="mt-5" data-contact-ways>
              <p className="font-semibold text-white">{family.write}</p>
              <ContactChannelLinks lang={locale === 'vi' ? 'vi' : 'en'} />
            </div>
          </HeroColumns>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-10 lg:pt-12">
        {isPilotAccessFlow && (
          <div className="atlas-card mb-8 px-6 py-5">
            <p className="font-bold text-sb-amber-deep">
              {pageContent.pilotAccess.title}
            </p>
            <p className="mt-2 max-w-3xl leading-relaxed text-sb-slate">
              {pageContent.pilotAccess.intro}
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {pageContent.pilotAccess.panelItems.map((item) => (
                <li key={item} className="rounded-xl border border-sb-border bg-sb-cream px-4 py-3 text-sm font-semibold text-sb-ink">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* On a phone the form comes before the notes. From 1024 px everything but the form shares the left column. */}
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className={`contents lg:block lg:space-y-8 ${locale === 'vi' ? 'lg:sticky lg:top-24' : ''}`}>
            {locale !== 'vi' ? (
              <div className="atlas-card order-1 min-w-0 px-6 py-5">
                <p className="font-semibold text-sb-ink">
                  This form is for institutional enquiries — schools, training centres, and organisations.
                </p>
                <p className="mt-1 text-sb-slate">
                  Not a decision-maker yet? Request a Curriculum Overview first — no call required.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    trackLowFrictionClick('Request a Curriculum Overview');
                    window.location.href = '/get-started?interest=curriculum_overview&mode=overview';
                  }}
                  className="atlas-button-outline mt-4"
                >
                  Request a Curriculum Overview
                </button>
              </div>
            ) : null}

            <div className="order-3 min-w-0">
              <ul className="mb-6 space-y-3 max-sm:hidden">
                {pageContent.audienceCards.slice(0, 4).map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-relaxed text-sb-ink">
                    <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sb-amber-deep" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex items-start gap-3 sm:border-t sm:border-sb-border sm:pt-6">
                <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sb-amber-deep" />
                <div>
                  <p className="font-semibold text-sb-ink">{pageContent.professionalIntakeTitle}</p>
                  <p className="mt-1 text-base leading-relaxed text-sb-slate">
                    {pageContent.professionalIntakeBody}
                  </p>
                </div>
              </div>
            </div>
            <GscEditorial className="order-4 max-w-[65ch] border-t border-sb-border pt-8 lg:pr-4" />
          </div>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="order-2 min-w-0 rounded-3xl border border-sb-border bg-white p-6 shadow-warm sm:p-8"
          >
            {submitState.status === 'success' ? (
              <div className="flex min-h-[640px] flex-col justify-center text-center" role="status" aria-live="polite">
                <CheckCircle2 className="w-16 h-16 text-jurassic-accent mx-auto mb-6" />
                <h2 className="text-4xl font-bold text-sb-forest mb-4">{glue(pageContent.successTitle)}</h2>
                <p className="text-sb-slate leading-relaxed max-w-xl mx-auto">
                  {(isPilotAccessFlow ? pageContent.pilotAccess.successBody : pageContent.successBody)
                    .replace('{{interest}}', interestLabel.toLowerCase())}
                </p>
                <div className="mt-8 rounded-2xl bg-jurassic-soft/40 px-6 py-5 text-left max-w-xl mx-auto">
                  <p className="text-sm font-bold text-gray-400">
                    {pageContent.submissionReference}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-jurassic-dark">
                    {submitState.submissionId}
                  </p>
                </div>
                <p className="mt-8 text-sm text-sb-slate">
                  {pageContent.urgentContact}{' '}
                  <a
                    href="mailto:info@jurassiclearning.com"
                    className={FAMILY_LINK}
                  >
                    info@jurassiclearning.com
                  </a>
                  .
                </p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-8" aria-describedby="get-started-status">
                <div>
                  <h2 className="text-3xl font-bold text-sb-forest">
                    {glue(isPilotAccessFlow ? pageContent.pilotAccess.title : pageContent.formTitle)}
                  </h2>
                  <p className="text-sb-slate text-sm mt-2">
                    {isPilotAccessFlow ? pageContent.pilotAccess.intro : pageContent.formIntro}
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field
                    label={getUiString(locale, 'getStarted.labels.fullName')}
                    fieldId="fullName"
                    required
                    error={errors.fullName}
                    input={
                      <input
                        id="fullName"
                        className={requiredFieldClass}
                        value={values.fullName}
                        onChange={(e) => updateValue('fullName', e.target.value)}
                        autoComplete="name"
                        aria-invalid={errors.fullName ? 'true' : 'false'}
                        aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.workEmail')}
                    fieldId="workEmail"
                    required
                    error={errors.workEmail}
                    input={
                      <input
                        id="workEmail"
                        type="email"
                        className={requiredFieldClass}
                        value={values.workEmail}
                        onChange={(e) => updateValue('workEmail', e.target.value)}
                        autoComplete="email"
                        aria-invalid={errors.workEmail ? 'true' : 'false'}
                        aria-describedby={errors.workEmail ? 'workEmail-error' : undefined}
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.organizationName')}
                    fieldId="organizationName"
                    required
                    error={errors.organizationName}
                    input={
                      <input
                        id="organizationName"
                        className={requiredFieldClass}
                        value={values.organizationName}
                        onChange={(e) => updateValue('organizationName', e.target.value)}
                        autoComplete="organization"
                        aria-invalid={errors.organizationName ? 'true' : 'false'}
                        aria-describedby={errors.organizationName ? 'organizationName-error' : undefined}
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.roleTitle')}
                    fieldId="roleTitle"
                    input={
                      <input
                        id="roleTitle"
                        className={requiredFieldClass}
                        value={values.roleTitle}
                        onChange={(e) => updateValue('roleTitle', e.target.value)}
                        autoComplete="organization-title"
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.organizationType')}
                    fieldId="organizationType"
                    required
                    error={errors.organizationType}
                    input={
                      <select
                        id="organizationType"
                        className={requiredFieldClass}
                        value={values.organizationType}
                        onChange={(e) => updateValue('organizationType', e.target.value as GetStartedFormValues['organizationType'])}
                        aria-invalid={errors.organizationType ? 'true' : 'false'}
                        aria-describedby={errors.organizationType ? 'organizationType-error' : undefined}
                      >
                        <option value="">{getUiString(locale, 'getStarted.placeholders.selectOrganizationType')}</option>
                        {organizationTypeOptions.map((option) => (
                          <option key={option} value={option}>
                            {getStartedLabel(option, locale)}
                          </option>
                        ))}
                      </select>
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.countryRegion')}
                    fieldId="countryRegion"
                    input={
                      <input
                        id="countryRegion"
                        className={requiredFieldClass}
                        value={values.countryRegion}
                        onChange={(e) => updateValue('countryRegion', e.target.value)}
                        autoComplete="country-name"
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.ageRange')}
                    fieldId="ageRange"
                    input={
                      <input
                        id="ageRange"
                        className={requiredFieldClass}
                        value={values.ageRange}
                        onChange={(e) => updateValue('ageRange', e.target.value)}
                        placeholder={getUiString(locale, 'getStarted.placeholders.ageRange')}
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.learnerCount')}
                    fieldId="learnerCount"
                    input={
                      <input
                        id="learnerCount"
                        className={requiredFieldClass}
                        value={values.learnerCount}
                        onChange={(e) => updateValue('learnerCount', e.target.value)}
                        placeholder={getUiString(locale, 'getStarted.placeholders.learnerCount')}
                      />
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.primaryInterest')}
                    fieldId="primaryInterest"
                    required
                    error={errors.primaryInterest}
                    input={
                      <select
                        id="primaryInterest"
                        className={requiredFieldClass}
                        value={values.primaryInterest}
                        onChange={(e) => updateValue('primaryInterest', e.target.value as GetStartedFormValues['primaryInterest'])}
                        aria-invalid={errors.primaryInterest ? 'true' : 'false'}
                        aria-describedby={errors.primaryInterest ? 'primaryInterest-error' : undefined}
                      >
                        <option value="">{getUiString(locale, 'getStarted.placeholders.selectPrimaryInterest')}</option>
                        {primaryInterestOptions.map((option) => (
                          <option key={option} value={option}>
                            {getStartedLabel(option, locale)}
                          </option>
                        ))}
                      </select>
                    }
                  />
                  {isPilotAccessFlow ? (
                    <Field
                      label={pageContent.pilotAccess.accessTypeLabel}
                      fieldId="accessRequest"
                      error={errors.accessRequest}
                      input={
                        <select
                          id="accessRequest"
                          className={requiredFieldClass}
                          value={values.accessRequest}
                          onChange={(e) => updateValue('accessRequest', e.target.value as GetStartedFormValues['accessRequest'])}
                          aria-invalid={errors.accessRequest ? 'true' : 'false'}
                          aria-describedby={errors.accessRequest ? 'accessRequest-error' : undefined}
                        >
                          <option value="">{pageContent.pilotAccess.accessTypePlaceholder}</option>
                          {pilotAccessRequestOptions.map((option) => (
                            <option key={option} value={option}>
                              {getStartedLabel(option, locale)}
                            </option>
                          ))}
                        </select>
                      }
                    />
                  ) : null}
                  <Field
                    label={getUiString(locale, 'getStarted.labels.timeline')}
                    fieldId="timeline"
                    input={
                      <select
                        id="timeline"
                        className={requiredFieldClass}
                        value={values.timeline}
                        onChange={(e) => updateValue('timeline', e.target.value as GetStartedFormValues['timeline'])}
                      >
                        <option value="">{getUiString(locale, 'getStarted.placeholders.selectTimeline')}</option>
                        {timelineOptions.map((option) => (
                          <option key={option} value={option}>
                            {getStartedLabel(option, locale)}
                          </option>
                        ))}
                      </select>
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.decisionStage')}
                    fieldId="decisionStage"
                    input={
                      <select
                        id="decisionStage"
                        className={requiredFieldClass}
                        value={values.decisionStage}
                        onChange={(e) => updateValue('decisionStage', e.target.value as GetStartedFormValues['decisionStage'])}
                      >
                        <option value="">{getUiString(locale, 'getStarted.placeholders.selectDecisionStage')}</option>
                        {decisionStageOptions.map((option) => (
                          <option key={option} value={option}>
                            {getStartedLabel(option, locale)}
                          </option>
                        ))}
                      </select>
                    }
                  />
                  <Field
                    label={getUiString(locale, 'getStarted.labels.standardsContext')}
                    fieldId="standardsContext"
                    className="md:col-span-2"
                    input={
                      <input
                        id="standardsContext"
                        className={requiredFieldClass}
                        value={values.standardsContext}
                        onChange={(e) => updateValue('standardsContext', e.target.value)}
                        placeholder={getUiString(locale, 'getStarted.placeholders.standardsContext')}
                      />
                    }
                  />
                  <Field
                    label={isPilotAccessFlow ? pageContent.pilotAccess.challengeLabel : getUiString(locale, 'getStarted.labels.challenge')}
                    fieldId="challenge"
                    required
                    error={errors.challenge}
                    className="md:col-span-2"
                    input={
                      <textarea
                        id="challenge"
                        className={`${requiredFieldClass} min-h-[120px]`}
                        value={values.challenge}
                        onChange={(e) => updateValue('challenge', e.target.value)}
                        aria-invalid={errors.challenge ? 'true' : 'false'}
                        aria-describedby={errors.challenge ? 'challenge-error' : undefined}
                      />
                    }
                  />
                  <Field
                    label={isPilotAccessFlow ? pageContent.pilotAccess.successLabel : getUiString(locale, 'getStarted.labels.successDefinition')}
                    fieldId="successDefinition"
                    className="md:col-span-2"
                    input={
                      <textarea
                        id="successDefinition"
                        className={`${requiredFieldClass} min-h-[110px]`}
                        value={values.successDefinition}
                        onChange={(e) => updateValue('successDefinition', e.target.value)}
                      />
                    }
                  />
                  <Field
                    label={isPilotAccessFlow ? pageContent.pilotAccess.notesLabel : getUiString(locale, 'getStarted.labels.notes')}
                    fieldId="notes"
                    className="md:col-span-2"
                    input={
                      <textarea
                        id="notes"
                        className={`${requiredFieldClass} min-h-[100px]`}
                        value={values.notes}
                        onChange={(e) => updateValue('notes', e.target.value)}
                      />
                    }
                  />
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    value={values.website}
                    onChange={(e) => updateValue('website', e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="space-y-4 rounded-2xl bg-jurassic-soft/35 p-5">
                  <label className="flex items-start gap-3 text-base text-sb-ink" htmlFor="contactConsent">
                    <input
                      id="contactConsent"
                      type="checkbox"
                      checked={values.contactConsent}
                      onChange={(e) => updateValue('contactConsent', e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-sb-forest"
                      aria-invalid={errors.contactConsent ? 'true' : 'false'}
                      aria-describedby={errors.contactConsent ? 'contactConsent-error' : undefined}
                    />
                    <span>
                      {getUiString(locale, 'getStarted.labels.contactConsent')}
                      {errors.contactConsent ? (
                        <span id="contactConsent-error" className="mt-1 block text-red-700">
                          {errors.contactConsent}
                        </span>
                      ) : null}
                    </span>
                  </label>

                  <label className="flex items-start gap-3 text-base text-sb-ink" htmlFor="newsletterOptIn">
                    <input
                      id="newsletterOptIn"
                      type="checkbox"
                      checked={values.newsletterOptIn}
                      onChange={(e) => updateValue('newsletterOptIn', e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-sb-forest"
                    />
                    <span>{getUiString(locale, 'getStarted.labels.newsletterOptIn')}</span>
                  </label>
                </div>

	                <div id="get-started-status" className="sr-only" role="status" aria-live="polite">
	                  {submitState.status === 'submitting' && getUiString(locale, 'getStarted.status.submitting')}
	                  {submitState.status === 'error' && submitState.message}
	                </div>

                {submitState.status === 'error' ? (
                  <div ref={errorRef} tabIndex={-1} className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 outline-none focus-visible:ring-2 focus-visible:ring-red-700" role="alert">
                    {submitState.message}
                  </div>
                ) : null}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={submitState.status === 'submitting'}
                    className="atlas-button shrink-0 whitespace-nowrap"
                  >
                    {submitState.status === 'submitting' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {getUiString(locale, 'common.submitting')}
                      </>
                    ) : (
                      isPilotAccessFlow
                        ? pageContent.pilotAccess.submitLabel
                        : getUiString(locale, 'common.submitEnquiry')
                    )}
                  </button>
                  <p className="text-base text-sb-slate">
                    {getUiString(locale, 'common.emailDirect')}{' '}
                    <a href="mailto:info@jurassiclearning.com" className="font-semibold text-jurassic-accent-ink hover:underline">
                      info@jurassiclearning.com
                    </a>
                    .
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </main>
  );
};

type FieldProps = {
  label: string;
  fieldId: string;
  input: ReactNode;
  required?: boolean;
  error?: string;
  className?: string;
};

function Field({ label, fieldId, input, required, error, className }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-2 block text-base font-semibold text-sb-ink">
        {label} {required ? <span className="text-sb-amber-deep">*</span> : null}
      </label>
      {input}
      {error ? (
        <p id={`${fieldId}-error`} className="mt-2 text-[0.9375rem] text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
