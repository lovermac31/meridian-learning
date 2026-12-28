import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  Award,
  BarChart2,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  PenLine,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getCefrAlignmentPageContent } from '../i18n/content/cefrAlignment';
import { glue } from '../i18n/glue';
import type { Locale } from '../i18n/locales';
import { RouteLink } from './RouteLink';
import { HeroColumns, HeroPicture } from './HeroPicture';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type CefrAlignmentPageProps = {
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

const PROBLEM_ICONS = [Layers, BarChart2, Globe];
const PILLAR_ICONS = [BookOpen, Users, PenLine];
const INSTITUTION_ICONS = [Award, ShieldCheck, FileText];

export const CefrAlignmentPage = ({ locale, onGetStarted, onNavigate }: CefrAlignmentPageProps) => {
  const content = getCefrAlignmentPageContent(locale);

  return (
    <main className="atlas-long bg-white">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns picture={<HeroPicture slug="world-cloudpeak" />}>
            <motion.div
              initial={false}
              animate="visible"
              variants={staggerContainer}
            >
              <motion.div variants={fadeUp} className="mb-4 flex flex-wrap items-center gap-3">
                <span className="atlas-eyebrow">
                  {content.hero.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-jurassic-gold bg-jurassic-gold/10 border border-jurassic-gold/20 rounded-full px-3 py-1">
                  <Scale className="w-3 h-3" />
                  {content.hero.badge}
                </span>
              </motion.div>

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
                <RouteLink
                  to={'/get-started?interest=audit_sprint'}
                  onNavigate={onNavigate}
                  className="atlas-button group"
                >
                  {content.hero.primaryCta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </RouteLink>
                <a rel="nofollow" href="/go/zalo?utm_source=cefr-alignment&utm_content=discovery-call"
                  className="atlas-button-outline"
                >
                  {content.hero.secondaryCta}
                </a>
              </motion.div>
            </motion.div>
          </HeroColumns>
        </div>
      </section>

      <PageContents
        locale="en"
        items={[
          ['problem', content.problem.eyebrow],
          ['cefr-framework', content.cefrFramework.eyebrow],
          ['vietnam', content.vietnam.eyebrow],
          ['progression-map', content.progressionMap.eyebrow],
          ['institutions', content.institutions.eyebrow],
          ['next-step', content.cta.eyebrow],
        ]}
      />

      {/* ── The Alignment Gap ────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="problem" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.problem.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.problem.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.problem.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.problem.modes.map((mode, i) => {
              const Icon = PROBLEM_ICONS[i];
              return (
                <motion.div
                  key={mode.title}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-dark/10 bg-jurassic-ivory p-7"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-accent/8">
                    <Icon className="w-5 h-5 text-jurassic-accent" />
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-3">{mode.title}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{mode.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── What CEFR Actually Requires ──────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="cefr-framework" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.cefrFramework.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.cefrFramework.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.cefrFramework.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6 mb-10"
          >
            {content.cefrFramework.pillars.map((pillar, i) => {
              const Icon = PILLAR_ICONS[i];
              return (
                <motion.div
                  key={pillar.domain}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-teal/20 bg-jurassic-teal/5 p-7 flex flex-col"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-teal/10">
                    <Icon className="w-5 h-5 text-jurassic-teal" />
                  </div>
                  <p className="mb-1 text-sm font-bold text-jurassic-teal">
                    CEFR Domain
                  </p>
                  <h3 className="mb-3 text-lg font-bold text-white">{pillar.domain}</h3>
                  <p className="text-sm text-white/80 leading-relaxed mb-4 italic flex-1">
                    {pillar.descriptor}
                  </p>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-sm font-bold text-white/70 mb-1.5">
                      How the Thinking Cycle addresses this
                    </p>
                    <p className="text-sm text-white/70 leading-relaxed">{pillar.howAddressed}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="rounded-2xl border border-jurassic-gold/20 bg-jurassic-gold/5 px-7 py-5"
          >
            <p className="text-sm text-jurassic-gold/90 leading-relaxed font-medium">
              {content.cefrFramework.note}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── CEFR-V and MOET 2030 ─────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="vietnam" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.vietnam.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.vietnam.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.vietnam.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 gap-6 mb-8"
          >
            {content.vietnam.frameworks.map((framework) => (
              <motion.div
                key={framework.label}
                variants={fadeUp}
                className="rounded-2xl border border-jurassic-dark/10 bg-white p-7"
              >
                <div className="flex items-start gap-3 mb-4">
                  <span className="inline-flex items-center text-sm font-bold text-jurassic-dark bg-jurassic-dark/8 rounded-lg px-2.5 py-1 shrink-0">
                    {framework.label}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3 leading-snug">
                  {glue(framework.fullName)}
                </h3>
                <p className="text-sm text-jurassic-dark/80 leading-relaxed mb-5">
                  {framework.detail}
                </p>
                <div className="rounded-xl bg-jurassic-accent/6 border border-jurassic-accent/15 px-4 py-3">
                  <p className="text-sm font-bold text-jurassic-accent-ink mb-1">
                    Institutional implication
                  </p>
                  <p className="text-sm text-jurassic-dark/75 leading-relaxed">
                    {framework.implication}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="rounded-2xl border border-jurassic-dark/10 bg-jurassic-dark px-7 py-5"
          >
            <p className="text-sm text-white/75 leading-relaxed">
              {content.vietnam.worldwiseNote}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Curriculum Progression Map ───────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="progression-map" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.progressionMap.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.progressionMap.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.progressionMap.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {content.progressionMap.levels.map((level) => {
              return (
                <motion.div
                  key={level.number}
                  variants={fadeUp}
                  className="rounded-2xl border border-sb-border bg-jurassic-ivory p-5 flex flex-col"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-sm font-bold text-jurassic-accent-ink">
                      {level.tag}
                    </span>
                    <span className="text-2xl font-bold text-jurassic-dark/80 leading-none">
                      {level.number}
                    </span>
                  </div>

                  {/* Level name */}
                  <h3 className="text-xl font-bold mb-1 text-sb-forest">
                    {level.title}
                  </h3>

                  {/* CEFR range — prominent */}
                  <div className="mb-1">
                    <span className="text-sm font-bold text-jurassic-dark">
                      {level.cefrRange}
                    </span>
                  </div>

                  {/* Age band */}
                  <p className="text-xs text-jurassic-dark/80 mb-5">{level.ageBand}</p>

                  {/* Accent divider */}
                  <div className="w-8 h-0.5 mb-4 rounded-full bg-sb-amber" />

                  {/* Descriptors */}
                  <ul className="space-y-2.5 flex-1">
                    {level.descriptors.map((descriptor) => (
                      <li key={descriptor} className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full shrink-0 mt-2.5 bg-sb-amber-deep" />
                        <span className="text-sm text-jurassic-dark/80 leading-relaxed">{descriptor}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Link to series level */}
                  <RouteLink
                    to={level.path}
                    onNavigate={onNavigate}
                    className="mt-5 pt-4 border-t border-sb-border flex items-center gap-1.5 text-xs font-semibold text-sb-forest hover:text-sb-amber-deep"
                  >
                    View full level
                    <ExternalLink className="w-3 h-3" />
                  </RouteLink>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── For Institutions ─────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="institutions" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.institutions.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.institutions.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.institutions.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-3 gap-6"
          >
            {content.institutions.cards.map((card, i) => {
              const Icon = INSTITUTION_ICONS[i];
              return (
                <motion.div
                  key={card.role}
                  variants={fadeUp}
                  className="rounded-2xl border border-white/10 bg-white/5 p-7 flex flex-col"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-gold/10">
                    <Icon className="w-5 h-5 text-jurassic-gold/70" />
                  </div>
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
              );
            })}
          </motion.div>
        </div>
      </section>

      <ClosingBand
        art="world-archive"
        eyebrow={content.cta.eyebrow}
        eyebrowId="next-step"
        title={content.cta.title}
        body={content.cta.body}
        note={content.cta.note}
        action={
          <RouteLink to={'/get-started?interest=audit_sprint'} onNavigate={onNavigate} className="atlas-button">
            {content.cta.primaryCta}
          </RouteLink>
        }
        links={
          <>
            <a rel="nofollow" href="/go/zalo?utm_source=cefr-alignment&utm_content=discovery-call" className="atlas-closing-link">
              {content.cta.discoveryCta}
            </a>
            <RouteLink to={'/get-started?interest=curriculum_overview'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.overviewCta}
            </RouteLink>
          </>
        }
      />

    </main>
  );
};
