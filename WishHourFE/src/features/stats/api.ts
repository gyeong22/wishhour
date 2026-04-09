import apiClient from '../../lib/axios';
import type {
  ApiListResponse,
  ApiStatsAxisCountResponse,
  ApiStatsHourlyResponse,
  ApiStatsOverviewResponse,
  ApiStatsTargetCountResponse,
  ApiStatsTimelineResponse,
  ApiTargetDetailResponse,
  ApiTargetKeywordTotalResponse,
  ApiTargetSearchResponse,
  ApiUserKeywordTotalResponse,
  ApiUserStatsResponse,
  CategoryCountView,
  CountryCountView,
  CountryMeta,
  EventMeta,
  StatsOverview,
  StatsAxisCount,
  StatsHourlyPoint,
  StatsHourlyRequest,
  StatsTimelinePoint,
  StatsTargetCount,
  TargetCountView,
  TargetDetailResponse,
  TargetKeywordTotalItem,
  TargetMeta,
  UserKeywordTotalItem,
  UserStatsItem,
} from './types';
import { getStaticCategoryName } from './categoryMeta';

/**
 * query string을 만드는 공통 유틸.
 *
 * stats API는 optional 파라미터가 많아서
 * 각 요청마다 `undefined` 필드를 제거해 주는 작업이 반복된다.
 * 이 함수를 통일해서 쓰면
 * - recipientType이 없을 때 query에 안 붙고
 * - hours, countryId, categoryId를 필요한 경우에만 붙일 수 있다.
 */
function toSearchParams(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

/**
 * DB projection 기준 시간대별 추이 조회.
 *
 * 사용 예:
 * - 전체 시간대별 추이
 * - USER 대상 시간대별 추이
 * - TARGET 대상 시간대별 추이
 * - 특정 나라 / 특정 나라+카테고리 시간대별 추이
 *
 * 이 함수는 화면 렌더용 최소 데이터만 반환한다.
 * 백엔드 `ApiResponse` 래퍼는 내부에서 벗겨서 `data` 배열만 넘긴다.
 */
export async function fetchStatsHourly(params: StatsHourlyRequest): Promise<StatsHourlyPoint[]> {
  const query = toSearchParams({
    eventId: params.eventId,
    hours: params.hours ?? 24,
    countryId: params.countryId,
    categoryId: params.categoryId,
    recipientType: params.recipientType,
  });
  const response = await apiClient.get<ApiStatsHourlyResponse>(`/api/stats/projection/hourly?${query}`);
  return response.data.data;
}

/**
 * Redis overview read model 조회.
 *
 * 현재 홈 Countdown에서 "오늘까지 빈 소원 수"를 보여줄 때
 * 가장 먼저 연결하기 좋은 API다.
 */
export async function fetchStatsOverview(eventId: number): Promise<StatsOverview> {
  const response = await apiClient.get<ApiStatsOverviewResponse>(`/api/v1/stats/overview?eventId=${eventId}`);
  return response.data.data;
}

/**
 * Redis timeline 조회.
 *
 * minute는 정리했고, 현재는 최근 hour 버킷 기반 타임라인만 사용한다.
 * 실시간 보조 차트가 필요할 때 쓰고,
 * 주간/정식 차트는 `fetchStatsHourly`를 우선 사용하는 쪽이 맞다.
 */
export async function fetchStatsTimeline(eventId: number, size = 24): Promise<StatsTimelinePoint[]> {
  const response = await apiClient.get<ApiStatsTimelineResponse>(
    `/api/v1/stats/timeline?eventId=${eventId}&size=${size}`
  );
  return response.data.data.timeline;
}

/**
 * 나라별 누적 집계 조회.
 *
 * 반환값은 `axisId`, `wishCount`만 있는 축 기반 응답이다.
 * 실제 화면에서 나라 이름이 필요하면 `fetchCountryCountView`를 사용하면 된다.
 */
export async function fetchStatsCountryCounts(
  eventId: number,
  recipientType?: 'USER' | 'TARGET',
  categoryId?: number,
  size?: number,
): Promise<StatsAxisCount[]> {
  const query = toSearchParams({ eventId, recipientType, categoryId, size });
  const response = await apiClient.get<ApiStatsAxisCountResponse>(`/api/v1/stats/projection/countries?${query}`);
  return response.data.data;
}

/**
 * 특정 나라 기준 카테고리 분포 조회.
 *
 * 현재 의미 있는 카테고리 분포는 TARGET 소원 쪽이므로,
 * 실제 화면에서는 `recipientType='TARGET'`과 함께 쓰는 경우가 많다.
 */
export async function fetchStatsCategoryCounts(
  eventId: number,
  countryId: number,
  recipientType?: 'USER' | 'TARGET'
): Promise<StatsAxisCount[]> {
  const query = toSearchParams({ eventId, countryId, recipientType });
  const response = await apiClient.get<ApiStatsAxisCountResponse>(
    `/api/stats/projection/categories?${query}`
  );
  return response.data.data;
}

/**
 * 타겟 랭킹 API 조회.
 *
 * categoryId가 있으면 해당 카테고리 target TOP,
 * 없으면 이벤트 전체 target TOP을 조회한다.
 */
export async function fetchStatsTargetCounts(
  eventId: number,
  categoryId?: number,
  size = 20
): Promise<StatsTargetCount[]> {
  const query = toSearchParams({ eventId, categoryId, size });
  const response = await apiClient.get<ApiStatsTargetCountResponse>(
    `/api/stats/projection/targets?${query}`
  );
  return response.data.data;
}

/**
 * 국가 메타 조회.
 *
 * 나라별 집계 API는 숫자 축(axisId)만 내려주므로,
 * 실제 화면에서 국가명을 붙이려면 이 메타가 필요하다.
 */
export async function fetchCountryMeta(): Promise<CountryMeta[]> {
  const { data } = await apiClient.get<CountryMeta[]>('/api/v1/country/list');
  return data;
}

/**
 * 이벤트 목록 조회.
 *
 * Countdown처럼 "현재 어떤 eventId를 기준으로 해야 할지"를
 * 자동으로 판단해야 하는 컴포넌트에서 사용한다.
 */
export async function fetchEventMeta(): Promise<EventMeta[]> {
  const response = await apiClient.get<ApiListResponse<EventMeta>>('/api/v1/events');
  return response.data.data;
}

// 여러 화면이 동시에 active eventId를 필요로 해도 /events 요청은 한 번만 보내도록
// 진행 중인 조회 Promise를 모듈 범위에 캐시한다.
let activeEventIdPromise: Promise<number | null> | null = null;

// 이미 받아온 이벤트 목록에서 실제로 사용할 eventId를 고른다.
// 우선순위는 active 이벤트, 없으면 첫 번째 이벤트, 그래도 없으면 null이다.
export function pickActiveEventId(events: EventMeta[]): number | null {
  if (events.length === 0) {
    return null;
  }

  const activeEvent = events.find((event) => event.active);
  return activeEvent?.eventId ?? events[0].eventId;
}

// 다음 resolve 호출이 /events를 다시 조회하도록 캐시를 비운다.
export function invalidateActiveEventIdCache() {
  activeEventIdPromise = null;
}

// 현재 active eventId가 필요한 화면들이 호출하는 진입점이다.
// 캐시된 Promise가 있으면 재사용하고, 실패하면 캐시를 비워 다음 호출이 재시도할 수 있게 한다.
export function resolveActiveEventId(): Promise<number | null> {
  if (activeEventIdPromise) {
    return activeEventIdPromise;
  }

  activeEventIdPromise = fetchEventMeta()
    .then((events) => pickActiveEventId(events))
    .catch((error) => {
      activeEventIdPromise = null;
      throw error;
    });

  return activeEventIdPromise;
}

/**
 * target 상세 메타 조회.
 *
 * target 랭킹 화면에서 targetId만으로는 사람이 읽기 어렵기 때문에,
 * 이름을 붙일 때 사용한다.
 */
export async function fetchTargetMeta(targetId: number): Promise<TargetMeta> {
  const response = await apiClient.get<ApiTargetDetailResponse>(`/api/v1/wishes/targets/${targetId}`);
  return response.data.data;
}

/**
 * 나라별 집계 응답을 "바로 렌더 가능한 view model"로 바꾼다.
 *
 * API의 axisId를 그대로 화면에 노출하지 않고,
 * country list 메타를 붙여 사람이 읽을 수 있는 이름으로 변환한다.
 */
export async function fetchCountryCountView(
  eventId: number,
  recipientType?: 'USER' | 'TARGET',
  categoryId?: number,
  size?: number,
): Promise<CountryCountView[]> {
  const [counts, countries] = await Promise.all([
    fetchStatsCountryCounts(eventId, recipientType, categoryId, size),
    fetchCountryMeta(),
  ]);

  const countryNameMap = new Map(countries.map((country) => [country.countryId, country.countryName]));

  return counts.map((count) => ({
    countryId: count.axisId,
    countryName: countryNameMap.get(count.axisId) ?? `국가 ${count.axisId}`,
    wishCount: count.wishCount,
  }));
}

/**
 * 카테고리 분포 응답을 화면용 view model로 변환한다.
 *
 * 현재 카테고리 이름은 정적 매핑을 쓰므로,
 * axisId를 `categoryName`으로 바꿔서 바로 차트/리스트에 넣을 수 있다.
 */
export async function fetchCategoryCountView(
  eventId: number,
  countryId: number,
  recipientType?: 'USER' | 'TARGET'
): Promise<CategoryCountView[]> {
  const counts = await fetchStatsCategoryCounts(eventId, countryId, recipientType);

  return counts.map((count) => ({
    categoryId: count.axisId,
    categoryName: getStaticCategoryName(count.axisId),
    wishCount: count.wishCount,
  }));
}

/**
 * target 랭킹 응답을 화면용 view model로 변환한다.
 *
 * targetId만으로는 의미가 약해서 각 target 상세명을 병렬로 읽어와 붙인다.
 */
export async function fetchTargetCountView(
  eventId: number,
  categoryId?: number,
  size = 20
): Promise<TargetCountView[]> {
  const counts = await fetchStatsTargetCounts(eventId, categoryId, size);

  const targets = await Promise.all(
    counts.map(async (count) => ({
      count,
      target: await fetchTargetMeta(count.targetId),
    }))
  );

  return targets.map(({ count, target }) => ({
    targetId: count.targetId,
    targetName: target.name,
    wishCount: count.wishCount,
  }));
}

/**
 * 사용자별 소원 키워드 그룹 Top N 조회.
 *
 * GET /api/v1/stats/users/{userId}/top
 *
 * ⚠️ 현재 응답에 groupId만 있고 representationName(키워드명)은 없음.
 *    키워드 이름 표시를 위해서는 BE 응답에 representationName 추가 필요.
 */
export async function fetchUserKeywordStats(
  userId: number,
  eventId: number,
  limit = 10
): Promise<UserStatsItem[]> {
  const query = toSearchParams({ eventId, limit });
  const response = await apiClient.get<ApiUserStatsResponse>(
    `/api/v1/stats/users/${userId}/top?${query}`
  );
  return response.data.data;
}

/**
 * 유저별 소원 키워드 누적 집계 Top N 조회.
 *
 * GET /api/v1/stats/user-keyword-totals?userId={userId}&limit={limit}
 *
 * user_keyword_total 테이블 기반 개별 키워드(keyword 텍스트 포함).
 */
export async function fetchUserKeywordTotals(
  userId: number,
  limit = 10
): Promise<UserKeywordTotalItem[]> {
  const query = toSearchParams({ userId, limit });
  const response = await apiClient.get<ApiUserKeywordTotalResponse>(
    `/api/v1/stats/user-keyword-totals?${query}`
  );
  return response.data.data;
}

/**
 * 타겟 이름으로 검색해서 첫 번째 일치 타겟을 반환한다.
 *
 * 정확히 일치하는 타겟이 없으면 null을 반환한다.
 */
export async function fetchTargetByName(name: string): Promise<TargetDetailResponse | null> {
  const query = toSearchParams({ name, page: 0, size: 1 });
  const response = await apiClient.get<ApiTargetSearchResponse>(
    `/api/v1/wishes/targets?${query}`
  );
  const content = response.data.data.content;
  return content.length > 0 ? content[0] : null;
}

/**
 * 타겟별 소원 키워드 누적 집계 Top N 조회.
 *
 * GET /api/v1/stats/target-keyword-totals?targetId={targetId}&limit={limit}
 */
export async function fetchTargetKeywordStats(
  targetId: number,
  limit = 20
): Promise<TargetKeywordTotalItem[]> {
  const query = toSearchParams({ targetId, limit });
  const response = await apiClient.get<ApiTargetKeywordTotalResponse>(
    `/api/v1/stats/target-keyword-totals?${query}`
  );
  return response.data.data;
}

