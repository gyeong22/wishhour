import type { ApiResponse } from '../auth/types';

/**
 * projection/hourly 응답의 한 점.
 *
 * bucketHour:
 * - 시간 버킷 ISO 문자열
 * - 차트 x축으로 바로 쓰는 값
 *
 * wishCount:
 * - 해당 시간 버킷의 집계 수
 */
export type StatsHourlyPoint = {
  bucketHour: string;
  wishCount: number;
};

/**
 * overview API 응답 모델.
 *
 * 현재 FE에서 가장 먼저 연결할 값은 `total`이다.
 * Countdown의 "오늘까지 빈 소원 수" 말풍선에 바로 꽂을 수 있다.
 */
export type StatsOverview = {
  eventId: number;
  total: number;
  userTotal: number;
  targetTotal: number;
};

/**
 * timeline API의 한 점.
 *
 * 실시간 보조 차트가 필요할 때 사용하는 구조로,
 * overview보다 더 자주 갱신되는 최근 hour 버킷 데이터를 담는다.
 */
export type StatsTimelinePoint = {
  time: string;
  count: number;
};

/**
 * timeline API 전체 응답 모델.
 *
 * eventId와 함께 최근 timeline 배열을 묶어서 받는다.
 */
export type StatsTimeline = {
  eventId: number;
  timeline: StatsTimelinePoint[];
};

/**
 * 나라별/카테고리별 집계 API의 공통 축 응답.
 *
 * axisId는
 * - countries에서는 countryId
 * - categories에서는 categoryId
 * 역할을 한다.
 */
export type StatsAxisCount = {
  axisId: number;
  wishCount: number;
};

/**
 * target 랭킹 응답용 축 모델.
 *
 * 현재 핵심 범위는 아니지만 기존 API 흔적을 유지하기 위해 타입도 남겨둔다.
 */
export type StatsTargetCount = {
  targetId: number;
  wishCount: number;
};

/**
 * 나라 메타 정보.
 *
 * stats 숫자 응답과 합쳐서
 * "국가 410"이 아니라 "대한민국" 같은 이름으로 화면에 보여줄 때 사용한다.
 */
export type CountryMeta = {
  countryId: number;
  countryName: string;
  continent: string;
  countryCode: string;
};

/**
 * 이벤트 메타 정보.
 *
 * Countdown처럼 eventId를 자동으로 고르고 싶은 화면에서
 * active 이벤트를 찾거나 이벤트 기간을 비교할 때 사용한다.
 */
export type EventMeta = {
  eventId: number;
  name: string;
  year: number;
  startAt: string;
  endsAt: string;
  active: boolean;
};

/**
 * target 상세 정보.
 *
 * target 랭킹 화면에서 targetId를 실제 이름으로 바꿔 보여줄 때 쓴다.
 */
export type TargetMeta = {
  targetId: number;
  name: string;
};

/**
 * 나라별 집계를 화면에 바로 그리기 쉽게 바꾼 view model.
 */
export type CountryCountView = {
  countryId: number;
  countryName: string;
  wishCount: number;
};

/**
 * 카테고리별 집계를 화면에 바로 그리기 쉽게 바꾼 view model.
 */
export type CategoryCountView = {
  categoryId: number;
  categoryName: string;
  wishCount: number;
};

/**
 * target 랭킹을 화면에 바로 그리기 쉽게 바꾼 view model.
 */
export type TargetCountView = {
  targetId: number;
  targetName: string;
  wishCount: number;
};

/**
 * projection/hourly 요청 파라미터.
 *
 * eventId는 필수,
 * 나머지는 어떤 축을 보고 싶은지에 따라 optional로 붙인다.
 */
export type StatsHourlyRequest = {
  eventId: number;
  hours?: number;
  countryId?: number;
  categoryId?: number;
  recipientType?: 'USER' | 'TARGET';
};

/**
 * 사용자별 키워드 그룹 통계 (user_stats 테이블).
 *
 * groupId = keyword_group.group_id.
 * 현재 BE 응답에 representationName이 없어서 groupId만 제공된다.
 * 키워드 이름 표시를 위해서는 BE가 representationName 필드를 포함시켜야 한다.
 */
export type UserStatsItem = {
  groupId: number;
  representationName: string;
  count: number;
  rank: number;
  eventId: number;
};

/**
 * 유저별 키워드 누적 집계 응답 (UserKeywordTotalResponse).
 *
 * keyword: BE에서 keyword 텍스트 포함해서 내려줌.
 */
export type UserKeywordTotalItem = {
  userId: number;
  keywordId: number;
  keyword: string | null;
  totalCount: number;
};

/**
 * 타겟 검색 응답 (OffsetPageResponse<TargetDetailResponse>).
 */
export type TargetDetailResponse = {
  targetId: number;
  name: string;
};

export type OffsetPageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

/**
 * 타겟별 키워드 누적 집계 응답 (TargetKeywordTotalResponse).
 *
 * keyword: BE에서 keyword 텍스트 포함해서 내려줌.
 */
export type TargetKeywordTotalItem = {
  targetId: number;
  keywordId: number;
  keyword: string | null;
  totalCount: number;
};

/**
 * 백엔드 공통 ApiResponse 래퍼를 stats 도메인별로 풀어쓴 타입들.
 *
 * FE helper에서는 보통 `response.data.data`까지만 꺼내서 반환하므로,
 * 호출부에서는 실제 도메인 데이터 타입만 신경 쓰면 된다.
 */
export type ApiListResponse<T> = ApiResponse<T[]>;
export type ApiTargetDetailResponse = ApiResponse<TargetMeta>;
export type ApiStatsOverviewResponse = ApiResponse<StatsOverview>;
export type ApiStatsTimelineResponse = ApiResponse<StatsTimeline>;
export type ApiStatsHourlyResponse = ApiResponse<StatsHourlyPoint[]>;
export type ApiStatsAxisCountResponse = ApiResponse<StatsAxisCount[]>;
export type ApiStatsTargetCountResponse = ApiResponse<StatsTargetCount[]>;
export type ApiUserStatsResponse = ApiResponse<UserStatsItem[]>;
export type ApiTargetSearchResponse = ApiResponse<OffsetPageResponse<TargetDetailResponse>>;
export type ApiTargetKeywordTotalResponse = ApiResponse<TargetKeywordTotalItem[]>;
export type ApiUserKeywordTotalResponse = ApiResponse<UserKeywordTotalItem[]>;

