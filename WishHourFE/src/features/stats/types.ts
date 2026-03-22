import type { ApiResponse } from '../auth/types';

export type StatsHourlyPoint = {
  bucketHour: string;
  wishCount: number;
};

export type StatsAxisCount = {
  axisId: number;
  wishCount: number;
};

export type StatsTargetCount = {
  targetId: number;
  wishCount: number;
};

export type CountryMeta = {
  countryId: number;
  countryName: string;
  continent: string;
  countryCode: string;
};

export type EventMeta = {
  eventId: number;
  name: string;
  year: number;
  startAt: string;
  endsAt: string;
  active: boolean;
};

export type TargetMeta = {
  targetId: number;
  name: string;
};

export type CountryCountView = {
  countryId: number;
  countryName: string;
  wishCount: number;
};

export type CategoryCountView = {
  categoryId: number;
  categoryName: string;
  wishCount: number;
};

export type TargetCountView = {
  targetId: number;
  targetName: string;
  wishCount: number;
};

export type StatsHourlyRequest = {
  eventId: number;
  hours?: number;
  countryId?: number;
  categoryId?: number;
};

export type ApiListResponse<T> = ApiResponse<T[]>;
export type ApiTargetDetailResponse = ApiResponse<TargetMeta>;

