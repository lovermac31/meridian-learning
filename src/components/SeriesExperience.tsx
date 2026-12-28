import { BookOpen, Check, ChevronRight, FileText } from 'lucide-react';
import type { SeriesLevelDetail } from '../lib/seriesContent';
import { STORIES_HREF } from '../i18n/content/homeAtlas';
import { LEVEL_FAMILY, levelFamily } from '../i18n/content/levelFamily';
import {
  getLocalizedSeriesLevelByPath,
  getLocalizedSeriesLevels,
  getSeriesDetailPageContent,
  shownAgeBand,
} from '../i18n/content/series';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { ClosingBand } from './ClosingBand';
import { GscEditorial } from './GscEditorial';
import { ProductCardLink } from './ProductCardLink';
import { RouteLink } from './RouteLink';
import { LevelFamily } from './series/LevelFamily';

type SeriesExperienceProps = {
  level: SeriesLevelDetail;
  onBack: () => void;
  onSelectLevel: (path: string) => void;
  onCompareLevels: () => void;
  onViewSyllabus: () => void;
};

const LINK = 'inline-flex min-h-11 items-center gap-2 rounded font-bold text-sb-forest underline decoration-sb-amber underline-offset-4 hover:text-sb-amber-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber';
const LABEL = 'text-base font-bold text-sb-slate';
const TITLE = 'text-2xl font-semibold leading-snug text-sb-forest';

/**
 * A level page in two halves (Living Story Atlas, 27 Dec 2026): what the child reads first, then the curriculum facts
 * teachers and schools need. `LevelFamily` is the first half; every curriculum fact below was on the page before.
 * It closes like a book: with the world of the next level.
 */
export const SeriesExperience = ({ level, onSelectLevel, onCompareLevels, onViewSyllabus }: SeriesExperienceProps) => {
  const locale = getCurrentLocale();
  const localizedLevel = getLocalizedSeriesLevelByPath(level.path, locale) ?? level;
  const { hero, sections } = getSeriesDetailPageContent(locale);
  const family = levelFamily[locale];
  const levels = getLocalizedSeriesLevels(locale);
  const next = levels.find((item) => item.order === level.order + 1);
  const compare = <RouteLink to="/series/compare" onNavigate={() => onCompareLevels()} className="atlas-closing-link">{family.next.compare}</RouteLink>;
  const facts = [
    [sections.glance.labels.ageBand, shownAgeBand(localizedLevel.ageBand, locale)],
    [sections.glance.labels.cefrRange, localizedLevel.cefrRange],
    [sections.glance.labels.lessonsPerYear, localizedLevel.lessonsPerYear],
    [sections.glance.labels.coreTexts, localizedLevel.coreTexts],
  ];

  return (
    <main className="bg-sb-cream pt-20 sm:pt-[4.5rem]">
      <LevelFamily level={localizedLevel} levels={levels} locale={locale} onSelectLevel={onSelectLevel} />

      <section className="px-4 py-12 sm:px-6" aria-labelledby="level-teachers">
        <div className="mx-auto max-w-[1240px]">
          <h2 id="level-teachers" className="text-3xl font-semibold leading-tight text-sb-forest sm:text-4xl">{family.teachers}</h2>
          <p className="mt-3 max-w-[75ch] text-lg leading-relaxed text-sb-slate">{family.teachersIntro}</p>
          <div className="mt-2 flex flex-wrap gap-x-6">
            <a href={localizedLevel.demoMaterialPath} download={localizedLevel.demoMaterialFileName} className={LINK}>
              <FileText aria-hidden="true" className="h-4 w-4" />{hero.demoMaterial}
            </a>
            <RouteLink to={level.syllabusRoutePath} onNavigate={() => onViewSyllabus()} className={LINK}>
              <BookOpen aria-hidden="true" className="h-4 w-4" />{hero.viewSyllabus}
            </RouteLink>
            <RouteLink to="/series/compare" onNavigate={() => onCompareLevels()} className={LINK}>
              {hero.compareLevels}<ChevronRight aria-hidden="true" className="h-4 w-4" />
            </RouteLink>
          </div>

          <h3 className={`mt-8 ${TITLE}`}>{sections.glance.title}</h3>
          <dl className="atlas-card mt-4 grid divide-y divide-sb-border px-5 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 sm:py-5 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="py-3 sm:py-2">
                <dt className={LABEL}>{label}</dt>
                <dd className="mt-1 text-lg font-bold leading-snug text-sb-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="atlas-card p-5 sm:p-6">
              <p className={LABEL}>{sections.cognitiveFocus.label}</p>
              <h4 className="mt-1 text-xl font-semibold leading-snug text-sb-forest">{localizedLevel.cognitiveFocus}</h4>
              <p className="mt-2 leading-relaxed text-sb-slate">{localizedLevel.cefrProgression}</p>
            </div>
            <div className="atlas-card p-5 sm:p-6">
              <p className={LABEL}>{sections.textComplexity.label}</p>
              <h4 className="mt-1 text-xl font-semibold leading-snug text-sb-forest">{localizedLevel.textComplexity}</h4>
              <p className="mt-2 leading-relaxed text-sb-slate">{sections.textComplexity.body.replace('{{title}}', localizedLevel.title)}</p>
            </div>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <h3 className={TITLE}>{sections.competencies.title}</h3>
              <dl className="mt-3 divide-y divide-sb-border border-y border-sb-border">
                {localizedLevel.competencies.map((competency) => (
                  <div key={competency.title} className="py-4">
                    <dt className="text-lg font-bold text-sb-ink">{competency.title}</dt>
                    <dd className="mt-1 leading-relaxed text-sb-slate">{competency.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className={TITLE}>{sections.assessment.title}</h3>
              <p className="mt-3 leading-relaxed text-sb-slate">{localizedLevel.assessmentNote}</p>
              <ul className="mt-4 space-y-3">
                {localizedLevel.assessmentSnapshot.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-sb-ink"><Check aria-hidden="true" className="mt-1 h-5 w-5 flex-none text-sb-amber-deep" /><span>{item}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-sb-border pt-8">
            <h3 className={TITLE}>{sections.progression.title}</h3>
            <dl className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-12">
              <div>
                <dt className={LABEL}>{sections.progression.thisLevel}</dt>
                <dd className="mt-1 leading-relaxed text-sb-ink">{localizedLevel.progression.thisLevel}</dd>
              </div>
              <div>
                <dt className={LABEL}>{sections.progression.nextStage}</dt>
                <dd className="mt-1 leading-relaxed text-sb-ink"><strong className="block text-lg leading-snug">{localizedLevel.progression.nextStageTitle}</strong> <span className="mt-1 block">{localizedLevel.progression.nextStageSummary}</span></dd>
              </div>
            </dl>
            <ProductCardLink id={`teacher-pack-l${level.order}`} source="series" locale={locale} tone="closing" className="mt-4" />
          </div>
        </div>
      </section>

      <GscEditorial />

      {next ? (
        <ClosingBand
          art={LEVEL_FAMILY[next.order].art}
          eyebrow={`${family.next.eyebrow} · ${shownAgeBand(next.ageBand, locale)}`}
          title={next.title}
          body={family.sentence[next.order]}
          action={<RouteLink to={next.path} onNavigate={onSelectLevel} className="atlas-button">{family.next.see.replace('{n}', String(next.order))}</RouteLink>}
          links={compare}
        />
      ) : (
        <ClosingBand
          art="world-archive"
          eyebrow={family.last.eyebrow}
          title={family.last.title}
          body={family.last.body}
          action={<a href={`${STORIES_HREF[locale]}#level-${level.order}`} className="atlas-button">{family.allStories.replace('{n}', String(level.order))}</a>}
          links={<><a href={getLocalizedHref('/private-lessons', locale)} className="atlas-closing-link">{family.last.lessons}</a>{compare}</>}
        />
      )}
    </main>
  );
};
