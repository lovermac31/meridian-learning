import { GscEditorial } from './GscEditorial';
import { motion } from 'motion/react';
import { ChevronRight, ClipboardList, Leaf, LibraryBig, MessagesSquare } from 'lucide-react';
import { stageHeading, type ThinkingCycleStageDetail } from '../lib/thinkingCycleContent';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import {
  getLocalizedThinkingCycleStageByPath,
  getLocalizedThinkingCycleStages,
  getThinkingCycleDetailPageContent,
} from '../i18n/content/thinkingCycle';
import { RouteLink } from './RouteLink';
import { ProductCardLink } from './ProductCardLink';
import { FrameworkClosing } from './FrameworkClosing';
import { HeroColumns } from './HeroPicture';
import { ThinkingCycleMap } from './ThinkingCycleMap';

type ThinkingCycleExperienceProps = {
  stage: ThinkingCycleStageDetail;
  onSelectStage: (path: string) => void;
  onCompareStages: () => void;
};

export const ThinkingCycleExperience = ({
  stage,
  onSelectStage,
  onCompareStages,
}: ThinkingCycleExperienceProps) => {
  const locale = getCurrentLocale();
  const localizedStage = getLocalizedThinkingCycleStageByPath(stage.path, locale) ?? stage;
  const localizedStages = getLocalizedThinkingCycleStages(locale);
  const pageContent = getThinkingCycleDetailPageContent(locale);
  return (
    <main className="atlas-long bg-white">
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="max-w-7xl mx-auto px-6 relative z-10 pt-32 pb-20">
          <HeroColumns wide picture={<ThinkingCycleMap locale={locale} steps={false} />}>
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="atlas-eyebrow mb-4">{pageContent.hero.eyebrow}</span>
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
                {glue(stageHeading(localizedStage.title))}
              </h1>
              <p className={`mt-4 text-lg font-semibold ${stage.accent}`}>{localizedStage.line}</p>
              <div className="mt-6 space-y-4 text-lg text-white/80 leading-relaxed max-w-3xl">
                {localizedStage.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </motion.div>
          </HeroColumns>

          <div className="mt-12 flex flex-wrap gap-3">
            {localizedStages.map((item) => (
              <RouteLink
                key={item.slug}
                to={item.path}
                onNavigate={onSelectStage}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  item.slug === stage.slug
                    ? 'border-sb-amber-deep bg-sb-amber-deep text-white'
                    : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
                }`}
              >
                {stageHeading(item.title)}
              </RouteLink>
            ))}
            <RouteLink
              to="/thinking-cycle/compare"
              onNavigate={() => onCompareStages()}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {pageContent.hero.compareAllStages}
              <ChevronRight className="w-4 h-4" />
            </RouteLink>
          </div>
        </div>
      </section>

      <section className="py-20 bg-jurassic-soft/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl mb-10">
            <span className="atlas-eyebrow mb-4">{pageContent.glance.eyebrow}</span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">{glue(pageContent.glance.title)}</h2>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
            {[
              { label: pageContent.glance.labels.cognitiveOperation, value: localizedStage.cognitiveOperation },
              { label: pageContent.glance.labels.bloomLevel, value: localizedStage.bloomLevel },
              { label: pageContent.glance.labels.primaryTarget, value: localizedStage.primaryTarget },
              { label: pageContent.glance.labels.lessonSlot, value: localizedStage.lessonSlot },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-3xl bg-white border border-jurassic-soft/60 p-6 shadow-premium"
              >
                <p className="text-sm text-sb-slate font-bold mb-3">
                  {item.label}
                </p>
                <p className="text-lg font-semibold text-jurassic-dark leading-relaxed">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span className="atlas-eyebrow mb-4">{pageContent.studentExpectations.eyebrow}</span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">{glue(pageContent.studentExpectations.title)}</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {localizedStage.studentExpectations.map((item) => (
              <div
                key={item}
                className="rounded-3xl border border-jurassic-soft/60 bg-jurassic-soft/15 p-6 shadow-premium"
              >
                <p className="text-sb-slate leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-jurassic-soft/25">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <span className="atlas-eyebrow mb-4">{pageContent.promptBank.eyebrow}</span>
              <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-6">{glue(pageContent.promptBank.title)}</h2>
              <div className="space-y-4">
                {localizedStage.promptBank.map((item) => (
                  <div key={item.type} className="rounded-3xl bg-white border border-jurassic-soft/60 p-6 shadow-premium">
                    <p className="text-sm text-sb-slate font-bold mb-2">{item.type}</p>
                    <p className="text-sb-slate leading-relaxed">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="atlas-eyebrow mb-4">{pageContent.languageBank.eyebrow}</span>
              <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-6">{glue(pageContent.languageBank.title)}</h2>
              <div className="space-y-4">
                {localizedStage.languageBank.map((item) => (
                  <div key={item.function} className="rounded-3xl bg-white border border-jurassic-soft/60 p-6 shadow-premium">
                    <p className="text-sm text-sb-slate font-bold mb-2">{item.function}</p>
                    <p className="text-sb-slate leading-relaxed">{item.frame}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span className="atlas-eyebrow mb-4">{pageContent.practicePrompts.eyebrow}</span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">{glue(pageContent.practicePrompts.title)}</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {localizedStage.practicePrompts.map((item) => (
              <div key={item.levelBand} className="rounded-3xl border border-jurassic-soft/60 bg-jurassic-soft/15 p-6 shadow-premium">
                <div className="flex items-center gap-3 mb-4">
                  <MessagesSquare className="w-4 h-4 text-jurassic-accent" />
                  <p className="text-sm text-sb-slate font-bold">{item.levelBand}</p>
                </div>
                <p className="text-sb-slate leading-relaxed">{item.prompt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-jurassic-dark text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <span className="atlas-eyebrow mb-4">{pageContent.assessment.eyebrow}</span>
              <h2 className="text-4xl font-bold tracking-tight mb-6">{glue(pageContent.assessment.title)}</h2>
              <div className="space-y-4">
                {localizedStage.assessmentSnapshot.map((item) => (
                  <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-premium">
                    <div className="flex items-center gap-3 mb-3">
                      <ClipboardList className="w-4 h-4 text-jurassic-accent" />
                      <p className="text-sm text-white/80 font-bold">{pageContent.assessment.label}</p>
                    </div>
                    <p className="text-white/80 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-premium">
                <div className="flex items-center gap-3 mb-4">
                  <LibraryBig className="w-5 h-5 text-jurassic-accent" />
                  <p className="text-sm text-white/80 font-bold">{pageContent.architecture.eyebrow}</p>
                </div>
                <p className="text-white/80 leading-relaxed"><span className="text-white font-semibold">{pageContent.architecture.primaryActivity}:</span> {localizedStage.primaryActivity}</p>
                <p className="mt-4 text-white/80 leading-relaxed"><span className="text-white font-semibold">{pageContent.architecture.teacherAction}:</span> {localizedStage.teacherAction}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-premium">
                <div className="flex items-center gap-3 mb-4">
                  <Leaf className="w-5 h-5 text-jurassic-accent" />
                  <p className="text-sm text-white/80 font-bold">{pageContent.eco.eyebrow}</p>
                </div>
                <p className="text-white/80 leading-relaxed">{localizedStage.ecoExtension}</p>
                <p className="mt-4 text-white/80 leading-relaxed">{localizedStage.crossStageConnection}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <GscEditorial />

      <FrameworkClosing
        art="rex-expedition"
        onNavigate={onSelectStage}
        links={
          <>
            <RouteLink to="/thinking-cycle/compare" onNavigate={() => onCompareStages()} className="atlas-closing-link">
              {pageContent.hero.compareAllStages}
            </RouteLink>
            <ProductCardLink id="thinking-cycle-set" source="thinking-cycle" locale={locale} tone="closing" />
          </>
        }
      />
    </main>
  );
};
