import { useEffect } from 'react';
import { trackPromo } from '../lib/analytics';
import { mountPayg } from '../lib/payg';
import { PAYG } from '../lib/paygConfig';

/** Pay-as-you-go pop-up. Inert until src/lib/paygConfig.ts has a start and end. */
export function PaygPopup({ locale, pathname }: { locale: string; pathname: string }) {
  useEffect(() => {
    return mountPayg(PAYG, locale, (action, lang, method) => trackPromo(action, PAYG.id, lang, method));
  }, [locale, pathname]);
  return null;
}
