import type { ReactNode } from 'react';
import { getFrameworkPageContent } from '../i18n/content/framework';
import { getCurrentLocale } from '../i18n/routing';
import type { AtlasSlug } from '../lib/atlasArt';
import { ClosingBand } from './ClosingBand';
import { RouteLink } from './RouteLink';

/** The framework's own invitation, for its companion pages: the four stages and the two comparison pages, which had no ending. */
export function FrameworkClosing({ art, onNavigate, links }: { art: AtlasSlug; onNavigate: (path: string) => void; links?: ReactNode }) {
  const { nextStep } = getFrameworkPageContent(getCurrentLocale()).sections;
  return (
    <ClosingBand
      art={art}
      eyebrow={nextStep.eyebrow}
      title={nextStep.title}
      body={nextStep.body}
      action={<RouteLink to="/get-started" onNavigate={onNavigate} className="atlas-button">{nextStep.primaryCta}</RouteLink>}
      links={links}
    />
  );
}
