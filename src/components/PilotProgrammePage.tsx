import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Layers3,
  LineChart,
  Network,
  Presentation,
  Route,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getPilotProgrammePageContent } from '../i18n/content/pilotProgramme';
import type { Locale } from '../i18n/locales';
import { FounderFilmLink } from './FounderFilmLink';
import { HeroColumns, HeroPicture } from './HeroPicture';
import { RouteLink } from './RouteLink';
import { ProductCardLink } from './ProductCardLink';
import { SchoolProof } from './SchoolProof';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type PilotProgrammePageProps = {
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

const audienceIcons = [GraduationCap, Users, BriefcaseBusiness];
const measureIcons = [BookOpenCheck, ClipboardCheck, BarChart3, ShieldCheck, FileText];
const pathwayIcons = [Compass, ClipboardCheck, Presentation, Building2];
const timelineIcons = [Compass, Layers3, LineChart, TrendingUp];
const governanceIcons = [ShieldCheck, GraduationCap, Route, Users];
const reportingIcons = [Presentation, BarChart3, ClipboardCheck, Target];
const investorIcons = [TrendingUp, ShieldCheck, FileText, Network];

const pathwayVisual = [
  'Audit Sprint',
  'Pilot Programme',
  'Executive Review',
  'Licensing / Scale',
] as const;

const timelineVisual = [
  'Discovery and Alignment',
  'MVP Design',
  'Execution and Data Collection',
  'Conversion and Scale Preparation',
] as const;

const kpiMatrix = [
  {
    label: 'Teacher outcomes',
    metric: 'Fidelity and readiness',
    detail: 'Delivery confidence, routine consistency, planning load, and support needs.',
  },
  {
    label: 'Student outcomes',
    metric: 'Reasoning evidence',
    detail: 'Comprehension quality, evidence use, discussion, justification, and written response.',
  },
  {
    label: 'Parent outcomes',
    metric: 'Confidence signals',
    detail: 'Clarity of learning value, visible progress artefacts, and communication readiness.',
  },
  {
    label: 'Institutional/system outcomes',
    metric: 'Rollout feasibility',
    detail: 'Timetable fit, staffing demand, admin load, licensing readiness, and scale logic.',
  },
] as const;

const commercialRows = ['Fit', 'Model'] as const;

export const PilotProgrammePage = ({ locale, onGetStarted, onNavigate }: PilotProgrammePageProps) => {
  const content = getPilotProgrammePageContent(locale);

  return (
    <main className="atlas-long bg-white">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns picture={<HeroPicture slug="small-reading-circle" />}>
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
                  <ClipboardCheck className="w-3 h-3 text-jurassic-gold" />
                  {content.hero.badge}
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight"
              >
                {content.hero.title}
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mt-6 text-lg text-white/80 leading-relaxed max-w-3xl"
              >
                {content.hero.body}
              </motion.p>

              <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-4">
                <RouteLink
                  to={'/get-started?interest=curriculum_review&source=pilot-programme&access=pilot_pack'}
                  onNavigate={onNavigate}
                  className="atlas-button group"
                >
                  {content.hero.primaryCta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </RouteLink>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="atlas-button-outline"
                >
                  {content.hero.consultationCta}
                </button>
                <a rel="nofollow" href="/go/zalo?utm_source=pilot-programme&utm_content=discovery-call"
                  className="inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4 decoration-white/50 transition-colors hover:decoration-white"
                >
                  {content.hero.secondaryCta}
                </a>
              </motion.div>
              <motion.div variants={fadeUp}><FounderFilmLink locale={locale} variant="dark" /></motion.div>
            </motion.div>
          </HeroColumns>

          <div className="mt-14 border-t border-white/15 pt-8">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-bold text-jurassic-gold">Adoption pathway</span>
              <span className="text-sm text-white/80">Evidence before scale commitment</span>
            </p>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Institutional adoption pathway">
              {pathwayVisual.map((step, index) => {
                const Icon = pathwayIcons[index];
                const isCurrentStep = step === 'Pilot Programme';

                return (
                  <li
                    key={step}
                    className={`flex items-center gap-4 rounded-xl border p-4 ${isCurrentStep ? 'border-jurassic-gold/60 bg-jurassic-gold/12' : 'border-white/12 bg-white/[0.04]'}`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-jurassic-gold ${isCurrentStep ? 'border-jurassic-gold/50 bg-jurassic-gold/15' : 'border-white/15'}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 text-sm font-bold">
                      <span className="block text-white/80">Step {index + 1}</span>
                      <span className="block text-white">{step}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      <PageContents
        locale={locale === 'vi' ? 'vi' : 'en'}
        items={[
          ['real-pages', locale === 'vi' ? 'Trang tài liệu thật' : 'Real pages'],
          ['overview', content.overview.eyebrow],
          ['audiences', content.audiences.eyebrow],
          ['structure', content.structure.eyebrow],
          ['governance', content.governance.eyebrow],
          ['measures', content.measures.eyebrow],
          ['support', content.support.eyebrow],
          ['commercial', content.commercial.eyebrow],
          ['deliverables', content.deliverables.eyebrow],
          ['proof', content.proof.eyebrow],
          ['reporting', content.reporting.eyebrow],
          ['investor', content.investor.eyebrow],
          ['next-step', content.cta.eyebrow],
        ]}
      />

      <SchoolProof locale={locale === 'vi' ? 'vi' : 'en'} source="pilot-programme" />

      {/* ── Overview ─────────────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 items-start"
          >
            <div>
              <motion.span id="overview" variants={fadeUp} className="atlas-eyebrow mb-3">
                {content.overview.eyebrow}
              </motion.span>
              <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
                {content.overview.title}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
                {content.overview.body}
              </motion.p>
            </div>

            <motion.div variants={staggerContainer} className="grid sm:grid-cols-2 gap-4">
              {content.overview.points.map((point) => (
                <motion.div
                  key={point}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-dark/8 bg-jurassic-ivory p-6"
                >
                  <CheckCircle2 className="w-5 h-5 text-jurassic-accent mb-4" />
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{point}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Audiences ────────────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="audiences" variants={fadeUp} className="atlas-eyebrow mb-3">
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
            {content.audiences.cards.map((card, i) => {
              const Icon = audienceIcons[i];
              return (
                <motion.div
                  key={card.role}
                  variants={fadeUp}
                  className="rounded-2xl border border-white/10 bg-white/5 p-7"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-jurassic-gold/10">
                    <Icon className="w-5 h-5 text-jurassic-gold" />
                  </div>
                  <span className="atlas-eyebrow mb-4">
                    {card.role}
                  </span>
                  <h3 className="text-xl font-bold text-white leading-snug mb-4">{card.headline}</h3>
                  <p className="text-sm text-white/80 leading-relaxed">{card.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Structure ────────────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="structure" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.structure.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.structure.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.structure.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="mb-10 grid gap-3 md:grid-cols-4"
            aria-label="Four-phase pilot timeline"
          >
            {timelineVisual.map((label, index) => {
              const Icon = timelineIcons[index];

              return (
                <motion.div
                  key={label}
                  variants={fadeUp}
                  className="relative rounded-lg border border-jurassic-dark/10 bg-jurassic-ivory p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-jurassic-blue text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-2xl font-bold text-jurassic-dark/80">0{index + 1}</span>
                  </div>
                  <p className="text-sm font-bold leading-snug text-jurassic-dark">{label}</p>
                  {index < timelineVisual.length - 1 && (
                    <ArrowRight className="absolute right-[-1.1rem] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white p-0.5 text-jurassic-accent shadow-sm md:block" />
                  )}
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 xl:grid-cols-4 gap-6"
          >
            {content.structure.steps.map((step) => (
              <motion.div
                key={step.number}
                variants={fadeUp}
                className="rounded-2xl border border-jurassic-dark/8 p-7"
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <span className="text-3xl font-bold text-jurassic-accent-ink leading-none font-display">
                    {step.number}
                  </span>
                  <span className="rounded-full bg-jurassic-accent/10 px-3 py-1 text-sm font-bold text-jurassic-accent-ink">
                    {step.duration}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{step.title}</h3>
                <div className="space-y-5">
                  <div>
                    <h4 className="mb-1 text-sm font-bold text-jurassic-accent-ink">
                      Purpose
                    </h4>
                    <p className="text-sm text-jurassic-dark/80 leading-relaxed">{step.purpose}</p>
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-bold text-jurassic-dark/80">
                      Activities
                    </h4>
                    <ul className="space-y-2">
                      {step.activities.map((activity) => (
                        <li key={activity} className="flex items-start gap-2 text-sm text-jurassic-dark/80 leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-1 text-jurassic-accent" />
                          {activity}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-bold text-jurassic-dark/80">
                      Outputs
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {step.outputs.map((output) => (
                        <span
                          key={output}
                          className="rounded-full bg-jurassic-dark/5 px-3 py-1 text-xs font-semibold text-jurassic-dark/80"
                        >
                          {output}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-jurassic-accent/20 bg-jurassic-accent/5 p-4">
                    <h4 className="mb-1 text-sm font-bold text-jurassic-accent-ink">
                      Decision Gate
                    </h4>
                    <p className="text-sm text-jurassic-dark/80 leading-relaxed">{step.decisionGate}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Governance ──────────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 items-start"
          >
            <div>
              <motion.span id="governance" variants={fadeUp} className="atlas-eyebrow mb-3">
                {content.governance.eyebrow}
              </motion.span>
              <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
                {content.governance.title}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
                {content.governance.body}
              </motion.p>
            </div>

            <motion.div variants={staggerContainer} className="space-y-5">
              <motion.div
                variants={fadeUp}
                className="rounded-lg border border-white/10 bg-white/[0.045] p-5"
                aria-label="Pilot governance operating model"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-jurassic-gold">Operating model</p>
                    <p className="mt-1 text-sm text-white/80">Named owners, weekly evidence review, sponsor escalation.</p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-jurassic-teal" />
                </div>
                <div className="hidden grid-cols-2 sm:grid gap-3">
                  {content.governance.roles.map((role, index) => {
                    const Icon = governanceIcons[index];

                    return (
                      <div key={role.title} className="rounded-lg border border-white/10 bg-white/[0.035] p-4">
                        <Icon className="mb-3 h-4 w-4 text-jurassic-gold" />
                        <p className="text-xs font-bold text-white">{role.title}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {content.governance.operations.map((operation) => (
                    <div key={operation.label} className="rounded-lg border border-jurassic-teal/20 bg-jurassic-teal/10 p-4">
                      <p className="text-sm font-bold text-jurassic-teal">{operation.label}</p>
                      <p className="mt-2 text-xs leading-relaxed text-white/80">{operation.detail}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              <div className="grid sm:grid-cols-2 gap-4">
                {content.governance.roles.map((role) => (
                  <motion.div
                    key={role.title}
                    variants={fadeUp}
                    className="rounded-2xl border border-white/10 bg-white/5 p-6"
                  >
                    <h3 className="text-lg font-bold text-white mb-2">{role.title}</h3>
                    <p className="text-sm text-white/80 leading-relaxed">{role.body}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Measures ─────────────────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="measures" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.measures.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.measures.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.measures.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="mb-10 overflow-hidden rounded-lg border border-jurassic-dark/10 bg-jurassic-dark text-white shadow-premium"
            aria-label="Pilot KPI dashboard matrix"
          >
            <div className="grid gap-px bg-white/10 md:grid-cols-4">
              {kpiMatrix.map((item, index) => (
                <motion.div key={item.label} variants={fadeUp} className="bg-jurassic-dark p-6">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <span className="rounded-full border border-jurassic-gold/25 bg-jurassic-gold/10 px-3 py-1 text-sm font-bold text-jurassic-gold">
                      0{index + 1}
                    </span>
                    <BarChart3 className="h-4 w-4 text-jurassic-teal" />
                  </div>
                  <h3 className="text-sm font-bold text-white/90">{item.label}</h3>
                  <p className="mt-3 text-lg font-bold leading-snug text-jurassic-gold">{item.metric}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/62">{item.detail}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 xl:grid-cols-5 gap-5"
          >
            {content.measures.items.map((item, i) => {
              const Icon = measureIcons[i];
              return (
                <motion.div
                  key={item.label}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-dark/8 bg-white p-6"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-accent/10">
                    <Icon className="w-5 h-5 text-jurassic-accent" />
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-3">{item.label}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{item.detail}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Support and Commercial Model ─────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="rounded-2xl border border-jurassic-dark/8 p-8"
          >
            <motion.span id="support" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.support.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold tracking-tight text-sb-forest leading-tight mb-4">
              {content.support.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-base text-jurassic-dark/80 leading-relaxed mb-7">
              {content.support.body}
            </motion.p>
            <motion.ul variants={staggerContainer} className="space-y-3">
              {content.support.items.map((item) => (
                <motion.li key={item} variants={fadeUp} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-jurassic-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-jurassic-dark/75 leading-relaxed">{item}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="rounded-2xl bg-jurassic-dark p-8 text-white"
          >
            <motion.span id="commercial" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.commercial.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold tracking-tight leading-tight mb-4">
              {content.commercial.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-base text-white/80 leading-relaxed mb-4">
              {content.commercial.body}
            </motion.p>
            <motion.p variants={fadeUp} className="text-base text-white/80 leading-relaxed mb-7">
              Use the pathway you choose to decide whether the institution should continue advisory work, launch an MVP, or prepare for scaled licensing.
            </motion.p>
            <motion.div variants={staggerContainer} className="grid lg:grid-cols-3 gap-5" aria-label="Commercial pathway comparison">
              {content.commercial.pathways.map((pathway, index) => (
                <motion.div
                  key={pathway.title}
                  variants={fadeUp}
                  className="rounded-lg border border-white/10 bg-white/5 p-6 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <h3 className="text-lg font-bold text-white">{pathway.title}</h3>
                    <span className="flex-none whitespace-nowrap rounded-full bg-jurassic-gold/10 px-3 py-1 text-xs font-bold text-jurassic-gold">
                      Path {index + 1}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {commercialRows.map((row) => (
                      <div key={row} className="rounded-lg border border-white/8 bg-white/[0.035] p-4">
                        <h4 className="mb-2 text-sm font-bold text-jurassic-gold">
                          {row}
                        </h4>
                        <p className="text-sm text-white/80 leading-relaxed">
                          {row === 'Fit' ? pathway.fit : pathway.model}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Deliverables ────────────────────────────────────────── */}
      <section className="bg-white py-20 px-6 border-t border-jurassic-dark/8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-12 items-start"
          >
            <div>
              <motion.span id="deliverables" variants={fadeUp} className="atlas-eyebrow mb-3">
                {content.deliverables.eyebrow}
              </motion.span>
              <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
                {content.deliverables.title}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
                {content.deliverables.body}
              </motion.p>
            </div>

            <motion.div variants={staggerContainer} className="grid sm:grid-cols-2 gap-4">
              {content.deliverables.items.map((item) => (
                <motion.div
                  key={item}
                  variants={fadeUp}
                  className="flex items-start gap-3 rounded-2xl border border-jurassic-dark/8 bg-jurassic-ivory p-5"
                >
                  <FileText className="w-4 h-4 text-jurassic-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-jurassic-dark/75 leading-relaxed">{item}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Proof Assets ────────────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="proof" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.proof.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.proof.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.proof.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.proof.assets.map((asset) => (
              <motion.div
                key={asset.title}
                variants={fadeUp}
                className="rounded-2xl border border-jurassic-dark/8 bg-white p-7"
              >
                <FileText className="w-5 h-5 text-jurassic-accent mb-5" />
                <h3 className="text-lg font-bold text-sb-forest mb-3">{asset.title}</h3>
                <p className="text-sm text-jurassic-dark/80 leading-relaxed">{asset.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Future Reporting Structure ───────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 items-start"
          >
            <div>
              <motion.span id="reporting" variants={fadeUp} className="atlas-eyebrow mb-3">
                {content.reporting.eyebrow}
              </motion.span>
              <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
                {content.reporting.title}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
                {content.reporting.body}
              </motion.p>
            </div>

            <motion.div variants={staggerContainer} className="space-y-4" aria-label="Reporting architecture visual">
              {content.reporting.sections.map((section, index) => {
                const Icon = reportingIcons[index];

                return (
                <motion.div
                  key={section.title}
                  variants={fadeUp}
                  className="relative rounded-lg border border-jurassic-dark/8 bg-white p-6 shadow-sm"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-jurassic-blue text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold text-jurassic-accent-ink">
                      Report layer 0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-2">{section.title}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{section.body}</p>
                  {index < content.reporting.sections.length - 1 && (
                    <div className="absolute -bottom-3 left-10 hidden h-6 w-px bg-jurassic-dark/15 lg:block" />
                  )}
                </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Investor Logic ───────────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="investor" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.investor.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.investor.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.investor.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 xl:grid-cols-4 gap-5"
            aria-label="Investor-facing scale logic"
          >
            {content.investor.points.map((point, index) => {
              const Icon = investorIcons[index];

              return (
              <motion.div
                key={point.title}
                variants={fadeUp}
                className="rounded-lg border border-jurassic-dark/8 bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <Icon className="w-5 h-5 text-jurassic-accent" />
                  <span className="h-px flex-1 bg-jurassic-dark/10" />
                  <span className="text-sm font-bold text-jurassic-dark/80">
                    Scale 0{index + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{point.title}</h3>
                <p className="text-sm text-jurassic-dark/80 leading-relaxed">{point.body}</p>
              </motion.div>
              );
            })}
          </motion.div>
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
          <RouteLink
            to={'/get-started?interest=curriculum_review&source=pilot-programme&access=pilot_pack'}
            onNavigate={onNavigate}
            className="atlas-button"
          >
            {content.cta.primaryCta}
          </RouteLink>
        }
        links={
          <>
            <button type="button" onClick={onGetStarted} className="atlas-closing-link">
              {content.cta.consultationCta}
            </button>
            <a rel="nofollow" href="/go/zalo?utm_source=pilot-programme&utm_content=discovery-call" className="atlas-closing-link">
              {content.cta.secondaryCta}
            </a>
            <ProductCardLink id="pilot-class-kit" source="pilot-programme" locale={locale} tone="closing" />
          </>
        }
      />

    </main>
  );
};
