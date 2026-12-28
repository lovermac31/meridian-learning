import { useState, useEffect, useRef } from 'react';
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';
import { useRegionOptions } from '../lib/regionOptions';

type Props = {
  id: string;
  label: string;
  locale: string;
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  className?: string;
  inputClassName?: string;
  selectClassName?: string;
  placeholder?: string;
  describedBy?: string;
  invalid?: boolean;
};

const DEFAULT_COUNTRY: CountryCode = 'VN';

/** One accessible country selector for every JE form that collects a phone number. */
export function PhoneNumberField({ id, label, locale, name, value, onChange, required, className = '', inputClassName = '', selectClassName = '', placeholder, describedBy, invalid }: Props) {
  const controlled = value !== undefined;
  const [internalValue, setInternalValue] = useState('');
  const [draft, setDraft] = useState('');
  const currentValue = controlled ? value : internalValue;
  const parsed = currentValue ? parsePhoneNumberFromString(currentValue) : undefined;
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(parsed?.country ?? DEFAULT_COUNTRY);
  const countries = useRegionOptions(locale, selectedCountry);
  // The list has about 240 countries. Until someone reaches for it, the box holds only the chosen one, so a page's text is its own.
  const [listOpen, setListOpen] = useState(false);
  const openList = () => setListOpen(true);
  // A touch anywhere in the form fills it too, so the list is complete before the box opens (a screen reader opens it without a touch).
  const countryBox = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const form = countryBox.current?.form;
    const fill = () => setListOpen(true);
    form?.addEventListener('focusin', fill, { once: true });
    return () => form?.removeEventListener('focusin', fill);
  }, []);
  const choices = listOpen ? countries : countries.filter(({ country }) => country === selectedCountry);
  const displayValue = draft || parsed?.nationalNumber || currentValue.replace(/^\+\d+/, '');
  const update = (raw: string, country = selectedCountry) => {
    const trimmed = raw.trim();
    const number = trimmed.startsWith('+')
      ? parsePhoneNumberFromString(trimmed)
      : parsePhoneNumberFromString(trimmed, country);
    const next = !trimmed ? '' : number?.number ?? `+${getCountryCallingCode(country)}${trimmed.replace(/\D/g, '')}`;
    if (!controlled) setInternalValue(next);
    onChange?.(next);
    if (number?.country) setSelectedCountry(number.country);
  };
  return <div className={className}>
    <label htmlFor={`${id}-country`} className="sr-only">{locale.startsWith('vi') ? `Quốc gia cho ${label}` : `Country for ${label}`}</label>
    <label htmlFor={id} className="sr-only">{label}</label>
    <div className="flex min-h-12 w-full overflow-hidden rounded-xl border border-sb-field bg-white focus-within:ring-2 focus-within:ring-sb-amber">
      <select ref={countryBox} id={`${id}-country`} aria-label={locale.startsWith('vi') ? `Mã quốc gia cho ${label}` : `Country code for ${label}`} className={`max-w-[48%] shrink-0 border-r border-sb-field bg-sb-cream px-2 text-sm text-sb-ink focus-visible:outline-none ${selectClassName}`} value={selectedCountry} onPointerEnter={openList} onPointerDown={openList} onTouchStart={openList} onFocus={openList} onChange={(event) => {
        const country = event.target.value as CountryCode;
        setSelectedCountry(country);
        const national = draft || parsed?.nationalNumber || displayValue;
        setDraft('');
        update(national, country);
      }}>
        {choices.map(({ country, name, callingCode }) => <option key={country} value={country}>{name} (+{callingCode})</option>)}
      </select>
      <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" className={`min-w-0 flex-1 bg-white px-3 py-2 text-base text-sb-ink focus-visible:outline-none ${inputClassName}`} value={displayValue} onChange={(event) => { setDraft(event.target.value); update(event.target.value); }} placeholder={placeholder} required={required} aria-invalid={invalid || undefined} aria-describedby={describedBy} />
    </div>
    {!controlled && name ? <input type="hidden" name={name} value={currentValue} /> : null}
  </div>;
}
