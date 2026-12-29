import { GscEditorial } from './GscEditorial';
import { motion } from 'motion/react';
import { ChevronRight, GitCompareArrows, LibraryBig, Scale, ShieldCheck } from 'lucide-react';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import { stageHeading } from '../lib/thinkingCycleContent';
import { getLocalizedThinkingCycleStages, getThinkingCycleComparisonContent } from '../i18n/content/thinkingCycle';
import { RouteLink } from './RouteLink';
import { ProductCardLink } from './ProductCardLink';
import { FrameworkClosing } from './FrameworkClosing';
import { HeroColumns } from './HeroPicture';
import { ThinkingCycleMap } from './ThinkingCycleMap';

type ThinkingCycleComparisonExperienceProps = {
  onSelectStage: (path: string) => void;
};

const getAssessmentType = (assessmentLine: string) =>
  assessmentLine.replace(/^(Assessment type|Loại đánh giá):\s*/i, '').replace(/\.$/, '');

export const ThinkingCycleComparisonExperience = ({
  onSelectStage,
}: ThinkingCycleComparisonExperienceProps) => {
  const locale = getCurrentLocale();
  const pageContent = getThinkingCycleComparisonContent(locale);
  const localizedStages = getLocalizedThinkingCycleStages(locale);

  return (
    <main className="atlas-long bg-white">
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="max-w-7xl mx-auto px-6 relative z-10 pt-32 pb-20">
          <HeroColumns wide picture={<ThinkingCycleMap locale={locale} />}>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="atlas-eyebrow mb-4">{pageContent.hero.eyebrow}</span>
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
                {glue(pageContent.hero.title)}
              </h1>
              <p className="mt-6 text-lg text-white/80 leading-relaxed max-w-3xl">
                {pageContent.hero.body}
              </p>
            </motion.div>
          </HeroColumns>
        </div>
      </section>

      <section className="py-20 bg-jurassic-soft/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mb-10">
            <span className="atlas-eyebrow mb-4">{pageContent.overview.eyebrow}</span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">{glue(pageContent.overview.title)}</h2>
          </div>

          <div className="grid xl:grid-cols-2 gap-6">
            {localizedStages.map((stage) => (
              <div
                key={stage.slug}
                className="rounded-3xl border border-sb-border bg-white p-8 shadow-premium"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-sb-slate font-bold mb-3">
                        {pageContent.labels.stage}
                      </p>
                      <h3 className="text-3xl font-bold text-sb-forest tracking-tight">
                        {glue(stageHeading(stage.title))}
                      </h3>
                      <p className="mt-2 font-semibold text-sb-amber-deep">{stage.line}</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-jurassic-accent/10 text-jurassic-accent flex items-center justify-center shrink-0">
                      <GitCompareArrows className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-jurassic-soft/25 p-5">
                      <p className="text-sm text-sb-slate font-bold mb-2">{pageContent.labels.cognitiveOperation}</p>
                      <p className="text-jurassic-dark font-semibold leading-relaxed">{stage.cognitiveOperation}</p>
                    </div>
                    <div className="rounded-2xl bg-jurassic-soft/25 p-5">
                      <p className="text-sm text-sb-slate font-bold mb-2">{pageContent.labels.bloomLevel}</p>
                      <p className="text-jurassic-dark font-semibold leading-relaxed">{stage.bloomLevel}</p>
                    </div>
                    <div className="rounded-2xl bg-jurassic-soft/25 p-5">
                      <p className="text-sm text-sb-slate font-bold mb-2">{pageContent.labels.primaryTarget}</p>
                      <p className="text-jurassic-dark font-semibold leading-relaxed">{stage.primaryTarget}</p>
                    </div>
                    <div className="rounded-2xl bg-jurassic-soft/25 p-5">
                      <p className="text-sm text-sb-slate font-bold mb-2">{pageContent.labels.lessonSlot}</p>
                      <p className="text-jurassic-dark font-semibold leading-relaxed">{stage.lessonSlot}</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="rounded-2xl border border-jurassic-soft/70 p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <LibraryBig className="w-4 h-4 text-jurassic-accent" />
                        <p className="text-sm text-sb-slate font-bold">{pageContent.labels.primaryActivity}</p>
                      </div>
                      <p className="text-sb-slate leading-relaxed">{stage.primaryActivity}</p>
                    </div>

                    <div className="rounded-2xl border border-jurassic-soft/70 p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <Scale className="w-4 h-4 text-jurassic-accent" />
                        <p className="text-sm text-sb-slate font-bold">{pageContent.labels.assessmentType}</p>
                      </div>
                      <p className="text-sb-slate leading-relaxed">
                        {getAssessmentType(stage.assessmentSnapshot[0] ?? '')}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-jurassic-soft/70 p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <ShieldCheck className="w-4 h-4 text-jurassic-accent" />
                        <p className="text-sm text-sb-slate font-bold">{pageContent.labels.crossStageRole}</p>
                      </div>
                      <p className="text-sb-slate leading-relaxed">{stage.crossStageConnection}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <RouteLink
                      to={stage.path}
                      onNavigate={onSelectStage}
                      className="inline-flex items-center gap-2 rounded-full bg-jurassic-dark px-5 py-3 text-sm font-semibold text-white transition hover:bg-jurassic-blue"
                    >
                      {pageContent.actions.viewStageDetails}
                      <ChevronRight className="w-4 h-4" />
                    </RouteLink>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <GscEditorial />

      <FrameworkClosing
        art="rex-expedition"
        onNavigate={onSelectStage}
        links={<ProductCardLink id="thinking-cycle-set" source="thinking-cycle-compare" locale={locale} tone="closing" />}
      />
    </main>
  );
};
