import { CrawlResources } from './CrawlResources';
import { motion } from 'motion/react';
import {
  BookOpenCheck,
  ClipboardList,
  Leaf,
  Microscope,
  Scaling,
  ShieldCheck,
} from 'lucide-react';
import { getFrameworkContent, getFrameworkPageContent } from '../i18n/content/framework';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import { WorldWiseLink } from './WorldWiseLink';
import { HeroColumns } from './HeroPicture';
import { ThinkingCycleMap } from './ThinkingCycleMap';
import { ProductCardLink } from './ProductCardLink';
import { PageContents } from './PageContents';
import { ClosingBand } from './ClosingBand';

type FrameworkExperienceProps = {
  onBack: () => void;
  onGetStarted: () => void;
};

export const FrameworkExperience = ({
  onBack,
  onGetStarted,
}: FrameworkExperienceProps) => {
  const locale = getCurrentLocale();
  const frameworkContent = getFrameworkContent(locale) ?? getFrameworkContent('en');
  const frameworkPageContent = getFrameworkPageContent(locale) ?? getFrameworkPageContent('en');
  const institutionalLabel = locale === 'vi' ? 'Đối tác tổ chức cho trường học và đại học:' : 'Institutional partner for schools and universities:';

  if (!frameworkPageContent || !frameworkContent) {
    return null;
  }

  const {
    frameworkConceptualModel,
    frameworkEcocentricExtension,
    frameworkEvidenceBase,
    frameworkGovernance,
    frameworkInstructionalStandards,
    frameworkResearchDomains,
    frameworkScalability,
  } = frameworkContent;

  return (
    <main className="atlas-long bg-white">
      <section className="relative overflow-hidden bg-jurassic-dark">

        <div className="max-w-7xl mx-auto px-6 relative z-10 pt-32 pb-20">
          <HeroColumns wide picture={<ThinkingCycleMap locale={locale} />}>
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="atlas-eyebrow mb-4">
              {frameworkPageContent.hero.eyebrow}
            </span>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
              {glue(frameworkPageContent.hero.title)}
            </h1>
            <p className="mt-6 text-lg text-white/80 leading-relaxed max-w-3xl">
              {frameworkPageContent.hero.body}
            </p>
            <p className="mt-8 text-sm text-white/80">
              {institutionalLabel}{' '}
              <WorldWiseLink className="font-bold text-white underline underline-offset-4 hover:text-jurassic-accent">WorldWise Learning</WorldWiseLink>
            </p>
          </motion.div>
          </HeroColumns>

          <div className="mt-14 grid md:grid-cols-3 gap-5">
            {frameworkPageContent.hero.highlights.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-white/80 shadow-premium"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <PageContents
        locale={locale === 'vi' ? 'vi' : 'en'}
        items={[
          ['core-model', frameworkPageContent.sections.coreModel.eyebrow],
          ['research-base', frameworkPageContent.sections.researchBase.eyebrow],
          ['instructional-standards', frameworkPageContent.sections.instructionalStandards.eyebrow],
          ['ecocentric-extension', frameworkPageContent.sections.ecocentricExtension.eyebrow],
          ['governance', frameworkPageContent.sections.governance.eyebrow],
          ['scalability', frameworkPageContent.sections.scalability.eyebrow],
          ['next-step', frameworkPageContent.sections.nextStep.eyebrow],
        ]}
      />

      <section className="py-20 bg-jurassic-soft/25">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span id="core-model" className="atlas-eyebrow mb-4">
              {frameworkPageContent.sections.coreModel.eyebrow}
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">
              {glue(frameworkPageContent.sections.coreModel.title)}
            </h2>
            <p className="text-lg text-sb-slate leading-relaxed font-light">
              {frameworkPageContent.sections.coreModel.body}
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {frameworkConceptualModel.map((item) => (
              <div
                key={item.layer}
                className="rounded-3xl bg-white border border-jurassic-soft/60 p-7 shadow-premium"
              >
                <p className="text-sm text-sb-slate font-bold mb-3">
                  {item.layer}
                </p>
                <h3 className="text-2xl font-bold text-sb-forest mb-3">{glue(item.question)}</h3>
                <p className="text-sb-slate leading-relaxed">{item.locus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span id="research-base" className="atlas-eyebrow mb-4">
              {frameworkPageContent.sections.researchBase.eyebrow}
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">
              {glue(frameworkPageContent.sections.researchBase.title)}
            </h2>
            <p className="text-lg text-sb-slate leading-relaxed font-light">
              {frameworkPageContent.sections.researchBase.body}
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
            {frameworkResearchDomains.map((domain) => (
              <div
                key={domain.title}
                className="rounded-3xl border border-jurassic-soft/60 bg-jurassic-soft/15 p-6 shadow-premium"
              >
                <div className="w-11 h-11 rounded-2xl bg-jurassic-accent/10 text-jurassic-accent flex items-center justify-center mb-5">
                  <Microscope className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{glue(domain.title)}</h3>
                <p className="max-w-[68ch] text-base text-sb-slate leading-relaxed">{domain.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-jurassic-dark text-white p-8 md:p-10 shadow-premium">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 shrink-0 rounded-2xl bg-white/10 flex items-center justify-center text-jurassic-accent">
                <BookOpenCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">{glue(frameworkPageContent.sections.researchBase.practiceTitle)}</h3>
                <p className="text-white/80 text-sm">
                  {frameworkPageContent.sections.researchBase.practiceBody}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {frameworkEvidenceBase.map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/75">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-jurassic-soft/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span id="instructional-standards" className="atlas-eyebrow mb-4">
              {frameworkPageContent.sections.instructionalStandards.eyebrow}
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">
              {glue(frameworkPageContent.sections.instructionalStandards.title)}
            </h2>
            <p className="text-lg text-sb-slate leading-relaxed font-light">
              {frameworkPageContent.sections.instructionalStandards.body}
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-5">
            {frameworkInstructionalStandards.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl bg-white border border-jurassic-soft/60 p-6 shadow-premium"
              >
                <div className="w-11 h-11 rounded-2xl bg-jurassic-soft/45 text-jurassic-accent flex items-center justify-center mb-5">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{glue(item.title)}</h3>
                <p className="max-w-[68ch] text-base text-sb-slate leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
            <div>
              <span id="ecocentric-extension" className="atlas-eyebrow mb-4">
                {frameworkPageContent.sections.ecocentricExtension.eyebrow}
              </span>
              <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-5">
                {glue(frameworkPageContent.sections.ecocentricExtension.title)}
              </h2>
              <div className="space-y-5 text-lg text-sb-slate leading-relaxed font-light">
                <p>{frameworkEcocentricExtension.intro}</p>
                <p>{frameworkEcocentricExtension.metaphor}</p>
                <p>{frameworkEcocentricExtension.reflectionRule}</p>
              </div>
            </div>

            <div className="rounded-3xl bg-jurassic-dark text-white p-8 shadow-premium">
              <div className="w-12 h-12 rounded-2xl bg-white/10 text-jurassic-accent flex items-center justify-center mb-6">
                <Leaf className="w-5 h-5" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{glue(frameworkPageContent.sections.ecocentricExtension.practiceTitle)}</h3>
              <div className="space-y-4">
                {frameworkEcocentricExtension.reflectionTypes.map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-white/75">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 rounded-3xl border border-jurassic-soft/60 bg-jurassic-soft/15 p-8 shadow-premium">
            <p className="text-sm text-sb-slate font-bold mb-4">
              {frameworkPageContent.sections.ecocentricExtension.criteriaLabel}
            </p>
            <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">
              {frameworkEcocentricExtension.textCriteria.map((item) => (
                <div key={item} className="rounded-2xl bg-white border border-jurassic-soft/50 px-4 py-4 text-sm font-medium text-sb-slate">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-jurassic-soft/25">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span id="governance" className="atlas-eyebrow mb-4">
              {frameworkPageContent.sections.governance.eyebrow}
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">
              {glue(frameworkPageContent.sections.governance.title)}
            </h2>
            <p className="text-lg text-sb-slate leading-relaxed font-light">
              {frameworkPageContent.sections.governance.body}
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-5">
            {frameworkGovernance.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl bg-white border border-jurassic-soft/60 p-6 shadow-premium"
              >
                <div className="w-11 h-11 rounded-2xl bg-jurassic-accent/10 text-jurassic-accent flex items-center justify-center mb-5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="text-sm text-sb-slate font-bold mb-2">
                  {item.cadence}
                </p>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{glue(item.title)}</h3>
                <p className="max-w-[68ch] text-base text-sb-slate leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl mb-12">
            <span id="scalability" className="atlas-eyebrow mb-4">
              {frameworkPageContent.sections.scalability.eyebrow}
            </span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest mb-4">
              {glue(frameworkPageContent.sections.scalability.title)}
            </h2>
            <p className="text-lg text-sb-slate leading-relaxed font-light">
              {frameworkPageContent.sections.scalability.body}
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
            {frameworkScalability.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-jurassic-soft/60 bg-jurassic-soft/15 p-6 shadow-premium"
              >
                <div className="w-11 h-11 rounded-2xl bg-white text-jurassic-accent flex items-center justify-center mb-5 border border-jurassic-soft/50">
                  <Scaling className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-sb-forest mb-3">{glue(item.title)}</h3>
                <p className="max-w-[68ch] text-base text-sb-slate leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CrawlResources context="framework" />

      <ClosingBand
        art="world-archive"
        eyebrow={frameworkPageContent.sections.nextStep.eyebrow}
        eyebrowId="next-step"
        title={frameworkPageContent.sections.nextStep.title}
        body={frameworkPageContent.sections.nextStep.body}
        action={
          <button type="button" onClick={onGetStarted} className="atlas-button">
            {frameworkPageContent.sections.nextStep.primaryCta}
          </button>
        }
        links={
          <>
            <ProductCardLink id="curriculum-overview" source="framework" locale={locale} tone="closing" />
            <button type="button" onClick={onBack} className="atlas-closing-link">
              {frameworkPageContent.sections.nextStep.secondaryCta}
            </button>
          </>
        }
      />
    </main>
  );
};
