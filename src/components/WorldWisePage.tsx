import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  LayoutGrid,
  ShieldCheck,
} from 'lucide-react';
import { getWorldWisePageContent } from '../i18n/content/worldwise';
import { LinkifyWorldWise, WorldWiseLink } from './WorldWiseLink';
import type { Locale } from '../i18n/locales';
import { FounderFilmLink } from './FounderFilmLink';
import { HeroColumns, HeroPicture } from './HeroPicture';
import { RouteLink } from './RouteLink';
import { ClosingBand } from './ClosingBand';

type WorldWisePageProps = {
  locale: Locale;
  onGetStarted: () => void;
  onNavigate: (path: string) => void;
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const PILLAR_ICONS = [ShieldCheck, GraduationCap, LayoutGrid];
const PROCESS_ICONS = [FileSearch, ClipboardCheck, BookOpen];

export const WorldWisePage = ({ locale, onGetStarted, onNavigate }: WorldWisePageProps) => {
  const content = getWorldWisePageContent(locale);

  return (
    <main className="atlas-long bg-white">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns picture={<HeroPicture slug="teen-explorer" />}>
            <motion.div
              initial={false}
              animate="visible"
              variants={staggerContainer}
            >
              <motion.span
                variants={fadeUp}
                className="atlas-eyebrow mb-4"
              >
                {content.hero.eyebrow}
              </motion.span>

              <motion.h1
                variants={fadeUp}
                className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight"
              >
                {content.hero.title}
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mt-6 text-lg text-white/80 leading-relaxed max-w-3xl"
              >
                {content.hero.body}
              </motion.p>

              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="atlas-button group"
                >
                  {content.hero.primaryCta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <a rel="nofollow" href="/go/zalo?utm_source=worldwise&utm_content=discovery-call"
                  className="atlas-button-outline"
                >
                  {content.hero.secondaryCta}
                </a>
              </motion.div>
              <motion.div variants={fadeUp}><FounderFilmLink locale={locale} variant="dark" /></motion.div>
            </motion.div>
          </HeroColumns>
        </div>
      </section>

      {/* ── Core Proposition ─────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.proposition.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.proposition.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.proposition.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.proposition.pillars.map((pillar, i) => {
              const Icon = PILLAR_ICONS[i];
              return (
                <motion.div
                  key={pillar.title}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-dark/8 bg-jurassic-ivory p-7"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-jurassic-accent/10">
                    <Icon className="w-5 h-5 text-jurassic-accent" />
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-3">{pillar.title}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{pillar.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Audience Lanes ───────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.audiences.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.audiences.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.audiences.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-3 gap-6"
          >
            {content.audiences.cards.map((card) => (
              <motion.div
                key={card.role}
                variants={fadeUp}
                className="rounded-2xl border border-white/10 bg-white/5 p-7 flex flex-col"
              >
                <span className="atlas-eyebrow mb-4">
                  {card.role}
                </span>
                <h3 className="text-xl font-bold text-white leading-snug mb-4">{card.headline}</h3>
                <p className="text-sm text-white/80 leading-relaxed mb-6 flex-1">{card.body}</p>
                <ul className="space-y-2">
                  {card.signals.map((signal) => (
                    <li key={signal} className="flex items-start gap-2.5 text-xs text-white/75">
                      <CheckCircle2 className="w-3.5 h-3.5 text-jurassic-gold shrink-0 mt-0.5" />
                      {signal}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Process ──────────────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.process.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.process.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.process.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.process.steps.map((step, i) => {
              const Icon = PROCESS_ICONS[i];
              return (
                <motion.div
                  key={step.number}
                  variants={fadeUp}
                  className="relative rounded-2xl border border-jurassic-dark/8 p-7"
                >
                  <div className="flex items-start gap-4 mb-5">
                    <span className="text-3xl font-bold text-jurassic-accent-ink leading-none font-display">
                      {step.number}
                    </span>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-accent/10">
                      <Icon className="w-5 h-5 text-jurassic-accent" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-3">{step.title}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{step.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Methodology Connection ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark py-20 px-6">
        <div className="absolute inset-0 bg-overlay-gold-center-md" />
        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl"
          >
            <motion.span variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.methodology.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.methodology.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed mb-10">
              {content.methodology.body}
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
              <RouteLink
                to={'/framework'}
                onNavigate={onNavigate}
                className="atlas-button-outline"
              >
                <BookOpen className="w-4 h-4" />
                {content.methodology.frameworkCta}
              </RouteLink>
              <RouteLink
                to={'/thinking-cycle/compare'}
                onNavigate={onNavigate}
                className="atlas-button-outline"
              >
                {content.methodology.thinkingCycleCta}
                <ArrowRight className="w-4 h-4" />
              </RouteLink>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <ClosingBand
        art="teacher-resource-desk"
        eyebrow={content.cta.eyebrow}
        title={content.cta.title}
        body={content.cta.body}
        note={<LinkifyWorldWise text={content.cta.note} />}
        action={
          <button type="button" onClick={onGetStarted} className="atlas-button">
            {content.cta.primaryCta}
          </button>
        }
        links={
          <>
            <a rel="nofollow" href="/go/zalo?utm_source=worldwise&utm_content=discovery-call" className="atlas-closing-link">
              {content.cta.secondaryCta}
            </a>
            <RouteLink to={'/pilot-programme'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.pilotCta}
            </RouteLink>
            {content.cta.overviewCta && (
              <RouteLink to={'/get-started?interest=curriculum_overview&source=worldwise'} onNavigate={onNavigate} className="atlas-closing-link">
                {content.cta.overviewCta}
              </RouteLink>
            )}
            <WorldWiseLink className="atlas-closing-link">{content.cta.siteCta}</WorldWiseLink>
          </>
        }
      />

    </main>
  );
};
