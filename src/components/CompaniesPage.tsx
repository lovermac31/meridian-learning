import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  FileText,
  GraduationCap,
  PhoneCall,
  Store,
  TrendingUp,
} from 'lucide-react';
import { companyProof, getCompaniesPageContent } from '../i18n/content/companies';
import type { Locale } from '../i18n/locales';
import { FounderFilmLink } from './FounderFilmLink';
import { HeroColumns, HeroPortrait } from './HeroPicture';
import { RouteLink } from './RouteLink';
import { SchoolProof } from './SchoolProof';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type CompaniesPageProps = {
  locale: Locale;
  onGetStarted: () => void;
  onNavigate: (path: string) => void;
};

const PROBLEM_ICONS = [PhoneCall, FileText, TrendingUp];
const AUDIENCE_ICONS = [Building2, Cpu, GraduationCap, Store];

export const CompaniesPage = ({ locale, onNavigate }: CompaniesPageProps) => {
  const content = getCompaniesPageContent(locale);

  return (
    <main className="atlas-long bg-white">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns picture={<HeroPortrait alt={content.hero.portraitAlt} name={content.hero.portraitName} role={content.hero.portraitRole} />}>
            <div className="max-w-3xl">
              <span className="atlas-eyebrow mb-4">
                {content.hero.eyebrow}
              </span>
              <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                {content.hero.title}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-white/80">{content.hero.body}</p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a rel="nofollow" href="/go/zalo?utm_source=companies&utm_content=book-call"
                  className="atlas-button"
                >
                  {content.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <RouteLink
                  to={'/pilot-programme'}
                  onNavigate={onNavigate}
                  className="atlas-button-outline"
                >
                  {content.hero.secondaryCta}
                </RouteLink>
                <span className="text-sm font-semibold text-white/80">
                  {content.hero.badge}
                </span>
              </div>
              <FounderFilmLink locale={locale} variant="dark" />
            </div>
          </HeroColumns>
        </div>
      </section>

      <PageContents
        locale="en"
        items={[
          ['real-pages', 'Real pages'],
          ['problem', content.problem.eyebrow],
          ['audiences', content.audiences.eyebrow],
          ['approach', content.approach.eyebrow],
          ['proof', content.proof.eyebrow],
          ['next-step', content.cta.eyebrow],
        ]}
      />

      <SchoolProof locale="en" source="companies" proof={companyProof} portrait={false} />

      {/* ── Problem ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <p id="problem" className="atlas-eyebrow">
          {content.problem.eyebrow}
        </p>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold text-sb-forest">{content.problem.title}</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-jurassic-dark/80">{content.problem.body}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {content.problem.modes.map((mode, i) => {
            const Icon = PROBLEM_ICONS[i] ?? PhoneCall;
            return (
              <div key={mode.title} className="rounded-2xl border border-jurassic-dark/10 bg-jurassic-ivory p-6">
                <Icon className="h-6 w-6 text-jurassic-accent-ink" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-sb-forest">{mode.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-jurassic-dark/80">{mode.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Audiences ────────────────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20">
        <div className="mx-auto max-w-7xl px-6">
          <p id="audiences" className="atlas-eyebrow">
            {content.audiences.eyebrow}
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold text-sb-forest">{content.audiences.title}</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-jurassic-dark/80">{content.audiences.body}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {content.audiences.cards.map((card, i) => {
              const Icon = AUDIENCE_ICONS[i] ?? Building2;
              return (
                <div key={card.role} className="flex flex-col rounded-2xl border border-jurassic-dark/10 bg-white p-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-accent/15">
                      <Icon className="h-5 w-5 text-jurassic-accent-ink" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-jurassic-dark/80">{card.role}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-sb-forest">{card.headline}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-jurassic-dark/80">{card.body}</p>
                  <ul className="mt-5 space-y-2">
                    {card.signals.map((signal) => (
                      <li key={signal} className="flex items-start gap-2 text-sm text-jurassic-dark/80">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-jurassic-accent-ink" aria-hidden="true" />
                        {signal}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Approach ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <p id="approach" className="atlas-eyebrow">
          {content.approach.eyebrow}
        </p>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold text-sb-forest">{content.approach.title}</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-jurassic-dark/80">{content.approach.body}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {content.approach.steps.map((step) => (
            <div key={step.number} className="rounded-2xl border border-jurassic-dark/10 bg-jurassic-ivory p-6">
              <span className="text-sm font-bold text-jurassic-accent-ink">{step.number}</span>
              <h3 className="mt-2 text-lg font-bold text-sb-forest">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-jurassic-dark/80">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Proof ────────────────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20">
        <div className="mx-auto max-w-7xl px-6">
          <p id="proof" className="atlas-eyebrow">{content.proof.eyebrow}</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-extrabold text-white">{content.proof.title}</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/70">{content.proof.body}</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.proof.items.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <h3 className="text-lg font-bold text-jurassic-gold">{item.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClosingBand
        art="teacher-resource-desk"
        eyebrow={content.cta.eyebrow}
        eyebrowId="next-step"
        title={content.cta.title}
        body={content.cta.body}
        note={content.cta.note}
        action={
          <a rel="nofollow" href="/go/zalo?utm_source=companies&utm_content=book-call" className="atlas-button">
            {content.cta.primaryCta}
          </a>
        }
        links={
          <RouteLink to={'/pilot-programme'} onNavigate={onNavigate} className="atlas-closing-link">
            {content.cta.secondaryCta}
          </RouteLink>
        }
      />
    </main>
  );
};
