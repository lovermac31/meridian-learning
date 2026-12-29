import { GscEditorial } from './GscEditorial';
import { getLocalizedSeriesLevels, getSeriesComparisonContent, shownAgeBand } from '../i18n/content/series';
import { LEVEL_FAMILY } from '../i18n/content/levelFamily';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import { AtlasImage } from './AtlasImage';
import { FrameworkClosing } from './FrameworkClosing';
import { PictureFrame } from './PictureFrame';
import { ProductCardLink } from './ProductCardLink';
import { RouteLink } from './RouteLink';

type SeriesComparisonExperienceProps = {
  onSelectLevel: (path: string) => void;
  onViewSyllabus: (path: string) => void;
};

/** The first and the last picture follow the round corners of the frame: down the side on a phone, across the top from `sm`. */
const CORNERS: Record<number, string> = { 1: 'rounded-tl-[15px]', 5: 'max-sm:rounded-bl-[15px] sm:rounded-tr-[15px]' };

export const SeriesComparisonExperience = ({ onSelectLevel, onViewSyllabus }: SeriesComparisonExperienceProps) => {
  const locale = getCurrentLocale();
  const { hero, overview, labels, actions } = getSeriesComparisonContent(locale);
  const levels = getLocalizedSeriesLevels(locale);
  // Lines of equal length would split a Vietnamese word of two syllables ("Cấp | độ").
  const lines = locale === 'vi' ? 'text-pretty' : 'text-balance';

  return (
    <main className="atlas-long bg-white">
      <section className="relative overflow-hidden bg-jurassic-dark">
        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-32 pb-20 text-white">
          <span className="atlas-eyebrow mb-4">{hero.eyebrow}</span>
          <h1 className="text-5xl font-bold tracking-tight md:text-6xl">{glue(hero.title)}</h1>
          <p className="mt-6 max-w-3xl text-pretty text-lg leading-relaxed text-white/80">{hero.body}</p>

          {/* The five levels at a glance, one picture each: a strip over the five columns below, a list of rows on phones. */}
          <PictureFrame className="mt-12">
            <ol className="grid gap-1.5 sm:grid-cols-5">
              {levels.map((level) => (
                <li key={level.slug} className="group relative flex gap-4 sm:block">
                  <AtlasImage
                    slug={LEVEL_FAMILY[level.order].art}
                    sizes="(min-width: 1280px) 240px, (min-width: 640px) 19vw, 112px"
                    className={`aspect-[4/3] w-28 flex-none rounded-md object-cover sm:aspect-[5/4] sm:h-auto sm:w-full ${CORNERS[level.order] ?? ''}`}
                  />
                  <div className="min-w-0 self-center py-1.5 leading-snug sm:px-1.5 sm:pt-3 sm:pb-2 lg:px-2">
                    <RouteLink
                      to={level.path}
                      onNavigate={onSelectLevel}
                      className="block after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[3px] focus-visible:after:outline-white"
                    >
                      <span className="block text-sm font-bold text-[color:var(--atlas-label)]">Level {level.order}</span>{' '}
                      <span className="font-display text-lg font-semibold underline-offset-4 group-hover:underline sm:text-base md:text-lg xl:text-xl">{level.levelName}</span>
                    </RouteLink>
                    <p className="mt-0.5 text-white/85 sm:mt-1.5">
                      <span className="block">{shownAgeBand(level.ageBand, locale)}</span>
                      <span className="block">{level.cefrRange}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </PictureFrame>
        </div>
      </section>

      <section className="bg-jurassic-soft/20 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 max-w-3xl">
            <span className="atlas-eyebrow mb-4">{overview.eyebrow}</span>
            <h2 className="text-4xl font-bold tracking-tight text-sb-forest">{overview.title}</h2>
          </div>

          {/* On a wide screen the five cards share their rows (subgrid), so each fact can be compared straight across. */}
          <div className="grid gap-6 xl:grid-cols-5 xl:gap-x-4 xl:gap-y-0">
            {levels.map((level) => {
              const [number, name] = level.title.split(': ');
              const facts = [
                [labels.ages, shownAgeBand(level.ageBand, locale)],
                [labels.cefrRange, level.cefrRange],
                [labels.lessonsPerYear, level.lessonsPerYear],
                [labels.coreTexts, level.coreTexts],
                [labels.textComplexity, level.textComplexity],
                [labels.cognitiveFocus, level.cognitiveFocus],
                [labels.leadsTo, level.progression.nextStageTitle],
              ];
              return (
                <article key={level.slug} className="atlas-card min-w-0 p-6 md:max-xl:p-8 xl:row-span-9 xl:grid xl:grid-rows-subgrid xl:p-5">
                  <div className="pb-5">
                    <h3 className="text-2xl font-bold text-sb-forest"><span className="xl:block">{number}:</span> {name}</h3>
                    <p className={`mt-2 font-semibold text-sb-amber-deep ${lines}`}>{level.tagline}</p>
                  </div>
                  <dl className="md:max-xl:grid md:max-xl:grid-cols-12 md:max-xl:gap-x-6 xl:row-span-7 xl:grid xl:grid-rows-subgrid">
                    {facts.map(([label, value], i) => (
                      <div key={label} className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 border-t border-sb-border py-3 md:block ${i < 4 ? 'md:col-span-3' : 'md:col-span-4'} xl:col-span-1`}>
                        <dt className="text-sm font-bold leading-relaxed text-sb-slate">{glue(label)}</dt>
                        <dd className="text-pretty leading-relaxed text-sb-ink md:mt-1">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-sb-border pt-5 xl:flex-col xl:items-start">
                    <RouteLink to={level.path} onNavigate={onSelectLevel} className="atlas-button-outline max-sm:w-full xl:w-full xl:px-2">
                      {actions.viewLevelDetails}
                    </RouteLink>
                    <a href={level.demoMaterialPath} className="atlas-closing-link">{actions.demoMaterial}</a>
                    <RouteLink to={level.syllabusRoutePath} onNavigate={onViewSyllabus} className="atlas-closing-link">{actions.viewSyllabus}</RouteLink>
                    <ProductCardLink id={`teacher-pack-l${level.order}`} source="series-compare" locale={locale} tone="closing" />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <GscEditorial />

      <FrameworkClosing
        art="teacher-resource-desk"
        onNavigate={onSelectLevel}
        links={<ProductCardLink id="teacher-bundle" source="series-compare" locale={locale} tone="closing" />}
      />
    </main>
  );
};
