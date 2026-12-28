/**
 * The story pictures a drawn book cover may show, by the book's exact English title (src/i18n/content/products.ts).
 *
 * All of them were public before they came here: the academy's story covers, the shop's own pictures and the sample
 * pages that visitors can already open. A title that is not in this list gets a cloth cover with its number, so to take
 * a picture down, delete its line. Files: /images/stories/<id>-400.webp, 400 px wide.
 */
export type StoryPicture = {
  id: string;
  height: number;
  /** The part that must stay in the arched window. */
  focus?: string;
};

export const STORY_PICTURE_WIDTH = 400;

export const STORY_PICTURES: Readonly<Record<string, StoryPicture>> = {
  // Level 1
  'Mina and the Midnight Drum': { id: 'mina-and-the-midnight-drum', height: 267, focus: '58% 50%' },
  'The Lantern With Two Handles': { id: 'the-lantern-with-two-handles', height: 267 },
  'Kim and the Thunder Inside': { id: 'kim-and-the-thunder-inside', height: 267 },
  'The Song Across the Lake': { id: 'the-song-across-the-lake', height: 303 },
  'The Wind, the Sun and the Yellow Coat': { id: 'the-wind-the-sun-and-the-yellow-coat', height: 289, focus: '50% 100%' },
  // Level 2
  'The Bell That Rang Too Early': { id: 'the-bell-that-rang-too-early', height: 267 },
  'The Rain on Platform Seven': { id: 'the-rain-on-platform-seven', height: 267 },
  'The River Promise': { id: 'the-river-promise', height: 303 },
  // Level 3
  'The Song They Took Out': { id: 'the-song-they-took-out', height: 336, focus: '0% 60%' },
  'The Last Seat on the Night Ferry': { id: 'the-last-seat-on-the-night-ferry', height: 267 },
  'Kit and the Invisible Line': { id: 'kit-and-the-invisible-line', height: 303 },
  'The Unsent Weather Report': { id: 'the-unsent-weather-report', height: 267, focus: '30% 50%' },
  // Level 4
  'The Bridge Committee': { id: 'the-bridge-committee', height: 267 },
  'The Night Rota': { id: 'the-night-rota', height: 303 },
  'The Missing Column': { id: 'the-missing-column', height: 267 },
  // Level 5
  'A Box Called Other': { id: 'a-box-called-other', height: 267 },
  'The Names on the Tarpaulin': { id: 'the-names-on-the-tarpaulin', height: 303 },
  'The Map Beneath the Map': { id: 'the-map-beneath-the-map', height: 267 },
};
