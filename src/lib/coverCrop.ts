/**
 * Where to look in a square product picture when a card shows it as a wide 8:5 scene. The two starter-book pictures carry
 * a Jurassic English logo that the square already cuts through, so those cards show the story scene below it; the
 * workbook packs keep their top part, which leaves out the count printed at the foot of the picture.
 */
const FOCUS: Record<string, string> = {
  'mango-l2': 'object-[50%_29%]',
  'rr-l1-wind-sun-yellow-coat': 'object-[50%_53%]',
};
export const coverFocus = (productId: string): string => FOCUS[productId] ?? 'object-top';
