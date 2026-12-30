import {
  ArrowRight,
  ArrowUpRight,
  Gift,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AtlasArt, type AtlasArtName } from "@/components/AtlasArt";
import { levelHref } from "@/lib/academy/levelBooks";
import links from "@/lib/assetLinks.json";
import {
  REWARD,
  ROUTE as FAMILY_REWARDS_ROUTE,
} from "@/lib/familyRewards/terms";
import { AskGuideButton } from "./AskGuideButton";
import s from "./Academy.module.css";
const PATHNAME = "/student-academy";
const STORY_QUEST = "https://story-quest.jurassiclearning.com/#home";
const EMAIL =
  "mailto:info@jurassiclearning.com?subject=Reading%20%26%20Thinking%20Placement%20Consultation";
const ZALO = "https://zalo.me/84396085076";
// Products and prices hub on the main site (P-1, Jay 27 Oct 2026): one quiet link, nothing else added.
const PRODUCTS = "/products?utm_source=academy";

const PRIMARY = "atlas-button";
const LEVELS: { n: number; level: string; image: AtlasArtName }[] = [
  { n: 1, level: "Level 1 · Foundation", image: "world-mistwood" },
  { n: 2, level: "Level 2 · Development", image: "world-whispering" },
  { n: 3, level: "Level 3 · Expansion", image: "world-archive" },
  { n: 4, level: "Level 4 · Mastery", image: "world-cloudpeak" },
  { n: 5, level: "Level 5 · Advanced", image: "teen-explorer" },
];

/** The page's asset-links card (src/lib/assetLinks.json) as one quiet row of links under the levels. The aside and its two
 * hrefs, in order, are what scripts/check-seo-asset-links.mjs verifies on the built page. */
function QuietRow() {
  const card = links.find((entry) => entry.path === PATHNAME);
  if (!card) return null;
  return (
    <aside
      data-seo-asset-links={PATHNAME}
      lang={card.locale}
      aria-label={card.heading}
      className="mt-8 flex flex-wrap gap-x-8 border-t border-sb-border pt-3"
    >
      {card.links.map((link) => (
        <a key={link.href} href={link.href} className="atlas-closing-link">
          {link.text}
        </a>
      ))}
    </aside>
  );
}

export function StudentAcademyOverhaul({
  familyRewards = false,
  vi = false,
}: {
  familyRewards?: boolean;
  vi?: boolean;
}) {
  const t = (en: string, vn: string) => (vi ? vn : en);
  const local = vi ? "/vi" : "";
  const choices = [
    {
      art: "private-lesson-online",
      name: t("Private lessons", "Học 1 kèm 1"),
      detail: t("Ages 6+ · 60 minutes", "Từ 6 tuổi · 60 phút"),
      cost: t("From 800,000₫ per lesson", "Từ 800.000₫ mỗi buổi"),
      url: local + "/private-lessons",
      action: t("See lessons", "Xem buổi học"),
    },
    {
      art: "story-club-online",
      name: t("Story Club", "Câu lạc bộ Truyện"),
      detail: t(
        "Ages 5–8 · Small online groups",
        "5–8 tuổi · Nhóm nhỏ trực tuyến",
      ),
      cost: t("Join the waiting list", "Đăng ký danh sách chờ"),
      url: local + "/story-club",
      action: t("Explore the club", "Xem câu lạc bộ"),
    },
    {
      art: "family-read-together",
      name: t("Interactive Library", "Thư viện tương tác"),
      detail: t("Read and listen at home", "Đọc và nghe tại nhà"),
      cost: t(
        "One free book · Passes from 13,000₫",
        "Một sách miễn phí · Vé từ 13.000₫",
      ),
      url: vi
        ? "https://books.jurassiclearning.com/?lang=vi"
        : "https://books.jurassiclearning.com/",
      action: t("Open the library", "Mở thư viện"),
    },
  ] as const;
  const outcomes = [
    t(
      "Describe a picture in a full sentence.",
      "Tả tranh bằng câu hoàn chỉnh.",
    ),
    t(
      "Retell events and explain a choice.",
      "Kể lại sự việc và giải thích lựa chọn.",
    ),
    t(
      "Compare two viewpoints using story details.",
      "So sánh hai góc nhìn dựa vào chi tiết trong truyện.",
    ),
    t(
      "Build an argument across several paragraphs.",
      "Lập luận qua nhiều đoạn văn.",
    ),
    t(
      "Weigh evidence and respond to objections.",
      "Cân nhắc bằng chứng và phản biện.",
    ),
  ];
  return (
    <div className={s.academy}>
      <section className={s.hero}>
        <div>
          <p className={s.kicker}>
            {t("Jurassic Learning Academy", "Học viện Jurassic Learning")}
          </p>
          <h1>
            {t("Read a story. Find your voice.", "Đọc truyện hay. Tự tin nói.")}
          </h1>
          <p className={s.lead}>
            {t(
              "English lessons for ages 6–14. With Mr. Jay, children learn to explain their ideas in spoken and written English using clues from stories.",
              "Lớp tiếng Anh cho trẻ 6–14 tuổi. Cùng thầy Jay, con học cách dùng chi tiết trong truyện để diễn đạt ý tưởng khi nói và viết tiếng Anh.",
            )}
          </p>
          <p className={s.facts}>
            {t("Hanoi & live online", "Hà Nội và trực tuyến")} <span>·</span>{" "}
            {t("Five levels", "Năm cấp độ")}
          </p>
          <div className={s.actions}>
            <a href="#diagnostic" className={PRIMARY}>
              {t("Find my child’s level", "Tìm cấp độ cho con")}{" "}
              <ArrowRight aria-hidden size={17} />
            </a>
            <a href="#programs" className={s.link}>
              {t("Programs & tuition", "Lớp học và học phí")}
            </a>
          </div>
          <p className={s.safe}>
            <ShieldCheck aria-hidden size={18} />
            {t(
              "Sessions with learners under 18 are never recorded.",
              "Không ghi hình hay ghi âm buổi học của học viên dưới 18 tuổi.",
            )}
          </p>
        </div>
        <AtlasArt
          name="rex-expedition"
          alt={t(
            "Professor Rex and three children examine a fossil by the sea.",
            "Giáo sư Rex và ba bạn nhỏ quan sát hóa thạch bên biển.",
          )}
          sizes="(min-width: 960px) 580px, 95vw"
          eager
          className={s.cover}
        />
      </section>
      <section id="programs" className={s.band}>
        <div className={s.wrap}>
          <p className={s.kicker}>
            {t("Programs & tuition", "Lớp học và học phí")}
          </p>
          <h2>
            {t(
              "How would your child like to learn?",
              "Con thích học theo cách nào?",
            )}
          </h2>
          <div className={s.programs}>
            {choices.map((c) => (
              <a key={c.art} href={c.url} className={s.card}>
                <AtlasArt
                  name={c.art}
                  alt=""
                  sizes="(max-width: 700px) 94px, 380px"
                />
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.detail}</p>
                  <strong>{c.cost}</strong>
                  <span className={s.link}>
                    {c.action} <ArrowRight aria-hidden size={16} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className={s.example}>
        <div className={s.wrap}>
          <div>
            <p className={s.kicker}>
              {t("Illustrative teaching example", "Ví dụ minh họa")}
            </p>
            <h2>{t("What makes Maya brave?", "Vì sao Maya dũng cảm?")}</h2>
            <p>
              {t(
                "In a storm, Maya uses her last flare to warn a fishing crew about a reef. What does she risk?",
                "Giữa cơn bão, Maya dùng pháo sáng cuối cùng để cảnh báo tàu cá về rạn đá. Em đã chấp nhận rủi ro gì?",
              )}
            </p>
          </div>
          <div className={s.answer}>
            <strong>{t("First answer", "Câu trả lời ban đầu")}</strong>
            <p lang="en">“Maya is brave.”</p>
            <strong>
              {t(
                "With coaching · Point + Proof + Explain",
                "Sau khi được hướng dẫn · Ý kiến, dẫn chứng và giải thích",
              )}
            </strong>
            <p lang="en">
              “Maya is brave because she uses her last flare to save the crew,
              even though she might need it herself.”
            </p>
          </div>
        </div>
      </section>
      <section className={s.wrap} aria-labelledby="levels-heading">
        <p className={s.kicker}>
          {t("The Academy pathway", "Lộ trình của Học viện")}
        </p>
        <h2 id="levels-heading">
          {t(
            "Five levels, from first sentences to debate",
            "Năm cấp độ, từ câu đầu tiên đến tranh biện",
          )}
        </h2>
        <p>
          {t(
            "Choose by what your child can do today. Ages are a guide.",
            "Chọn theo khả năng hiện tại của con. Độ tuổi chỉ mang tính tham khảo.",
          )}
        </p>
        <ol className={s.levels}>
          {LEVELS.map((lv, i) => {
            const content = (
              <>
                <AtlasArt
                  name={lv.image}
                  alt=""
                  sizes="(max-width: 639px) 84px, 234px"
                />
                <div>
                  <small>
                    {t("Level", "Cấp độ")} 0{lv.n}
                  </small>
                  <h3 lang="en">{lv.level.split(" · ")[1]}</h3>
                  <p>{outcomes[i]}</p>
                  <span className={s.link}>
                    {vi ? <>Xem cấp độ {lv.n}</> : <>Open Level {lv.n}</>}{" "}
                    <ArrowRight aria-hidden size={16} />
                  </span>
                </div>
              </>
            );
            return (
              <li key={lv.n}>
                {vi ? (
                  <a href={"/vi" + levelHref(lv.n)}>{content}</a>
                ) : (
                  <a href={levelHref(lv.n)}>{content}</a>
                )}
              </li>
            );
          })}
        </ol>
        {!vi && <QuietRow />}
      </section>
      <section className={s.band}>
        <div className={s.teacher}>
          <AtlasArt
            name="teacher-guided-dialogue"
            alt=""
            sizes="(min-width:768px) 410px, 90vw"
          />
          <div>
            <p className={s.kicker}>{t("Your teacher", "Giáo viên của con")}</p>
            <h2>{t("Meet Mr. Jay", "Gặp thầy Jay")}</h2>
            <p>
              {t(
                "Mr. Jay starts with a story and a question. Children practise new words, discuss a character’s choices and revise their answers. Each month, parents can see the first draft, the rewrite and teacher notes in a Growth Portfolio.",
                "Thầy Jay mở đầu bằng một câu chuyện và một câu hỏi. Con luyện từ mới, thảo luận về lựa chọn của nhân vật và sửa bài. Mỗi tháng, phụ huynh có thể xem bản nháp, bài đã sửa và nhận xét của thầy trong hồ sơ tiến bộ.",
              )}
            </p>
            <a className={s.link} href={STORY_QUEST}>
              {t(
                "Try Story Quest for ages 6–12",
                "Thử Story Quest cho trẻ 6–12 tuổi",
              )}{" "}
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </div>
      </section>
      <section id="diagnostic" className={s.wrap}>
        <p className={s.kicker}>
          {t("Reading & thinking · 45 minutes", "Đọc hiểu và tư duy · 45 phút")}
        </p>
        <h2>
          {t("Find your child’s starting level", "Tìm cấp độ phù hợp cho con")}
        </h2>
        <p>
          {t(
            "A parent or guardian requests a placement consultation. Ask about fees and available times before booking. Mr. Jay reviews a short reading and writing sample with your child and sends a written level recommendation and class options.",
            "Cha mẹ hoặc người giám hộ liên hệ để hỏi phí và lịch tư vấn xếp lớp trước khi đặt hẹn. Thầy Jay cùng con đọc và viết một đoạn ngắn, sau đó gửi đề xuất cấp độ và các lớp phù hợp bằng văn bản.",
          )}
        </p>
        <div className={s.actions}>
          <a href={ZALO} className={PRIMARY}>
            {t("Message on Zalo", "Nhắn qua Zalo")}
          </a>
          <a
            href={
              vi
                ? "mailto:info@jurassiclearning.com?subject=Tu%20van%20xep%20lop"
                : EMAIL
            }
            className={s.link}
          >
            <Mail aria-hidden size={17} />
            {t("Request by email", "Gửi email tư vấn")}
          </a>
          <a
            href={local + PRODUCTS}
            className={s.link}
            data-link="academy-products"
          >
            {t("Books & prices", "Sách và bảng giá")}
          </a>
          {!vi && <AskGuideButton />}
        </div>
        <p>
          <a
            href="https://jurassicielts.com/young-learners-speaking/"
            className={s.link}
          >
            {t(
              "Speaking confidence for ages 9–18",
              "Luyện nói cho học viên 9–18 tuổi (tiếng Anh)",
            )}
          </a>
        </p>
        {familyRewards && (
          <a href={FAMILY_REWARDS_ROUTE} className={s.link}>
            <Gift aria-hidden size={17} />
            {t("Family Rewards", "Ưu đãi giới thiệu (tiếng Anh)")} · {REWARD}
          </a>
        )}
      </section>
    </div>
  );
}
