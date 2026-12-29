// The Contact button and the assistant between 768 and 1,439 px.
// The page's side margin is only 24 px wide there, so a round button would lie on the first letters of the text. Instead
// they are two slim tabs at the right edge, one above the other, like the index tabs of a book. They stand wholly in the
// margin and cover no word and no button, wherever the visitor stops. From 1,440 px there is room beside the page, and
// both are round buttons again. Below 768 px the phone bar takes their place (MobilePriceBar.tsx).
// Each tab is 24 px wide and 104 px high; the menu offers the same five ways to write as large buttons.
export const EDGE_TAB =
  "max-[1440px]:h-26 max-[1440px]:w-6 max-[1440px]:flex-col max-[1440px]:justify-center max-[1440px]:gap-2 max-[1440px]:rounded-l-xl max-[1440px]:border max-[1440px]:border-r-0 max-[1440px]:border-sb-amber/60 max-[1440px]:bg-sb-forest max-[1440px]:text-white max-[1440px]:hover:bg-sb-amber-deep max-[1440px]:focus-visible:outline-2 max-[1440px]:focus-visible:-outline-offset-3 max-[1440px]:focus-visible:outline-[#E3C98F]";

/** The word on a tab, written from top to bottom. */
export const EDGE_TAB_WORD =
  "max-[1440px]:text-[0.8125rem] max-[1440px]:font-semibold max-[1440px]:leading-none max-[1440px]:[writing-mode:vertical-rl]";
