/**
 * Who teaches, and which qualifications the site names. One place, so that no two pages disagree.
 *
 * Source: the teacher page (`src/content/seoPages.json`, owner-approved text, live since 14 October 2026)
 * and the private-lessons page. Name nothing here that the teacher page does not name. The Warwick
 * certificate is in progress: do not give it a finishing date.
 */
type Words = { en: string; vi: string };

/** Finishes a sentence such as "Your child will learn with …". */
export const LESSON_TEACHER: Words = {
  en: 'Mr. Jay or another native English-speaking teacher from the Jurassic Learning teaching team',
  vi: 'thầy Jay hoặc một giáo viên bản ngữ tiếng Anh khác trong đội ngũ giáo viên của Jurassic Learning',
};

/** Mr. Jay's qualifications, in the order of the teacher page. */
export const MR_JAY_QUALIFICATIONS: Words = {
  en: 'CELTA (Cambridge) · Advanced TEFL, 120 hours · iPGCE in progress, University of Warwick · M.S. in IT Management, WGU',
  vi: 'CELTA (Cambridge) · Advanced TEFL, 120 giờ · đang học iPGCE, University of Warwick · Thạc sĩ Quản lý CNTT, WGU',
};

/** The person who gives the Live Speaking Baseline. The price page uses the same word. */
export const BASELINE_ASSESSOR: Words = { en: 'an assessor', vi: 'người chấm' };
