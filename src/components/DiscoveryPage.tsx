import { GscEditorial } from './GscEditorial';
import { useState } from 'react';
import { motion, type Variants } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  School,
  Users,
} from 'lucide-react';
import { getDiscoveryPageContent } from '../i18n/content/discovery';
import { RouteLink } from './RouteLink';
import { HeroColumns, HeroPicture } from './HeroPicture';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type DiscoveryPageProps = {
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

const PATH_ICONS = {
  building: Building2,
  school: School,
  training: Users,
} as const;

export const DiscoveryPage = ({ onNavigate }: DiscoveryPageProps) => {
  const content = getDiscoveryPageContent();
  const [activePath, setActivePath] = useState<number | null>(null);

  return (
    <main className="atlas-long bg-white">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
          <HeroColumns picture={<HeroPicture slug="rex-expedition" />}>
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
                  <Clock className="w-3 h-3" />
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
                <a rel="nofollow" href="/go/zalo?utm_source=discovery&utm_content=book-call"
                  className="atlas-button group"
                >
                  {content.hero.primaryCta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </a>
                <RouteLink
                  to={'/audit-sprint'}
                  onNavigate={onNavigate}
                  className="atlas-button-outline"
                >
                  {content.hero.secondaryCta}
                </RouteLink>
              </motion.div>
            </motion.div>
          </HeroColumns>
        </div>
      </section>

      <PageContents
        locale="en"
        items={[
          ['qualify', content.qualify.eyebrow],
          ['expect', content.expect.eyebrow],
          ['outcomes', content.outcomes.eyebrow],
          ['next-step', content.cta.eyebrow],
        ]}
      />

      {/* ── Qualify Paths ────────────────────────────────────────── */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="qualify" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.qualify.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-sb-forest leading-tight mb-5">
              {content.qualify.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-jurassic-dark/80 leading-relaxed">
              {content.qualify.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid lg:grid-cols-3 gap-5"
          >
            {content.qualify.paths.map((path, i) => {
              const Icon = PATH_ICONS[path.icon as keyof typeof PATH_ICONS] ?? GraduationCap;
              const isActive = activePath === i;

              return (
                <motion.button
                  key={path.role}
                  type="button"
                  variants={fadeUp}
                  onClick={() => setActivePath(isActive ? null : i)}
                  className={[
                    'rounded-2xl border text-left p-7 flex flex-col transition-all duration-300 cursor-pointer group',
                    isActive
                      ? 'border-jurassic-accent bg-jurassic-dark text-white shadow-premium'
                      : 'border-jurassic-dark/10 bg-jurassic-ivory hover:border-jurassic-accent/40 hover:bg-white',
                  ].join(' ')}
                >
                  {/* Role label + icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span className={[
                      'text-sm font-bold',
                      isActive ? 'text-jurassic-gold' : 'text-jurassic-accent-ink',
                    ].join(' ')}>
                      {path.role}
                    </span>
                    <div className={[
                      'h-9 w-9 rounded-xl flex items-center justify-center transition-colors',
                      isActive ? 'bg-white/10' : 'bg-jurassic-accent/10',
                    ].join(' ')}>
                      <Icon className={[
                        'w-4 h-4',
                        isActive ? 'text-jurassic-gold' : 'text-jurassic-accent-ink',
                      ].join(' ')} />
                    </div>
                  </div>

                  <h3 className={[
                    'text-lg font-bold leading-snug mb-4',
                    isActive ? 'text-white' : 'text-sb-forest',
                  ].join(' ')}>
                    {path.headline}
                  </h3>

                  <p className={[
                    'text-sm leading-relaxed mb-6 flex-1',
                    isActive ? 'text-white/70' : 'text-jurassic-dark/80',
                  ].join(' ')}>
                    {path.body}
                  </p>

                  {/* Agenda items — always visible */}
                  <div className="space-y-2">
                    <p className={[
                      'text-sm font-bold mb-2',
                      isActive ? 'text-white/70' : 'text-jurassic-dark/80',
                    ].join(' ')}>
                      Call agenda
                    </p>
                    {path.agenda.map((item) => (
                      <div key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className={[
                          'w-3.5 h-3.5 shrink-0 mt-0.5',
                          isActive ? 'text-jurassic-gold' : 'text-jurassic-accent-ink',
                        ].join(' ')} />
                        <span className={[
                          'text-xs leading-relaxed',
                          isActive ? 'text-white/75' : 'text-jurassic-dark/80',
                        ].join(' ')}>
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Select CTA */}
                  <div className={[
                    'mt-6 pt-5 border-t flex items-center justify-between',
                    isActive ? 'border-white/10' : 'border-jurassic-dark/8',
                  ].join(' ')}>
                    <span className={[
                      'text-xs font-semibold',
                      isActive ? 'text-jurassic-gold' : 'text-jurassic-accent-ink',
                    ].join(' ')}>
                      {isActive ? 'Selected' : 'This is my context'}
                    </span>
                    <ArrowRight className={[
                      'w-4 h-4 transition-transform group-hover:translate-x-0.5',
                      isActive ? 'text-jurassic-gold' : 'text-jurassic-accent-ink',
                    ].join(' ')} />
                  </div>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Anchor CTA after paths */}
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mt-10 flex justify-center"
          >
            <a rel="nofollow" href="/go/zalo?utm_source=discovery&utm_content=book-call"
              className="atlas-button group"
            >
              {content.hero.primaryCta}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* ── What to Expect ───────────────────────────────────────── */}
      <section className="bg-jurassic-dark py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span id="expect" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.expect.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {content.expect.title}
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-white/80 leading-relaxed">
              {content.expect.body}
            </motion.p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {content.expect.items.map((item) => (
              <motion.div
                key={item.step}
                variants={fadeUp}
                className="rounded-2xl border border-white/10 bg-white/5 p-7"
              >
                <span className="text-3xl font-bold text-jurassic-gold leading-none block mb-5">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-white mb-3">{item.title}</h3>
                <p className="text-sm text-white/80 leading-relaxed">{item.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Outcomes ─────────────────────────────────────────────── */}
      <section className="bg-jurassic-ivory py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="max-w-2xl"
          >
            <motion.span id="outcomes" variants={fadeUp} className="atlas-eyebrow mb-3">
              {content.outcomes.eyebrow}
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold tracking-tight text-sb-forest mb-8">
              {content.outcomes.title}
            </motion.h2>
            <motion.ul variants={staggerContainer} className="space-y-4">
              {content.outcomes.items.map((item) => (
                <motion.li key={item} variants={fadeUp} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-jurassic-accent shrink-0 mt-0.5" />
                  <span className="text-base text-jurassic-dark/80 leading-relaxed">{item}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </div>
      </section>

      <GscEditorial />

      <ClosingBand
        art="world-cloudpeak"
        eyebrow={content.cta.eyebrow}
        eyebrowId="next-step"
        title={content.cta.title}
        body={content.cta.body}
        note={content.cta.note}
        action={
          <a rel="nofollow" href="/go/zalo?utm_source=discovery&utm_content=book-call" className="atlas-button">
            {content.cta.primaryCta}
          </a>
        }
        links={
          <>
            <RouteLink to={'/audit-sprint'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.auditCta}
            </RouteLink>
            <RouteLink to={'/pilot-programme'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.pilotCta}
            </RouteLink>
            <RouteLink to={'/worldwise'} onNavigate={onNavigate} className="atlas-closing-link">
              {content.cta.worldwiseCta}
            </RouteLink>
          </>
        }
      />
    </main>
  );
};
