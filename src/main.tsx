import { createRoot, hydrateRoot } from 'react-dom/client';
import { AppRoot } from './AppRoot';
import { takeOrderToken } from './lib/orderDownload';
import { isPhonicsHoldHost } from './config/phonicsHold';
import './index.css';
// Scoped under .je-testimonials — safe to load globally; only the testimonials
// section consumes it. Imported here (not in the component) so the component
// stays unit-testable under node:test.
import './styles/testimonials.css';
// Floating Zalo button (src/components/ZaloFloat.tsx). Plain CSS, ≤ 2 KB, imported here for the same reason.
import './styles/zalo-float.css';
// Pay-as-you-go pop-up (src/components/PaygPopup.tsx).
import './styles/payg.css';

// Before anything renders or measures the page: the private order token leaves the address bar.
takeOrderToken(window);

// Publication hold: index.css hides the phonics pictures and sample players on the held hosts.
if (isPhonicsHoldHost(window.location.hostname)) document.documentElement.dataset.phonicsHold = '';

const container = document.getElementById('root')!;

// Prerendered routes carry the server-rendered page body inside #root and are
// marked with data-ssr-route (scripts/prerender-route-metadata.mjs). Hydrate
// only when that markup was rendered for THIS pathname: a rewrite can serve
// one route's HTML for another URL (e.g. /pilot/:id → /index.html), and
// non-prerendered/private routes ship a static fallback that React must
// replace, not adopt.
if (container.dataset.ssrRoute === window.location.pathname) {
  hydrateRoot(container, <AppRoot />);
} else {
  createRoot(container).render(<AppRoot />);
}
