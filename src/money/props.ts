/** Applies the two-currency rule to the props of a host element, identically on the server and in the browser. */
import { addSecondCurrency, DOLLARS_ONLY, type Options } from './currency';

const SKIP = new Set(['script', 'style', 'textarea', 'code']);
/**
 * The product a price belongs to, so its approved US$ figure is used and not a converted one. `data-money-for` names it
 * outright; the others already carry the id of the product they sell. An element that holds a price needs its own: a
 * child does not inherit it.
 */
const ATTRS = ['aria-label', 'title', 'alt', 'placeholder', 'content'] as const;
const PRODUCT_ATTRS = ['data-money-for', 'data-price', 'data-paypal-link', 'data-buy-now', 'data-audience-price', 'data-audience-also'] as const;
type Props = Record<string, unknown>;

function children(value: unknown, options: Options): unknown {
  if (typeof value === 'string') return addSecondCurrency(value, options);
  if (!Array.isArray(value)) return value;
  // Join neighbouring text first, so "{amount}₫" is read as one price.
  const out: unknown[] = [];
  let run: (string | number)[] = [];
  let changed = false;
  const flush = () => {
    if (!run.length) return;
    const joined = run.join('');
    const next = addSecondCurrency(joined, options);
    if (next !== joined) { out.push(next); changed = true; } else out.push(...run);
    run = [];
  };
  for (const item of value) {
    if (typeof item === 'string' || typeof item === 'number') { run.push(item); continue; }
    flush();
    out.push(item);
  }
  flush();
  return changed ? out : value;
}

export function money(type: unknown, props: Props): Props {
  if (typeof type !== 'string' || SKIP.has(type) || !props || DOLLARS_ONLY in props) return props;
  // The product a price belongs to: its US$ figure is then the one PayPal charges, not a converted estimate.
  const id = PRODUCT_ATTRS.map((key) => props[key]).find((value) => typeof value === 'string');
  const options: Options = { productId: id as string | undefined };
  let next = props;
  const set = (key: string, value: unknown) => {
    if (value === props[key]) return;
    if (next === props) next = { ...props };
    next[key] = value;
  };
  if ('children' in props) set('children', children(props.children, options));
  for (const key of ATTRS) if (typeof props[key] === 'string') set(key, addSecondCurrency(props[key] as string, options));
  const inner = props.dangerouslySetInnerHTML as { __html: string } | undefined;
  if (inner) {
    const html = addSecondCurrency(inner.__html, options);
    if (html !== inner.__html) set('dangerouslySetInnerHTML', { __html: html });
  }
  return next;
}
