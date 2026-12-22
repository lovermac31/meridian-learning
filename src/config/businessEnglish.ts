/**
 * Business English lesson formats: the one source for these six prices.
 * Pure data with no imports, so the page, the payment step and the API share it.
 * The page, the payment QR and the server all read the amounts from here.
 */
export type BusinessFormat = {
  id: string;
  prefix: string;
  amountVnd: number;
  minutes: number;
  min: number;
  max: number;
  company: boolean;
  inPerson: boolean;
  name: { en: string; vi: string };
  detail: { en: string; vi: string };
};

export const BUSINESS_FORMATS: readonly BusinessFormat[] = [
  {
    id: 'be-private-in-person', prefix: 'PR1M', amountVnd: 1_200_000, minutes: 60, min: 1, max: 1, company: false, inPerson: true,
    name: { en: 'Private · In person', vi: 'Cá nhân · Trực tiếp' },
    detail: {
      en: 'At your location or a quiet café in Hanoi. Practise a conversation and take home a revised example.',
      vi: 'Học tại địa điểm của bạn hoặc quán cà phê yên tĩnh ở Hà Nội. Luyện hội thoại và nhận mẫu câu đã chỉnh sửa.',
    },
  },
  {
    id: 'be-private-online', prefix: 'PR1N', amountVnd: 800_000, minutes: 60, min: 1, max: 1, company: false, inPerson: false,
    name: { en: 'Private · Online', vi: 'Cá nhân · Trực tuyến' },
    detail: {
      en: 'Join from anywhere in Vietnam. Work on a call, interview or email with individual feedback.',
      vi: 'Học từ bất cứ đâu tại Việt Nam. Luyện cuộc gọi, phỏng vấn hoặc viết email và nhận góp ý riêng.',
    },
  },
  {
    id: 'be-group-online', prefix: 'PR1P', amountVnd: 1_200_000, minutes: 90, min: 2, max: 5, company: false, inPerson: false,
    name: { en: 'Small group · Online', vi: 'Nhóm nhỏ · Trực tuyến' },
    detail: {
      en: 'Bring your own group at a similar level. Take turns as client, presenter and reviewer.',
      vi: 'Tự lập nhóm có trình độ tương đương. Luân phiên đóng vai khách hàng, người thuyết trình và người nhận xét.',
    },
  },
  {
    id: 'be-group-in-person', prefix: 'PR1Q', amountVnd: 1_500_000, minutes: 90, min: 2, max: 5, company: false, inPerson: true,
    name: { en: 'Small group · In person', vi: 'Nhóm nhỏ · Trực tiếp' },
    detail: {
      en: 'Meet at a quiet Hanoi venue arranged by your group. Rehearse a meeting and write a shared action plan.',
      vi: 'Gặp tại địa điểm yên tĩnh do nhóm sắp xếp ở Hà Nội. Luyện họp và viết kế hoạch hành động chung.',
    },
  },
  {
    id: 'be-company-one', prefix: 'PR1R', amountVnd: 1_400_000, minutes: 60, min: 1, max: 1, company: true, inPerson: true,
    name: { en: 'Company · One-to-one', vi: 'Doanh nghiệp · 1 kèm 1' },
    detail: {
      en: 'At your office in Hanoi. Includes a company brief, role-specific rehearsal and an agreed progress note.',
      vi: 'Tại văn phòng ở Hà Nội. Gồm trao đổi nhu cầu với công ty, thực hành theo vị trí và ghi nhận tiến độ theo thỏa thuận.',
    },
  },
  {
    id: 'be-company-team', prefix: 'PR1S', amountVnd: 1_800_000, minutes: 90, min: 2, max: 8, company: true, inPerson: true,
    name: { en: 'Company · Team', vi: 'Doanh nghiệp · Đào tạo nhóm' },
    detail: {
      en: 'At your office in Hanoi. Includes a tailored team scenario, rotating practice and a written team recap.',
      vi: 'Tại văn phòng ở Hà Nội. Tình huống thiết kế cho nhóm, thực hành luân phiên và bản tổng kết cho cả nhóm.',
    },
  },
];
