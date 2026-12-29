import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  ExternalLink,
  PenLine,
  Scale,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { getMethodologyPageContent } from '../i18n/content/methodology';
import { getCurrentLocale } from '../i18n/routing';
import { WorldWiseLink } from './WorldWiseLink';
import { RouteLink } from './RouteLink';
import { HeroColumns } from './HeroPicture';
import { ThinkingCycleMap } from './ThinkingCycleMap';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type MethodologyPageProps = {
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

const PROBLEM_ICONS = [AlertTriangle, Users, BookOpen];

const STAGE_ICONS = {
  search: Search,
  scale: Scale,
  pen: PenLine,
  compass: Compass,
} as const;

const REGULATION_ICONS = [Brain, Shield, Users];
const FIDELITY_ICONS = [CheckCircle2, Users, Shield];

export const MethodologyPage = ({ onGetStarted, onNavigate }: MethodologyPageProps) => {
  const content = getMethodologyPageContent();
  const institutionalLabel = getCurrentLocale() === 'vi' ? 'Đối tác tổ chức cho trường học và đại học:' : 'Institutional partner for schools and universities:';

  return (
    <main className="atlas-long bg-white">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns wide picture={<ThinkingCycleMap locale={getCurrentLocale()} />}>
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
              <button
                type="button"
                onClick={onGetStarted}
                className="atlas-button group"
              >
                {content.hero.primaryCta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <a rel="nofollow" href="/go/zalo?utm_source=methodology&utm_content=discovery-call"
                className="atlas-button-outline"
              >
                {content.hero.secondaryCta}
              </a>
            </motion.div>
            <p className="mt-8 text-sm text-white/80">
              {institutionalLabel}{' '}
              <WorldWiseLink className="font-bold text-white underline underline-offset-4 hover:text-jurassic-accent">WorldWise Learning</WorldWiseLink>
            </p>
          </motion.div>
          </HeroColumns>
        </div>
      </section>

      <PageContents
        locale="en"
        items={[
          ['problem', content.problem.eyebrow],
          ['cycle', content.cycle.eyebrow],
          ['literature', content.literature.eyebrow],
          ['regulation', content.regulation.eyebrow],
          ['fidelity', content.fidelity.eyebrow],
          ['next-step', content.cta.eyebrow],
        ]}
      />

      {/* ── Problem with Generic ELT ─────────────────────────────── */}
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

      {/* ── The Thinking Cycle ───────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="cycle" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.cycle.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.cycle.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.cycle.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 gap-6"
          >
            {content.cycle.stages.map((stage) => {
              const Icon = STAGE_ICONS[stage.icon as keyof typeof STAGE_ICONS] ?? Search;
              return (
                <motion.div
                  key={stage.id}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-gold/20 bg-white/5 p-7 flex flex-col"
                >
                  <div className="flex items-start justify-between mb-5">
                    <div className="h-10 w-10 rounded-xl bg-jurassic-gold/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-jurassic-gold" />
                    </div>
                    <span className="text-sm font-bold text-white/70">
                      {stage.label}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold mb-2 text-jurassic-gold">
                    {stage.title}
                  </h3>

                  <p className="text-sm font-semibold text-white/80 italic mb-4 leading-relaxed">
                    {stage.line}
                  </p>

                  <p className="text-sm text-white/70 leading-relaxed flex-1">
                    {stage.body}
                  </p>

                  <RouteLink
                    to={stage.path}
                    onNavigate={onNavigate}
                    className="mt-6 inline-flex min-h-11 items-center gap-1.5 py-2 text-xs font-semibold text-white/75 hover:text-white transition-colors group"
                  >
                    See the {stage.title} stage in full
                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </RouteLink>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Authentic Literature ─────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="literature" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.literature.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.literature.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.literature.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.literature.principles.map((principle, i) => (
              <motion.div
                key={principle.title}
                variants={fadeUp}
                className="rounded-2xl border border-jurassic-dark/10 bg-jurassic-ivory p-7"
              >
                <div className="mb-4 w-8 h-px bg-jurassic-accent" />
                <h3 className="text-lg font-bold text-sb-forest mb-3">{principle.title}</h3>
                <p className="text-sm text-jurassic-dark/80 leading-relaxed">{principle.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Regulation Before Reasoning ──────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="regulation" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.regulation.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.regulation.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.regulation.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.regulation.items.map((item, i) => {
              const Icon = REGULATION_ICONS[i];
              return (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  className="rounded-2xl border border-jurassic-dark/10 bg-white p-7"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-jurassic-dark/6">
                    <Icon className="w-5 h-5 text-jurassic-dark/80" />
                  </div>
                  <h3 className="text-lg font-bold text-sb-forest mb-3">{item.title}</h3>
                  <p className="text-sm text-jurassic-dark/80 leading-relaxed">{item.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Methodology Fidelity ─────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark py-20 px-6">
        <div className="absolute inset-0 bg-overlay-gold-accent-sm" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="fidelity" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.fidelity.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.fidelity.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.fidelity.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.fidelity.requirements.map((req, i) => {
              const Icon = FIDELITY_ICONS[i];
              return (
                <motion.div
                  key={req.number}
                  variants={fadeUp}
                  className="rounded-2xl border border-white/10 bg-white/5 p-7 flex flex-col"
                >
                  <div className="flex items-start justify-between mb-6">
                    <span className="text-3xl font-bold text-jurassic-gold/70 leading-none">
                      {req.number}
                    </span>
                    <div className="h-9 w-9 rounded-xl bg-jurassic-gold/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-jurassic-gold/60" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3">{req.title}</h3>
                  <p className="text-sm text-white/80 leading-relaxed flex-1">{req.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <ClosingBand
        art="teacher-resource-desk"
        eyebrow={content.cta.eyebrow}
        eyebrowId="next-step"
        title={content.cta.title}
        body={content.cta.body}
        note={content.cta.note}
        action={
          <button type="button" onClick={onGetStarted} className="atlas-button">
            {content.cta.primaryCta}
          </button>
        }
        links={
          <>
            <a rel="nofollow" href="/go/zalo?utm_source=methodology&utm_content=discovery-call" className="atlas-closing-link">
              {content.cta.discoveryCta}
            </a>
            <RouteLink to={'/series/compare'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.seriesCta}
            </RouteLink>
          </>
        }
      />
    </main>
  );
};
