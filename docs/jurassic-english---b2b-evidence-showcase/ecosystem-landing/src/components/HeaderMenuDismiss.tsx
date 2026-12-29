"use client";

import { useEffect } from "react";

// The header menu is a server-rendered <details>. This adds the keyboard and
// pointer dismissal a menu needs (EXEC-02 C1): Escape closes it and returns
// focus to the toggle; a tap or click outside closes it, and so does the
// keyboard when it moves on to the page behind the open menu.
export function HeaderMenuDismiss() {
  useEffect(() => {
    const menu = () => document.querySelector<HTMLDetailsElement>("details[data-site-menu]");
    const onKey = (event: KeyboardEvent) => {
      const el = menu();
      if (event.key !== "Escape" || !el?.open) return;
      el.open = false;
      el.querySelector("summary")?.focus();
    };
    const onLeave = (event: Event) => {
      const el = menu();
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onLeave);
    document.addEventListener("focusin", onLeave);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onLeave);
      document.removeEventListener("focusin", onLeave);
    };
  }, []);
  return null;
}
