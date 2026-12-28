"use client";

import { channelOrder, contactCopy } from "./GlobalContactPanel";
import type { HeaderLang } from "./headerProducts";

/** The five ways to write to us as plain links, as in the main site's phone menu. On wide screens (no menu) the round Contact button lists them. */
export function ContactChannelLinks({ lang }: { lang: HeaderLang }) {
  const copy = contactCopy[lang];
  return (
    <nav aria-label={copy.nav} data-testid="menu-contact" className="border-t border-sb-border pt-3">
      <p className="text-base font-bold text-sb-forest">{copy.launcher}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {channelOrder.map((channel) => {
          const { label, button, actions } = copy.channels[channel];
          const action = (actions as { href: string; external?: boolean; download?: boolean }[]).find((item) => !item.download)!;
          return (
            <li key={channel}>
              <a
                href={action.href}
                {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-label={button}
                className="inline-flex min-h-11 items-center rounded-full border border-sb-border bg-white px-4 text-base font-semibold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep"
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
