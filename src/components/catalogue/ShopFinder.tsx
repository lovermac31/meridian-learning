/**
 * ShopFinder.tsx: the buttons and lists above the shop's grid (28 Dec 2026).
 *
 * It holds no state of the shop: the page owns the filters, because the address does. Ages and levels are always one
 * tap away; the other three filters stand beside them on a desktop and open under "Filters" on a phone. The buttons
 * follow the level buttons on /student-academy/stories: one choice in each row, pressed or not.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Locale } from '../../i18n/locales';
import {
  SHOP_AUDIENCES,
  SHOP_FILTER_VALUES,
  activeFilters,
  shopResults,
  type ShopFilterKey,
  type ShopFilters,
  type ShopSection,
} from '../../lib/shopCatalogue';
import { SHOP_COPY, ageChips, filterLabel, levelChips, type ChipText } from './shopCopy';

/** Links to a kind of product, such as #practice-tests, land here with that kind chosen. */
export const SHOP_FINDER_ID = 'shop-finder';

type Change = (key: ShopFilterKey, value: string | undefined) => void;

function ChipRow({ name, label, all, chips, chosen, onChange }: {
  name: ShopFilterKey; label: string; all: string; chips: { id: string; text: ChipText }[]; chosen: string | undefined; onChange: Change;
}) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="shop-chips" data-shop-filter={name}>
      <span id={labelId} className="shop-finder-label">{label}</span>
      <button type="button" className="shop-chip shop-chip-all" aria-pressed={!chosen} onClick={() => onChange(name, undefined)}>{all}</button>
      {chips.map(({ id, text: [before, short, after] }) => (
        <button
          key={id}
          type="button"
          className="shop-chip"
          aria-pressed={chosen === id}
          data-value={id}
          // A pressed button lets go of its own choice, so a phone row needs no "All" button.
          onClick={() => onChange(name, chosen === id ? undefined : id)}
        >
          {before ? <span className="shop-chip-extra">{before}</span> : null}
          <span>{short}</span>
          {after ? <span className="shop-chip-extra">{after}</span> : null}
        </button>
      ))}
    </div>
  );
}

/** A list whose choices say how many products each would show with the other filters as they are. */
function FilterSelect({ name, locale, filters, sections, onChange }: {
  name: 'type' | 'price'; locale: Locale; filters: ShopFilters; sections: readonly ShopSection[]; onChange: Change;
}) {
  const words = SHOP_COPY[locale];
  return (
    <label className="shop-select">
      <span className="shop-finder-label">{words.groups[name]}</span>
      <select className="border-sb-field" value={filters[name] ?? ''} onChange={(event) => onChange(name, event.target.value || undefined)} data-shop-filter={name}>
        <option value="">{words.all[name]}</option>
        {SHOP_FILTER_VALUES[name].map((value) => (
          <option key={value} value={value}>{`${filterLabel(name, value, locale)} · ${shopResults(sections, { ...filters, [name]: value }).length}`}</option>
        ))}
      </select>
    </label>
  );
}

export function ShopFinder({ locale, sections, filters, status, found, onChange, onClear, onShowResults }: {
  locale: Locale;
  sections: readonly ShopSection[];
  filters: ShopFilters;
  /** The result line, read out when it changes. */
  status: string;
  /** How many products the filters find. */
  found: number;
  onChange: Change;
  onClear: () => void;
  onShowResults: () => void;
}) {
  const words = SHOP_COPY[locale];
  const [open, setOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const active = activeFilters(filters);
  const folded = active.filter((key) => key !== 'age' && key !== 'level').length;
  // The button that removes a filter goes away with it, so the focus moves to the result line first.
  const drop = (change: () => void) => {
    line.current?.focus({ preventScroll: true });
    change();
  };

  // A shared link can arrive with a level chosen: bring its button into the row's view. Only the row moves, not the page.
  useEffect(() => {
    const row = scroller.current;
    const chip = row?.querySelector<HTMLElement>('.shop-chip:not(.shop-chip-all)[aria-pressed="true"]');
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    const left = chip.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
    if (left < row.scrollLeft || left + chip.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = left - 16;
  }, [filters.age, filters.level]);

  return (
    <section
      id={SHOP_FINDER_ID}
      className="shop-finder"
      aria-label={words.finder}
      data-shop-finder=""
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        toggle.current?.focus();
      }}
    >
      <div className="shop-finder-quick">
        <button ref={toggle} type="button" className="shop-filters-toggle" aria-expanded={open} aria-controls="shop-filters" onClick={() => setOpen((value) => !value)}>
          <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
          {words.filters}
          {folded ? <span className="shop-filters-count">{folded}</span> : null}
        </button>
        <div ref={scroller} className="shop-finder-scroll">
          <ChipRow name="age" label={words.groups.age} all={words.all.age} chips={ageChips(locale)} chosen={filters.age} onChange={onChange} />
          <ChipRow name="level" label={words.groups.level} all={words.all.level} chips={levelChips(locale)} chosen={filters.level} onChange={onChange} />
        </div>
      </div>
      <div id="shop-filters" className={`shop-filters${open ? ' is-open' : ''}`}>
        <ChipRow
          name="for"
          label={words.groups.for}
          all={words.all.for}
          chips={SHOP_AUDIENCES.map((id) => ({ id, text: ['', words.audiences[id], ''] as ChipText }))}
          chosen={filters.for}
          onChange={onChange}
        />
        <FilterSelect name="type" locale={locale} filters={filters} sections={sections} onChange={onChange} />
        <FilterSelect name="price" locale={locale} filters={filters} sections={sections} onChange={onChange} />
        <button type="button" className="shop-button shop-filters-done" onClick={() => { setOpen(false); onShowResults(); }}>{words.showProducts(found)}</button>
      </div>
      <p ref={line} tabIndex={-1} className="shop-count" role="status" data-products-count={found}>{status}</p>
      {active.length ? (
        <div className="shop-active" data-shop-active="">
          {active.map((key) => {
            const label = filterLabel(key, filters[key]!, locale);
            return (
              <button key={key} type="button" className="shop-active-chip" aria-label={words.remove(label)} onClick={() => drop(() => onChange(key, undefined))} data-remove-filter={key}>
                {label} <X aria-hidden="true" className="h-4 w-4" />
              </button>
            );
          })}
          <button type="button" className="shop-clear" onClick={() => drop(onClear)} data-shop-clear="">{words.clear}</button>
        </div>
      ) : null}
    </section>
  );
}
