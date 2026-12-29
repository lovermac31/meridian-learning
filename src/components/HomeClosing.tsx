import { homeAtlas, STORIES_HREF } from '../i18n/content/homeAtlas';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { ClosingBand } from './ClosingBand';

/** The last words of the home page: for a parent who has read everything and has not chosen yet, one free story. */
export function HomeClosing() {
  const locale = getCurrentLocale();
  const { finder, shelf, short } = homeAtlas[locale];
  return (
    <ClosingBand
      art="world-cloudpeak"
      title={finder.unsure}
      body={short}
      action={<a className="atlas-button" href={STORIES_HREF[locale]}>{finder.story}</a>}
      links={<a className="atlas-closing-link" href={getLocalizedHref('/products', locale)}>{shelf.all}</a>}
    />
  );
}
