import apiClient from '../../lib/axios';
import type { ApiListResponse, ApiTargetDetailResponse, CategoryCountView, CountryCountView, CountryMeta, EventMeta, StatsAxisCount, StatsHourlyPoint, StatsHourlyRequest, StatsTargetCount, TargetCountView, TargetMeta } from './types';
import { getStaticCategoryName } from './categoryMeta';

function toSearchParams(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

export async function fetchStatsHourly(params: StatsHourlyRequest): Promise<StatsHourlyPoint[]> {
  const query = toSearchParams({
    eventId: params.eventId,
    hours: params.hours ?? 24,
    countryId: params.countryId,
    categoryId: params.categoryId,
  });
  const { data } = await apiClient.get<StatsHourlyPoint[]>(`/api/stats/projection/hourly?${query}`);
  return data;
}

export async function fetchStatsCountryCounts(eventId: number): Promise<StatsAxisCount[]> {
  const { data } = await apiClient.get<StatsAxisCount[]>(`/api/stats/projection/countries?eventId=${eventId}`);
  return data;
}

export async function fetchStatsCategoryCounts(eventId: number, countryId: number): Promise<StatsAxisCount[]> {
  const { data } = await apiClient.get<StatsAxisCount[]>(
    `/api/stats/projection/categories?eventId=${eventId}&countryId=${countryId}`
  );
  return data;
}

export async function fetchStatsTargetCounts(eventId: number, size = 20): Promise<StatsTargetCount[]> {
  const { data } = await apiClient.get<StatsTargetCount[]>(
    `/api/stats/projection/targets?eventId=${eventId}&size=${size}`
  );
  return data;
}

export async function fetchCountryMeta(): Promise<CountryMeta[]> {
  const { data } = await apiClient.get<CountryMeta[]>('/api/v1/country/list');
  return data;
}

export async function fetchEventMeta(): Promise<EventMeta[]> {
  const response = await apiClient.get<ApiListResponse<EventMeta>>('/api/v1/events');
  return response.data.data;
}

export async function fetchTargetMeta(targetId: number): Promise<TargetMeta> {
  const response = await apiClient.get<ApiTargetDetailResponse>(`/api/v1/wishes/targets/${targetId}`);
  return response.data.data;
}

export async function fetchCountryCountView(eventId: number): Promise<CountryCountView[]> {
  const [counts, countries] = await Promise.all([
    fetchStatsCountryCounts(eventId),
    fetchCountryMeta(),
  ]);

  const countryNameMap = new Map(countries.map((country) => [country.countryId, country.countryName]));

  return counts.map((count) => ({
    countryId: count.axisId,
    countryName: countryNameMap.get(count.axisId) ?? `국가 ${count.axisId}`,
    wishCount: count.wishCount,
  }));
}

export async function fetchCategoryCountView(eventId: number, countryId: number): Promise<CategoryCountView[]> {
  const counts = await fetchStatsCategoryCounts(eventId, countryId);

  return counts.map((count) => ({
    categoryId: count.axisId,
    categoryName: getStaticCategoryName(count.axisId),
    wishCount: count.wishCount,
  }));
}

export async function fetchTargetCountView(eventId: number, size = 20): Promise<TargetCountView[]> {
  const counts = await fetchStatsTargetCounts(eventId, size);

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

