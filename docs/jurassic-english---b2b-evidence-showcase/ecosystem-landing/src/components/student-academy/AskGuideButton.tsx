"use client";

import { openAcademyChat } from "@/lib/openAcademyChat";

/** Phones only: from 768 px up the round chat button of BotUIChat.tsx does this. */
export function AskGuideButton() {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(event) => {
        // Safari does not focus a button on a tap, and the assistant gives the focus back to where it came from.
        event.currentTarget.focus();
        openAcademyChat();
      }}
      className="atlas-closing-link md:hidden"
    >
      Ask our assistant
    </button>
  );
}
