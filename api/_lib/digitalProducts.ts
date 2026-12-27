import type { DigitalProduct } from './digitalDelivery.js';

/** The customer portal's private masters. Read only here: never change or delete a file these paths name. */
const MASTERS = 'je-product-masters';

/** Every other product sold as files. Without `bucket`, the file is in je-digital-orders. A path used twice is one file in two products. */
export const FILE_PRODUCTS: readonly DigitalProduct[] = [
  { id: 'printable-pack', prefix: 'PR03', amount: 149_000, title: 'Printable Storybook Pack, Level 1', files: [
    { label: 'Printable Storybook Pack, Level 1', path: 'printable-pack/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Printable-Storybook-Pack-Level-1.pdf' },
  ] },
  { id: 'parent-pack-l1', prefix: 'PR04', amount: 249_000, title: 'Parent Home Reading Pack, Level 1', files: [
    { label: 'Parent Home Reading Pack, Level 1', path: 'pr04/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-Parent-Home-Reading-Pack-Level-1.pdf' },
  ] },
  { id: 'parent-pack-l2', prefix: 'PR05', amount: 249_000, title: 'Parent Home Reading Pack, Level 2', files: [
    { label: 'Parent Home Reading Pack, Level 2', path: 'pr05/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-Parent-Home-Reading-Pack-Level-2.pdf' },
  ] },
  { id: 'parent-pack-l3', prefix: 'PR06', amount: 249_000, title: 'Parent Home Reading Pack, Level 3', files: [
    { label: 'Parent Home Reading Pack, Level 3', path: 'pr06/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-Parent-Home-Reading-Pack-Level-3.pdf' },
  ] },
  { id: 'holiday-reading-challenge', prefix: 'PR07', amount: 149_000, title: 'Holiday Reading Challenge, Levels 1–2', files: [
    { label: 'Holiday Reading Challenge, Levels 1–2', path: 'pr07/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-Holiday-Reading-Challenge.pdf' },
  ] },
  { id: 'teacher-pack-l1', prefix: 'PR08', amount: 690_000, title: 'Level 1 Teacher Pack', files: [
    { label: 'Level 1 Teacher Pack', path: 'teacher-pack/v6/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-1.pdf' },
    { label: 'Teacher Book: Mina and the Midnight Drum', path: 'teacher-pack/v4/tb-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Mina-and-the-Midnight-Drum.pdf' },
    { label: 'Teacher Book: The Lantern with Two Handles', path: 'teacher-pack/v4/tb-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-The-Lantern-with-Two-Handles.pdf' },
    { label: 'Teacher Book: Lina and the Orchard Map', path: 'teacher-pack/v5/tb-11.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Lina-and-the-Orchard-Map.pdf' },
    { label: 'Teacher Book: Kim and the Thunder Inside', path: 'teacher-pack/v4/tb-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Kim-and-the-Thunder-Inside.pdf' },
    { label: 'Teacher Book: The Song Across the Lake', path: 'teacher-pack/v4/tb-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-The-Song-Across-the-Lake.pdf' },
    { label: 'Teacher Book: Not Now, Rosa!', path: 'teacher-pack/v4/tb-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Not-Now-Rosa.pdf' },
    { label: 'Teacher Book: Ivy and the Big Umbrella', path: 'teacher-pack/v5/tb-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Ivy-and-the-Big-Umbrella.pdf' },
    { label: 'Teacher Book: Tess Tells Tales', path: 'teacher-pack/v4/tb-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Tess-Tells-Tales.pdf' },
    { label: 'Teacher Book: Skip and the Red Roof', path: 'teacher-pack/v4/tb-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Skip-and-the-Red-Roof.pdf' },
    { label: 'Teacher Book: The Wind the Sun and the Yellow Coat', path: 'teacher-pack/v4/tb-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-The-Wind-the-Sun-and-the-Yellow-Coat.pdf' },
    { label: 'Teacher Book: Grandpa’s Sunflowers', path: 'teacher-pack/v4/tb-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Teacher-Book-Grandpas-Sunflowers.pdf' },
  ] },
  { id: 'teacher-pack-l2', prefix: 'PR09', amount: 690_000, title: 'Level 2 Teacher Pack', files: [
    { label: 'Level 2 Teacher Pack', path: 'teacher-pack-l2/v5/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-2.pdf' },
    { label: 'Teacher Book: The Bell That Rang Too Early', path: 'teacher-pack-l2/v3/tb-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Bell-That-Rang-Too-Early.pdf' },
    { label: 'Teacher Book: The Rain on Platform Seven', path: 'teacher-pack-l2/v3/tb-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Rain-on-Platform-Seven.pdf' },
    { label: 'Teacher Book: The River Promise', path: 'teacher-pack-l2/v5/tb-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-River-Promise.pdf' },
    { label: 'Teacher Book: The New Boy and the Night Sky', path: 'teacher-pack-l2/v3/tb-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-New-Boy-and-the-Night-Sky.pdf' },
    { label: 'Teacher Book: The Paper Bird Shop', path: 'teacher-pack-l2/v3/tb-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Paper-Bird-Shop.pdf' },
    { label: 'Teacher Book: The Torch on the Harbour Wall', path: 'teacher-pack-l2/v3/tb-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Torch-on-the-Harbour-Wall.pdf' },
    { label: 'Teacher Book: The Kingdom behind the Bamboo', path: 'teacher-pack-l2/v5/tb-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Kingdom-behind-the-Bamboo.pdf' },
    { label: 'Teacher Book: Nia’s New Word', path: 'teacher-pack-l2/v3/tb-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-Nias-New-Word.pdf' },
    { label: 'Teacher Book: The Golden Fig', path: 'teacher-pack-l2/v5/tb-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Teacher-Book-The-Golden-Fig.pdf' },
  ] },
  { id: 'teacher-pack-l3', prefix: 'PR0A', amount: 690_000, title: 'Level 3 Teacher Pack', files: [
    { label: 'Level 3 Teacher Pack', path: 'teacher-pack-l3/v5/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-3.pdf' },
    { label: 'Teacher Book: The Song They Took Out', path: 'teacher-pack-l3/v3/tb-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Song-They-Took-Out.pdf' },
    { label: 'Teacher Book: The Last Clue on Lantern Street', path: 'teacher-pack-l3/v5/tb-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Last-Clue-on-Lantern-Street.pdf' },
    { label: 'Teacher Book: The Last Seat on the Night Ferry', path: 'teacher-pack-l3/v3/tb-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Last-Seat-on-the-Night-Ferry.pdf' },
    { label: 'Teacher Book: Kit and the Invisible Line', path: 'teacher-pack-l3/v3/tb-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-Kit-and-the-Invisible-Line.pdf' },
    { label: 'Teacher Book: The Unsent Weather Report', path: 'teacher-pack-l3/v3/tb-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Unsent-Weather-Report.pdf' },
    { label: 'Teacher Book: Mai and the Season of Seeds', path: 'teacher-pack-l3/v3/tb-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-Mai-and-the-Season-of-Seeds.pdf' },
    { label: 'Teacher Book: The Voice in Maya’s Tablet', path: 'teacher-pack-l3/v3/tb-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Voice-in-Mayas-Tablet.pdf' },
    { label: 'Teacher Book: The Honest Scale', path: 'teacher-pack-l3/v3/tb-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Honest-Scale.pdf' },
    { label: 'Teacher Book: The Captain of the Old Van', path: 'teacher-pack-l3/v5/tb-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-The-Captain-of-the-Old-Van.pdf' },
    { label: 'Teacher Book: Leo and the Paper Theatre', path: 'teacher-pack-l3/v5/tb-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Teacher-Book-Leo-and-the-Paper-Theatre.pdf' },
  ] },
  { id: 'teacher-pack-l4', prefix: 'PR0B', amount: 690_000, title: 'Level 4 Teacher Pack', files: [
    { label: 'Level 4 Teacher Pack', path: 'teacher-pack-l4/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-4.pdf' },
    { label: 'Teacher Book: The Bridge Committee', path: 'teacher-pack-l4/v3/tb-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Bridge-Committee.pdf' },
    { label: 'Teacher Book: The Night Rota', path: 'teacher-pack-l4/v3/tb-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Night-Rota.pdf' },
    { label: 'Teacher Book: The Reservoir Tokens', path: 'teacher-pack-l4/v3/tb-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Reservoir-Tokens.pdf' },
    { label: 'Teacher Book: The Coat between Us', path: 'teacher-pack-l4/v3/tb-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Coat-between-Us.pdf' },
    { label: 'Teacher Book: The Missing Column', path: 'teacher-pack-l4/v3/tb-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Missing-Column.pdf' },
    { label: 'Teacher Book: The Glass Orchard', path: 'teacher-pack-l4/v3/tb-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Glass-Orchard.pdf' },
    { label: 'Teacher Book: A Different Beat', path: 'teacher-pack-l4/v3/tb-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-A-Different-Beat.pdf' },
    { label: 'Teacher Book: Beyond the Blue Markers', path: 'teacher-pack-l4/v3/tb-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-Beyond-the-Blue-Markers.pdf' },
    { label: 'Teacher Book: Where the Reeds Bend', path: 'teacher-pack-l4/v3/tb-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-Where-the-Reeds-Bend.pdf' },
    { label: 'Teacher Book: The Roof of Small Things', path: 'teacher-pack-l4/v3/tb-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Teacher-Book-The-Roof-of-Small-Things.pdf' },
  ] },
  { id: 'teacher-pack-l5', prefix: 'PR0C', amount: 690_000, title: 'Level 5 Teacher Pack', files: [
    { label: 'Level 5 Teacher Pack', path: 'teacher-pack-l5/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-5.pdf' },
    { label: 'Teacher Book: A Box Called Other', path: 'teacher-pack-l5/v3/tb-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-A-Box-Called-Other.pdf' },
    { label: 'Teacher Book: The Heron Stamp', path: 'teacher-pack-l5/v3/tb-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Heron-Stamp.pdf' },
    { label: 'Teacher Book: The Names on the Tarpaulin', path: 'teacher-pack-l5/v3/tb-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Names-on-the-Tarpaulin.pdf' },
    { label: 'Teacher Book: The Workshop Without Windows', path: 'teacher-pack-l5/v3/tb-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Workshop-Without-Windows.pdf' },
    { label: 'Teacher Book: A Proof of Her Own', path: 'teacher-pack-l5/v3/tb-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-A-Proof-of-Her-Own.pdf' },
    { label: 'Teacher Book: Permission to Repair', path: 'teacher-pack-l5/v3/tb-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-Permission-to-Repair.pdf' },
    { label: 'Teacher Book: The Credit We Owed', path: 'teacher-pack-l5/v3/tb-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Credit-We-Owed.pdf' },
    { label: 'Teacher Book: Two Accounts of the Crossing', path: 'teacher-pack-l5/v3/tb-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-Two-Accounts-of-the-Crossing.pdf' },
    { label: 'Teacher Book: The Jacket with Two Linings', path: 'teacher-pack-l5/v3/tb-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Jacket-with-Two-Linings.pdf' },
    { label: 'Teacher Book: The Map beneath the Map', path: 'teacher-pack-l5/v3/tb-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Teacher-Book-The-Map-beneath-the-Map.pdf' },
  ] },
  { id: 'teacher-bundle', prefix: 'PR0D', amount: 2_900_000, title: 'Complete Teacher Bundle, Levels 1–5', files: [
    { label: 'Level 1 Teacher Pack', path: 'teacher-pack/v6/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-1.pdf' },
    { label: 'Level 1 Teacher Books (11 in one file)', path: 'pr0d/2026-12-24/teacher-books-l1.pdf', downloadName: 'Jurassic-Learning-Teacher-Books-Level-1.pdf' },
    { label: 'Level 2 Teacher Pack', path: 'teacher-pack-l2/v5/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-2.pdf' },
    { label: 'Level 2 Teacher Books (9 in one file)', path: 'pr0d/2026-12-24/teacher-books-l2.pdf', downloadName: 'Jurassic-Learning-Teacher-Books-Level-2.pdf' },
    { label: 'Level 3 Teacher Pack', path: 'teacher-pack-l3/v5/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-3.pdf' },
    { label: 'Level 3 Teacher Books (10 in one file)', path: 'pr0d/2026-12-24/teacher-books-l3.pdf', downloadName: 'Jurassic-Learning-Teacher-Books-Level-3.pdf' },
    { label: 'Level 4 Teacher Pack', path: 'teacher-pack-l4/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-4.pdf' },
    { label: 'Level 4 Teacher Books (10 in one file)', path: 'pr0d/2026-12-24/teacher-books-l4.pdf', downloadName: 'Jurassic-Learning-Teacher-Books-Level-4.pdf' },
    { label: 'Level 5 Teacher Pack', path: 'teacher-pack-l5/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Pack-Level-5.pdf' },
    { label: 'Level 5 Teacher Books (10 in one file)', path: 'pr0d/2026-12-24/teacher-books-l5.pdf', downloadName: 'Jurassic-Learning-Teacher-Books-Level-5.pdf' },
  ] },
  { id: 'student-workbook-l1', prefix: 'PR0E', amount: 190_000, title: 'Level 1 Student Workbook', files: [
    { label: 'Level 1 Student Workbook', path: 'student-workbook-l1/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Student-Workbook-Level-1.pdf' },
  ] },
  { id: 'student-workbook-l2', prefix: 'PR0F', amount: 190_000, title: 'Level 2 Student Workbook', files: [
    { label: 'Level 2 Student Workbook', path: 'student-workbook-l2/v4/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Student-Workbook-Level-2.pdf' },
  ] },
  { id: 'student-workbook-l3', prefix: 'PR0G', amount: 190_000, title: 'Level 3 Student Workbook', files: [
    { label: 'Level 3 Student Workbook', path: 'student-workbook-l3/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Student-Workbook-Level-3.pdf' },
  ] },
  { id: 'student-workbook-l4', prefix: 'PR0H', amount: 190_000, title: 'Level 4 Student Workbook', files: [
    { label: 'Level 4 Student Workbook', path: 'student-workbook-l4/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Student-Workbook-Level-4.pdf' },
  ] },
  { id: 'student-workbook-l5', prefix: 'PR0I', amount: 190_000, title: 'Level 5 Student Workbook', files: [
    { label: 'Level 5 Student Workbook', path: 'student-workbook-l5/v2/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Student-Workbook-Level-5.pdf' },
  ] },
  { id: 'word-fossil-flashcards-l1', prefix: 'PR0J', amount: 190_000, title: 'Word Fossil Flashcards, Level 1', files: [
    { label: 'Word Fossil Flashcards, Level 1', path: 'pr0j/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-Word-Fossil-Flashcards-Level-1.pdf' },
  ] },
  { id: 'thinking-cycle-set', prefix: 'PR0K', amount: 490_000, title: 'Thinking Cycle Manual Set', files: [
    { label: 'Thinking Cycle Manual Set', path: 'thinking-cycle-set/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Thinking-Cycle-Manual-Set.pdf' },
  ] },
  { id: 'thinking-cycle-posters', prefix: 'PR0L', amount: 149_000, title: 'Thinking Cycle Classroom Posters', files: [
    { label: 'A3 posters for printing', path: 'pr0l/2026-12-24/a3.pdf', downloadName: 'Jurassic-Learning-Thinking-Cycle-Posters-A3.pdf' },
    { label: 'Guide with A4 posters', path: 'pr0l/2026-12-24/guide.pdf', downloadName: 'Jurassic-Learning-Thinking-Cycle-Posters-Guide.pdf' },
  ] },
  { id: 'reasoning-assessment-kit', prefix: 'PR0M', amount: 390_000, title: 'Reasoning Assessment Kit, Levels 1–5', files: [
    { label: 'Reasoning Assessment Kit, Levels 1–5', path: 'reasoning-assessment-kit/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Reasoning-Assessment-Kit.pdf' },
  ] },
  { id: 'teacher-training-course', prefix: 'PR0O', amount: 1_490_000, title: 'Teacher Training Course (train-the-trainer)', files: [
    { label: 'Teacher Training Course (train-the-trainer)', path: 'teacher-training-course/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Teacher-Training-Course.pdf' },
  ] },
  { id: 'pilot-class-kit', prefix: 'PR0P', amount: 690_000, title: 'Pilot Class Launch Kit', files: [
    { label: 'Pilot Class Launch Kit', path: 'pilot-class-kit/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Pilot-Class-Launch-Kit.pdf' },
  ] },
  { id: 'curriculum-overview', prefix: 'PR0Q', amount: 290_000, title: 'Curriculum Overview for Schools, Levels 1–5', files: [
    { label: 'Curriculum Overview for Schools, Levels 1–5', path: 'curriculum-overview/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-Curriculum-Overview.pdf' },
  ] },
  { id: 'story-workbooks-l1', prefix: 'PR0Z', amount: 290_000, title: 'Storybook Workbooks, Level 1', files: [
    { label: 'Mina and the Midnight Drum', path: 'story-workbooks-l1/v3/book-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Mina-and-the-Midnight-Drum-Workbook.pdf' },
    { label: 'The Lantern with Two Handles', path: 'story-workbooks-l1/v3/book-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-The-Lantern-with-Two-Handles-Workbook.pdf' },
    { label: 'Lina and the Orchard Map', path: 'story-workbooks-l1/v4/book-11.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Lina-and-the-Orchard-Map-Workbook.pdf' },
    { label: 'Kim and the Thunder Inside', path: 'story-workbooks-l1/v3/book-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Kim-and-the-Thunder-Inside-Workbook.pdf' },
    { label: 'The Song Across the Lake', path: 'story-workbooks-l1/v3/book-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-The-Song-Across-the-Lake-Workbook.pdf' },
    { label: 'Not Now, Rosa!', path: 'story-workbooks-l1/v3/book-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Not-Now-Rosa-Workbook.pdf' },
    { label: 'Ivy and the Big Umbrella', path: 'story-workbooks-l1/v4/book-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Ivy-and-the-Big-Umbrella-Workbook.pdf' },
    { label: 'Tess Tells Tales', path: 'story-workbooks-l1/v3/book-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Tess-Tells-Tales-Workbook.pdf' },
    { label: 'Skip and the Red Roof', path: 'story-workbooks-l1/v3/book-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Skip-and-the-Red-Roof-Workbook.pdf' },
    { label: 'The Wind the Sun and the Yellow Coat', path: 'story-workbooks-l1/v3/book-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-The-Wind-the-Sun-and-the-Yellow-Coat-Workbook.pdf' },
    { label: 'Grandpa’s Sunflowers', path: 'story-workbooks-l1/v3/book-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L1-Grandpas-Sunflowers-Workbook.pdf' },
  ] },
  { id: 'story-workbooks-l2', prefix: 'PR10', amount: 290_000, title: 'Storybook Workbooks, Level 2', files: [
    { label: 'The Bell That Rang Too Early', path: 'story-workbooks-l2/v3/book-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Bell-That-Rang-Too-Early-Workbook.pdf' },
    { label: 'The Rain on Platform Seven', path: 'story-workbooks-l2/v3/book-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Rain-on-Platform-Seven-Workbook.pdf' },
    { label: 'The River Promise', path: 'story-workbooks-l2/v4/book-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-River-Promise-Workbook.pdf' },
    { label: 'The New Boy and the Night Sky', path: 'story-workbooks-l2/v3/book-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-New-Boy-and-the-Night-Sky-Workbook.pdf' },
    { label: 'The Paper Bird Shop', path: 'story-workbooks-l2/v3/book-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Paper-Bird-Shop-Workbook.pdf' },
    { label: 'The Torch on the Harbour Wall', path: 'story-workbooks-l2/v3/book-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Torch-on-the-Harbour-Wall-Workbook.pdf' },
    { label: 'The Kingdom behind the Bamboo', path: 'story-workbooks-l2/v4/book-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Kingdom-behind-the-Bamboo-Workbook.pdf' },
    { label: 'Nia’s New Word', path: 'story-workbooks-l2/v3/book-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-Nias-New-Word-Workbook.pdf' },
    { label: 'The Golden Fig', path: 'story-workbooks-l2/v4/book-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L2-The-Golden-Fig-Workbook.pdf' },
  ] },
  { id: 'story-workbooks-l3', prefix: 'PR11', amount: 290_000, title: 'Storybook Workbooks, Level 3', files: [
    { label: 'The Unsent Weather Report', path: 'story-workbooks-l3/v3/book-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Unsent-Weather-Report-Workbook.pdf' },
    { label: 'The Last Seat on the Night Ferry', path: 'story-workbooks-l3/v3/book-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Last-Seat-on-the-Night-Ferry-Workbook.pdf' },
    { label: 'The Voice in Maya’s Tablet', path: 'story-workbooks-l3/v3/book-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Voice-in-Mayas-Tablet-Workbook.pdf' },
    { label: 'The Song They Took Out', path: 'story-workbooks-l3/v3/book-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Song-They-Took-Out-Workbook.pdf' },
    { label: 'The Last Clue on Lantern Street', path: 'story-workbooks-l3/v4/book-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Last-Clue-on-Lantern-Street-Workbook.pdf' },
    { label: 'Kit and the Invisible Line', path: 'story-workbooks-l3/v3/book-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Kit-and-the-Invisible-Line-Workbook.pdf' },
    { label: 'Mai and the Season of Seeds', path: 'story-workbooks-l3/v3/book-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Mai-and-the-Season-of-Seeds-Workbook.pdf' },
    { label: 'The Honest Scale', path: 'story-workbooks-l3/v3/book-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Honest-Scale-Workbook.pdf' },
    { label: 'The Captain of the Old Van', path: 'story-workbooks-l3/v4/book-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-The-Captain-of-the-Old-Van-Workbook.pdf' },
    { label: 'Leo and the Paper Theatre', path: 'story-workbooks-l3/v4/book-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L3-Leo-and-the-Paper-Theatre-Workbook.pdf' },
  ] },
  { id: 'story-workbooks-l4', prefix: 'PR12', amount: 290_000, title: 'Storybook Workbooks, Level 4', files: [
    { label: 'The Bridge Committee', path: 'story-workbooks-l4/v3/book-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Bridge-Committee-Workbook.pdf' },
    { label: 'The Night Rota', path: 'story-workbooks-l4/v3/book-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Night-Rota-Workbook.pdf' },
    { label: 'The Reservoir Tokens', path: 'story-workbooks-l4/v3/book-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Reservoir-Tokens-Workbook.pdf' },
    { label: 'The Coat between Us', path: 'story-workbooks-l4/v3/book-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Coat-between-Us-Workbook.pdf' },
    { label: 'The Missing Column', path: 'story-workbooks-l4/v3/book-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Missing-Column-Workbook.pdf' },
    { label: 'The Glass Orchard', path: 'story-workbooks-l4/v3/book-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Glass-Orchard-Workbook.pdf' },
    { label: 'A Different Beat', path: 'story-workbooks-l4/v3/book-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-A-Different-Beat-Workbook.pdf' },
    { label: 'Beyond the Blue Markers', path: 'story-workbooks-l4/v3/book-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Beyond-the-Blue-Markers-Workbook.pdf' },
    { label: 'Where the Reeds Bend', path: 'story-workbooks-l4/v3/book-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-Where-the-Reeds-Bend-Workbook.pdf' },
    { label: 'The Roof of Small Things', path: 'story-workbooks-l4/v3/book-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L4-The-Roof-of-Small-Things-Workbook.pdf' },
  ] },
  { id: 'story-workbooks-l5', prefix: 'PR13', amount: 290_000, title: 'Storybook Workbooks, Level 5', files: [
    { label: 'A Box Called Other', path: 'story-workbooks-l5/v3/book-01.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-A-Box-Called-Other-Workbook.pdf' },
    { label: 'The Heron Stamp', path: 'story-workbooks-l5/v3/book-02.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Heron-Stamp-Workbook.pdf' },
    { label: 'The Names on the Tarpaulin', path: 'story-workbooks-l5/v3/book-03.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Names-on-the-Tarpaulin-Workbook.pdf' },
    { label: 'The Workshop Without Windows', path: 'story-workbooks-l5/v3/book-04.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Workshop-Without-Windows-Workbook.pdf' },
    { label: 'A Proof of Her Own', path: 'story-workbooks-l5/v3/book-05.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-A-Proof-of-Her-Own-Workbook.pdf' },
    { label: 'Permission to Repair', path: 'story-workbooks-l5/v3/book-06.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Permission-to-Repair-Workbook.pdf' },
    { label: 'The Credit We Owed', path: 'story-workbooks-l5/v3/book-07.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Credit-We-Owed-Workbook.pdf' },
    { label: 'Two Accounts of the Crossing', path: 'story-workbooks-l5/v3/book-08.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-Two-Accounts-of-the-Crossing-Workbook.pdf' },
    { label: 'The Jacket with Two Linings', path: 'story-workbooks-l5/v3/book-09.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Jacket-with-Two-Linings-Workbook.pdf' },
    { label: 'The Map beneath the Map', path: 'story-workbooks-l5/v3/book-10.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-L5-The-Map-beneath-the-Map-Workbook.pdf' },
  ] },
  { id: 'ielts-speaking-ladder', prefix: 'PR0R', amount: 299_000, title: 'IELTS Speaking Ladder Pack', files: [
    { label: 'IELTS Speaking Ladder Pack', path: 'ielts-speaking-ladder/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-IELTS-Speaking-Ladder.pdf' },
  ] },
  { id: 'ielts-one-to-one-starter', prefix: 'PR0S', amount: 149_000, title: 'IELTS Speaking One-to-One Starter', files: [
    { label: 'IELTS Speaking One-to-One Starter', path: 'pr0s/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Speaking-One-to-One-Starter.pdf' },
  ] },
  { id: 'ielts-cue-card-bank', prefix: 'PR0T', amount: 199_000, title: 'IELTS Speaking Part 2 Cue Card Bank', files: [
    { label: 'IELTS Speaking Part 2 Cue Card Bank', path: 'pr0t/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Cue-Card-Bank.pdf' },
  ] },
  { id: 'ielts-writing-ladder-task2', prefix: 'PR0V', amount: 299_000, title: 'IELTS Writing Ladder: Task 2', files: [
    { label: 'IELTS Writing Ladder: Task 2', path: 'pr0v/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Ladder-Task-2.pdf' },
  ] },
  { id: 'ielts-writing-task1-method', prefix: 'PR0W', amount: 199_000, title: 'IELTS Writing Task 1: the 20-minute method', files: [
    { label: 'IELTS Writing Task 1: the 20-minute method', path: 'pr0w/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Task-1-Method.pdf' },
  ] },
  { id: 'ielts-essay-bank-task2', prefix: 'PR0X', amount: 199_000, title: 'IELTS Writing Task 2 Essay Bank', files: [
    { label: 'IELTS Writing Task 2 Essay Bank', path: 'pr0x/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Essay-Bank-Task-2.pdf' },
  ] },
  { id: 'ielts-writing-teacher-pack', prefix: 'PR0Y', amount: 690_000, title: 'IELTS Writing Teacher Pack', files: [
    { label: 'IELTS Writing Teacher Pack', path: 'pr0y/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Teacher-Pack.pdf' },
  ] },
  { id: 'ielts-reading-ladder', prefix: 'PR14', amount: 250_000, title: 'IELTS Reading Ladder', files: [
    { label: 'IELTS Reading Ladder', path: 'pr14/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Reading-Ladder.pdf' },
  ] },
  { id: 'ielts-listening-profiler', prefix: 'PR15', amount: 299_000, title: 'IELTS Listening Profiler Pack', files: [
    { label: 'IELTS Listening Profiler Pack', path: 'pr15/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Listening-Profiler.pdf' },
  ] },
  { id: 'ielts-diagnostic-mock', prefix: 'PR19', amount: 199_000, title: 'IELTS Diagnostic Mock: Listening and Reading', files: [
    { label: 'IELTS Diagnostic Mock: Listening and Reading', path: 'pr19/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Diagnostic-Mock.pdf' },
  ] },
  { id: 'ielts-writing-band-up', prefix: 'PR16', amount: 499_000, title: 'IELTS Writing Band-Up Bundle', files: [
    { label: 'IELTS Writing Task 1: the 20-minute method', path: 'pr0w/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Task-1-Method.pdf' },
    { label: 'IELTS Writing Ladder: Task 2', path: 'pr0v/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Ladder-Task-2.pdf' },
    { label: 'IELTS Writing Task 2 Essay Bank', path: 'pr0x/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Essay-Bank-Task-2.pdf' },
  ] },
  { id: 'ielts-speaking-band-up', prefix: 'PR17', amount: 449_000, title: 'IELTS Speaking Band-Up Bundle', files: [
    { label: 'IELTS Speaking Ladder Pack', path: 'ielts-speaking-ladder/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-IELTS-Speaking-Ladder.pdf' },
    { label: 'IELTS Speaking Part 2 Cue Card Bank', path: 'pr0t/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Cue-Card-Bank.pdf' },
    { label: 'IELTS Speaking One-to-One Starter', path: 'pr0s/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Speaking-One-to-One-Starter.pdf' },
  ] },
  { id: 'ielts-four-skill-kit', prefix: 'PR18', amount: 999_000, title: 'IELTS Four-Skill Kit', files: [
    { label: 'IELTS Speaking Ladder Pack', path: 'ielts-speaking-ladder/v3/pack.pdf', bucket: MASTERS, downloadName: 'Jurassic-Learning-IELTS-Speaking-Ladder.pdf' },
    { label: 'IELTS Speaking Part 2 Cue Card Bank', path: 'pr0t/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Cue-Card-Bank.pdf' },
    { label: 'IELTS Writing Task 1: the 20-minute method', path: 'pr0w/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Task-1-Method.pdf' },
    { label: 'IELTS Writing Ladder: Task 2', path: 'pr0v/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Writing-Ladder-Task-2.pdf' },
    { label: 'IELTS Writing Task 2 Essay Bank', path: 'pr0x/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Essay-Bank-Task-2.pdf' },
    { label: 'IELTS Listening Profiler Pack', path: 'pr15/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Listening-Profiler.pdf' },
    { label: 'IELTS Reading Ladder', path: 'pr14/2026-12-24/pack.pdf', downloadName: 'Jurassic-Learning-IELTS-Reading-Ladder.pdf' },
  ] },
  { id: 'mango-l2', prefix: 'PR1A', amount: 49_000, title: 'Mango, the Market Cat', files: [
    { label: 'Storybook and workbook', path: 'pr1a/2026-12-24/book.pdf', downloadName: 'Jurassic-Learning-Mango-the-Market-Cat-Workbook.pdf' },
  ] },
  { id: 'thinking-expeditions-l1', prefix: 'PR1C', amount: 190_000, title: 'Thinking Expeditions, Level 1', files: [
    { label: 'Workbook', path: 'pr1c/2026-12-24/book.pdf', downloadName: 'Jurassic-Learning-Thinking-Expeditions-Level-1.pdf' },
  ] },
  { id: 'thinking-expeditions-l2', prefix: 'PR1D', amount: 190_000, title: 'Thinking Expeditions, Level 2', files: [
    { label: 'Workbook', path: 'pr1d/2026-12-24/book.pdf', downloadName: 'Jurassic-Learning-Thinking-Expeditions-Level-2.pdf' },
  ] },
];
