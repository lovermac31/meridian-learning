/**
 * How a plain link inside a page opens the academy's assistant (src/components/BotUIChat.tsx). On phones the round chat
 * button is gone: one calm bar stands at the bottom instead (design review, 28 Dec 2026, AR-10), so the page has the way in.
 */
export const OPEN_ACADEMY_CHAT = "academy-chat:open";

export function openAcademyChat() {
  window.dispatchEvent(new Event(OPEN_ACADEMY_CHAT));
}
