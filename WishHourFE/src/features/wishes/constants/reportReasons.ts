import type { ReportReasonType } from '../../users/api';

export const REPORT_REASON_OPTIONS: Array<{ value: ReportReasonType; label: string }> = [
  { value: 'SPAM', label: '낚시/놀람/도배' },
  { value: 'ADVERTISEMENT', label: '상업적 광고 및 판매' },
  { value: 'POLITICAL', label: '정당/정치인 비하 및 선거운동' },
  { value: 'ILLEGAL_CONTENT', label: '불법촬영물 등의 유통' },
  { value: 'SEXUAL', label: '음란물/불건전한 만남 및 대화' },
  { value: 'ABUSE', label: '욕설/비하' },
  { value: 'FRAUD', label: '유출/사칭/사기' },
  { value: 'OTHER', label: '기타' },
];
