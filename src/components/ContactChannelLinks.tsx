import { channelOrder, contactCopy } from './GlobalContactPanel';

/** The five ways to write to us as plain links, in the panel's own order: the phone menu and the contact page. */
export function ContactChannelLinks({ lang }: { lang: 'en' | 'vi' }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {channelOrder.map((channel) => {
        const { label, button, actions } = contactCopy[lang].channels[channel];
        const action = (actions as { href: string; external?: boolean; download?: boolean }[]).find((item) => !item.download)!;
        return (
          <li key={channel}>
            <a
              href={action.href}
              {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              aria-label={button}
              className="inline-flex min-h-11 items-center rounded-full border border-sb-border bg-white px-4 text-base font-semibold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
            >
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
