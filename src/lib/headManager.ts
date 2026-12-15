import type { JsonLd } from './structuredData';

type HeadMetadata = {
  htmlLang: string;
  title: string;
  description: string;
  canonical?: string;
  robots?: string;
  alternates?: Array<{ hrefLang: string; href: string }>;
  og?: {
    title: string;
    description: string;
    url: string;
    image: string;
    imageWidth?: number;
    imageHeight?: number;
    imageAlt: string;
    type: string;
    siteName: string;
    locale?: string;
  };
  twitter?: {
    card: string;
    title: string;
    description: string;
    image: string;
  };
  jsonLd?: JsonLd[];
};

const CONTROLLED_ATTRIBUTE = 'data-seo-controlled';
const JSON_LD_SELECTOR = 'script[type="application/ld+json"][data-seo-controlled="json-ld"]';
// Build-time prerender (scripts/prerender-route-metadata.mjs) writes the same blocks with this
// marker. Remove them on hydration too, or the rendered DOM holds two copies of every block
// (duplicate Product "brand" in Search Console, JE-MERCHANT-MANGO-L2-20261215).
const PRERENDERED_JSON_LD_SELECTOR = 'script[type="application/ld+json"][data-prerendered-route="true"]';
const ALTERNATE_SELECTOR = 'link[rel="alternate"][data-seo-controlled="alternate"]';

function upsertMetaByName(name: string, content?: string) {
  const selector = `meta[name="${name}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!content) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('meta');
    element.name = name;
    document.head.appendChild(element);
  }

  element.setAttribute(CONTROLLED_ATTRIBUTE, 'true');
  element.content = content;
}

function upsertMetaByProperty(property: string, content?: string) {
  const selector = `meta[property="${property}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!content) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }

  element.setAttribute(CONTROLLED_ATTRIBUTE, 'true');
  element.content = content;
}

function upsertCanonical(href?: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!href) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }

  element.setAttribute(CONTROLLED_ATTRIBUTE, 'true');
  element.href = href;
}

function replaceAlternateLinks(alternates: Array<{ hrefLang: string; href: string }> = []) {
  document.head.querySelectorAll(ALTERNATE_SELECTOR).forEach((element) => element.remove());

  for (const alternate of alternates) {
    const element = document.createElement('link');
    element.rel = 'alternate';
    element.hreflang = alternate.hrefLang;
    element.href = alternate.href;
    element.setAttribute(CONTROLLED_ATTRIBUTE, 'alternate');
    document.head.appendChild(element);
  }
}

function replaceJsonLd(blocks: JsonLd[] = []) {
  document.head.querySelectorAll(JSON_LD_SELECTOR).forEach((element) => element.remove());
  document.head.querySelectorAll(PRERENDERED_JSON_LD_SELECTOR).forEach((element) => element.remove());

  for (const block of blocks) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(CONTROLLED_ATTRIBUTE, 'json-ld');
    script.textContent = JSON.stringify(block);
    document.head.appendChild(script);
  }
}

export function applyHeadMetadata(metadata: HeadMetadata) {
  document.documentElement.lang = metadata.htmlLang;
  document.documentElement.dir = metadata.htmlLang === 'ar' || metadata.htmlLang === 'ur' ? 'rtl' : '';
  document.title = metadata.title;

  upsertMetaByName('description', metadata.description);
  upsertMetaByName('robots', metadata.robots);

  upsertCanonical(metadata.canonical);
  replaceAlternateLinks(metadata.alternates);

  upsertMetaByProperty('og:title', metadata.og?.title);
  upsertMetaByProperty('og:description', metadata.og?.description);
  upsertMetaByProperty('og:url', metadata.og?.url);
  upsertMetaByProperty('og:image', metadata.og?.image);
  upsertMetaByProperty('og:image:alt', metadata.og?.imageAlt);
  upsertMetaByProperty(
    'og:image:width',
    metadata.og?.imageWidth ? String(metadata.og.imageWidth) : undefined,
  );
  upsertMetaByProperty(
    'og:image:height',
    metadata.og?.imageHeight ? String(metadata.og.imageHeight) : undefined,
  );
  upsertMetaByProperty('og:type', metadata.og?.type);
  upsertMetaByProperty('og:site_name', metadata.og?.siteName);
  upsertMetaByProperty('og:locale', metadata.og?.locale);

  upsertMetaByName('twitter:card', metadata.twitter?.card);
  upsertMetaByName('twitter:title', metadata.twitter?.title);
  upsertMetaByName('twitter:description', metadata.twitter?.description);
  upsertMetaByName('twitter:image', metadata.twitter?.image);

  replaceJsonLd(metadata.jsonLd);
}
