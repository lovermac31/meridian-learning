import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { type Locale } from '../i18n/locales';
import { VI_SCHOOLS } from './LanguageSwitcher';

type AvailableSoonPageProps = {
  onBack: () => void;
  onGetStarted: () => void;
  onContactUs: () => void;
  locale?: Locale;
  /** The same page in English, when this address only lacks its Vietnamese copy. */
  englishHref?: string;
};

const COPY = {
  en: { badge: 'Available soon', title: 'Available soon', text: 'This section is being prepared and will be available shortly.', back: 'Go back', start: 'Get started', contact: 'Contact us' },
  vi: { badge: 'Sắp có', title: 'Trang này chưa có bản tiếng Việt', text: 'Bạn có thể đọc trang này bằng tiếng Anh, hoặc xem các gói dành cho trường học bằng tiếng Việt.', back: 'Quay lại', start: 'Xem gói cho trường học', contact: 'Liên hệ' },
};

export function AvailableSoonPage({
  onBack,
  onGetStarted,
  onContactUs,
  locale = 'en',
  englishHref,
}: AvailableSoonPageProps) {
  const c = COPY[locale];
  return (
    <main lang={locale} className="min-h-screen bg-jurassic-soft/35 pt-32 pb-20">
      <section className="mx-auto max-w-4xl px-6">
        <div className="overflow-hidden rounded-[2rem] border border-jurassic-accent/15 bg-white shadow-premium">
          <div className="bg-jurassic-dark px-8 py-10 text-white">
            <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-bold text-jurassic-accent">
              {c.badge}
            </div>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight">
              {c.title}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-white/72">
              {c.text}
            </p>
          </div>

          <div className="flex flex-col gap-4 px-6 py-8 sm:px-8 md:flex-row md:flex-wrap md:items-center md:gap-3">
            <button
              type="button"
              onClick={onBack}
              className="atlas-button-outline"
            >
              <ArrowLeft className="h-4 w-4" />
              {c.back}
            </button>
            {englishHref ? <a href={englishHref} hrefLang="en" className="atlas-button-outline">Đọc bằng tiếng Anh</a> : null}
            {locale === 'vi' ? (
              <a href={VI_SCHOOLS} className="atlas-button">{c.start}<ArrowRight className="h-4 w-4" /></a>
            ) : (
              <button
                type="button"
                onClick={onGetStarted}
                className="atlas-button"
              >
                {c.start}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onContactUs}
              className="atlas-button-outline"
            >
              <Mail className="h-4 w-4" />
              {c.contact}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
