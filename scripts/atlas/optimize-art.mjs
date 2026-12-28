/**
 * Living Story Atlas artwork: masters -> responsive WebP + src/lib/atlasArt.generated.json + docs/atlas/ART-REGISTER.csv.
 * Usage: node scripts/atlas/optimize-art.mjs <mastersDir> [slug ...]     (needs cwebp and ImageMagick; run on a Mac, output is committed)
 * With slugs after the folder, only those pictures are made and only their entries change; the register waits for the next full run.
 * Every delivered file must fit the budget for its slot, or the run fails. Alt text is written here once, EN and VI.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [masters, ...only] = process.argv.slice(2);
if (!masters) throw new Error('Name the folder that holds the original pictures: node scripts/atlas/optimize-art.mjs <mastersDir>');
const out = 'public/images/atlas';
const scene = { w: 960, h: 720, widths: [480, 720, 960], kb: 100 };
const world = { w: 960, h: 640, widths: [480, 720, 960], kb: 100 };
/** The one large picture inside a page: half the page wide on a computer, full width on a phone. */
const plate = { w: 1280, h: 853, widths: [480, 720, 960, 1280], kb: 180, trim: 1.5 };
/** One of three upright panels that stand in a row. `file` names the master, `cut` is the same piece of the same room in all three. */
const panel = { w: 480, h: 600, widths: [240, 360, 480], kb: 90 };
/** id, slug, slot, placement, alt EN, alt VI (VI wording is provisional until the native review). */
export const ART = [
  ['ART02', 'home-hero-desktop', { w: 1440, h: 960, widths: [640, 960, 1200, 1440], kb: 300 }, 'Home hero, 1024px and wider', 'Families explore an illustrated story atlas together', 'Các gia đình cùng khám phá cuốn bản đồ truyện minh họa'],
  ['ART03', 'home-hero-mobile', { w: 720, h: 900, widths: [360, 540, 720], kb: 180 }, 'Home hero, below 1024px', 'A family explores an illustrated story atlas together', 'Một gia đình cùng khám phá cuốn bản đồ truyện minh họa'],
  ['ART04', 'family-read-together', scene, 'Reading path', 'A child and a parent talk about an illustrated book', 'Bé và phụ huynh trò chuyện về một cuốn sách minh họa'],
  ['ART25', 'private-lesson-online', scene, 'Home: private lessons card', 'A learner with headphones explains an idea in an online lesson, a picture book open on the desk', 'Học sinh đeo tai nghe giải thích ý tưởng trong giờ học trực tuyến, trên bàn là cuốn truyện tranh đang mở'],
  ['ART24', 'story-club-online', scene, 'Story Club page and home card', 'A child holds up a picture book and tells the story in an online group', 'Một bạn nhỏ giơ cuốn truyện tranh và kể lại câu chuyện trong nhóm học trực tuyến'],
  ['ART05', 'teacher-guided-dialogue', { ...scene, kb: 90 }, 'Contact pages', 'A learner explains a picture in a book to a teacher in an online lesson', 'Học sinh giải thích một bức tranh trong sách cho giáo viên trong giờ học trực tuyến'],
  ['ART06', 'small-reading-circle', { ...scene, widths: [480, 720, 900] }, 'Catalogue: centres', 'Drawing of a small reading circle: a teacher and five children sit on a rug with open picture books while one child explains an idea', 'Tranh vẽ một nhóm đọc nhỏ: giáo viên và năm bạn nhỏ ngồi trên thảm với những cuốn sách tranh đang mở, một bạn đang giải thích ý tưởng'],
  ['ART26', 'world-mistwood', { ...world, trim: 5.6 }, 'Mistwood Harbor', 'A quiet harbour in morning mist; Professor Rex looks out to sea through a telescope beside the lighthouse', 'Bến cảng yên bình trong sương sớm; Giáo sư Rex nhìn ra biển bằng ống nhòm bên ngọn hải đăng'],
  ['ART27', 'world-whispering', { ...world, trim: 6, widths: [480, 640, 760] }, 'Whispering Woods', 'A sunlit path through a quiet woodland; Professor Rex walks along it reading a book', 'Lối mòn đầy nắng trong khu rừng yên tĩnh; Giáo sư Rex vừa đi vừa đọc sách'],
  ['ART28', 'world-archive', { ...world, trim: 1.5 }, 'Grand Archive', 'A warm library; Professor Rex studies an open atlas through a magnifying glass', 'Thư viện ấm áp; Giáo sư Rex xem cuốn bản đồ mở qua kính lúp'],
  ['ART29', 'world-cloudpeak', { ...world, trim: 1.5 }, 'Cloudpeak Observatory', 'A mountain observatory above soft clouds; Professor Rex climbs the path with a lantern', 'Đài quan sát trên núi, phía trên những tầng mây; Giáo sư Rex cầm đèn lồng đi lên lối mòn'],
  ['ART11', 'method-read', { ...panel, file: 'ART11-method-read.jpeg', cut: '1331x1659+410+328' }, 'Method pages: read', 'A learner reads an illustrated story', 'Học sinh đọc một câu chuyện có tranh minh họa'],
  ['ART12', 'method-think', { ...panel, file: 'ART12-method-think.jpeg', cut: '1331x1659+410+328' }, 'Method pages: think', 'The learner pauses to think about an idea', 'Học sinh dừng lại để suy nghĩ về một ý tưởng'],
  ['ART13', 'method-explain', { ...panel, file: 'ART13-method-explain.jpeg', cut: '1331x1659+512+328' }, 'Method pages: explain', 'The learner explains an idea to an adult', 'Học sinh giải thích ý tưởng cho người lớn'],
  ['ART14', 'teen-explorer', scene, 'Teen pathway', 'A teenage boy studies an illustrated book of maps and writes notes at his desk', 'Một bạn học sinh lớn xem cuốn sách có bản đồ và ghi chép bên bàn học'],
  ['ART15', 'teacher-resource-desk', scene, 'Teacher pages', 'An open book with drawings of plants and a map, beside coloured pencils, glasses and a compass', 'Cuốn sách mở ra với hình vẽ cây cỏ và bản đồ, bên cạnh là bút chì màu, kính và la bàn'],
  ['ART23', 'rex-expedition', plate, 'Home: Read, Think, Explain', 'Professor Rex, a green dinosaur in an explorer hat, points at a fossil while three children look closely, draw it and wonder', 'Giáo sư Rex, chú khủng long xanh đội mũ thám hiểm, chỉ vào một hóa thạch trong khi ba bạn nhỏ quan sát, vẽ lại và thắc mắc'],
];
const files = existsSync(masters) ? readdirSync(masters) : [];
const work = join(tmpdir(), `atlas-art-${process.pid}`);
mkdirSync(out, { recursive: true });
mkdirSync(work, { recursive: true });
const manifest = only.length ? JSON.parse(readFileSync('src/lib/atlasArt.generated.json', 'utf8')) : {};
const rows = [['id', 'slug', 'status', 'placement', 'source', 'master_file', 'master_px', 'master_sha256', 'delivered_px', 'largest_kb', 'budget_kb', 'alt_en', 'alt_vi', 'rights']];
const over = [];
for (const [id, slug, slot, placement, en, vi] of ART) {
  if (only.length && !only.includes(slug)) continue;
  const master = files.find((f) => (slot.file ? f === slot.file : f.startsWith(`${id}-`)));
  if (!master) { rows.push([id, slug, 'not painted', placement, '', '', '', '', '', '', slot.kb, en, vi, '']); continue; }
  const src = join(masters, master);
  const px = execFileSync('magick', ['identify', '-format', '%wx%h', src], { stdio: ['ignore', 'pipe', 'inherit'] }).toString();
  const sha = createHash('sha256').update(readFileSync(src)).digest('hex');
  // `trim` cuts that share off every side first (a painted border or rough edge); `cut` takes one exact piece instead.
  // Centre-crop to the slot ratio once, then scale, so every size shows the same framing.
  const crop = join(work, `${id}.png`);
  const piece = slot.cut ? ['-crop', slot.cut] : ['-gravity', 'center', '-crop', `${100 - 2 * (slot.trim ?? 0)}%x${100 - 2 * (slot.trim ?? 0)}%+0+0`];
  execFileSync('magick', [src, '-auto-orient', ...piece, '+repage', '-resize', `${slot.w}x${slot.h}^`, '-gravity', 'center', '-extent', `${slot.w}x${slot.h}`, '-strip', crop], { stdio: 'ignore' });
  let largest = 0;
  for (const w of slot.widths) {
    const file = join(out, `${slug}-${w}.webp`);
    // Step quality down only when a file is over its budget; never below 60.
    for (let q = 80; q >= 60; q -= 4) {
      execFileSync('cwebp', ['-quiet', '-m', '6', '-q', String(q), '-resize', String(w), '0', crop, '-o', file], { stdio: 'ignore' });
      if (statSync(file).size <= slot.kb * 1024) break;
    }
    largest = Math.max(largest, statSync(file).size);
    if (statSync(file).size > slot.kb * 1024) over.push(`${file} ${(statSync(file).size / 1024).toFixed(0)}KB > ${slot.kb}KB`);
  }
  manifest[slug] = { id, width: slot.w, height: slot.h, widths: slot.widths, alt: { en, vi } };
  rows.push([id, slug, 'installed', placement, 'Gemini image tool', master, px, sha, `${slot.w}x${slot.h}`, (largest / 1024).toFixed(1), slot.kb, en, vi, 'AI-generated original for Jurassic Learning; fictional people; no reference uploads']);
}
rmSync(work, { recursive: true, force: true });
// Always in the order of the list above, so a partial run and a full run write the same file.
const ordered = Object.fromEntries(ART.filter(([, slug]) => manifest[slug]).map(([, slug]) => [slug, manifest[slug]]));
writeFileSync('src/lib/atlasArt.generated.json', `${JSON.stringify(ordered, null, 2)}\n`);
if (!only.length) {
  // Rows this script does not make (hand-drawn lines, story covers, the portrait, retired pictures) stay as they are.
  const register = 'docs/atlas/ART-REGISTER.csv';
  const own = new Set(ART.map(([id]) => id));
  const kept = existsSync(register) ? readFileSync(register, 'utf8').trim().split('\n').slice(1).filter((line) => !own.has(line.split('"')[1])) : [];
  const [head, ...made] = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','));
  writeFileSync(register, `${[head, ...[...made, ...kept].sort()].join('\n')}\n`);
}
console.log(`${Object.keys(manifest).length} of ${ART.length} pictures installed`);
if (over.length) { console.error(`Over budget:\n${over.join('\n')}`); process.exit(1); }
