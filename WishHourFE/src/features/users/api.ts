import apiClient from '../../lib/axios';
import type { ApiResponse } from '../auth/types';

export interface SentWishItem {
  wishId: number;
  country?: string | null;
  nickname?: string | null;
  content: string;
  status: string;
  recipientType?: 'USER' | 'TARGET' | null;
  recipientUser?: string | null;
  recipientTarget?: string | null;
  createdAt: string;
}

export interface InboxWishItem {
  wishId: number;
  country?: string | null;
  nickname?: string | null;
  preview: string;
  status?: string | null;
  recipientUser?: string | null;
  recipientTarget?: string | null;
  recipientType?: 'USER' | 'TARGET' | null;
  createdAt: string;
}

export interface CursorPageData<T> {
  items: T[];
  nextCursor: string | null;
  hasNext: boolean;
}

export interface OffsetPageData<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface SentWishParams {
  page?: number;
  size?: number;
  sortField?: 'createdAt';
  keyword?: string;
}

export interface InboxWishParams {
  page?: number;
  size?: number;
  searchField?: 'content';
  keyword?: string;
  sortField?: 'createdAt';
  sortType?: 'DESC' | 'ASC';
}

export interface MyProfile {
  userId?: number | null;
  email?: string | null;
  nickname?: string | null;
  role?: string | null;
  allowAnonymousWish?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface WishCountry {
  id: number;
  countryName: string;
  continent: string;
  countryCode: string;
}

export interface WishDetail {
  wishId: number;
  country?: string | null;
  nickname?: string | null;
  content: string;
  status: 'ACTIVE' | 'HIDDEN' | 'DELETED' | 'REPORTED';
  recipientType: 'USER' | 'TARGET';
  recipientUser?: string | null;
  recipientTarget?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  eventId?: number | null;
}

export interface UpdateMyProfileRequest {
  nickname?: string | null;
  allowAnonymousWish?: boolean | null;
}

export interface UpdateMyProfileResponseData {
  userId?: number | null;
  nickname?: string | null;
  allowAnonymousWish?: boolean | null;
  updatedAt?: string | null;
}

export interface UpdateMyPasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateMyPasswordResponseData {
  updatedAt?: string | null;
}

export type ReportReasonType =
  | 'SPAM'
  | 'ADVERTISEMENT'
  | 'POLITICAL'
  | 'ILLEGAL_CONTENT'
  | 'SEXUAL'
  | 'ABUSE'
  | 'FRAUD'
  | 'OTHER';

export interface ReportWishRequest {
  reasonType: ReportReasonType;
  detailReason?: string | null;
}

export interface ReportWishResponseData {
  reportId?: number | null;
  wishId?: number | null;
  reportStatus?: string | null;
  createdAt?: string | null;
}

export type SentWishListResponse = ApiResponse<OffsetPageData<SentWishItem> | null>;
export type InboxWishListResponse = ApiResponse<OffsetPageData<InboxWishItem> | null>;
export type WishDetailResponse = ApiResponse<WishDetail | null>;
export type MyProfileResponse = ApiResponse<MyProfile | null>;
export type UpdateMyProfileResponse = ApiResponse<UpdateMyProfileResponseData | null>;
export type UpdateMyPasswordResponse = ApiResponse<UpdateMyPasswordResponseData | null>;
export type ReportWishResponse = ApiResponse<ReportWishResponseData | null>;

export async function getSentWishesApi(params: SentWishParams = {}): Promise<SentWishListResponse> {
  const response = await apiClient.get('/api/v1/users/me/sentWishes', {
    params,
  });
  return response.data;
}

export async function getInboxWishesApi(
  params: InboxWishParams = {}
): Promise<InboxWishListResponse> {
  const response = await apiClient.get('/api/v1/users/me/inbox', {
    params,
  });
  return response.data;
}

export async function getWishDetailApi(wishId: number): Promise<WishDetailResponse> {
  const response = await apiClient.get(`/api/v1/wishes/${wishId}`);
  return response.data;
}

export async function getMyProfileApi(): Promise<MyProfileResponse> {
  const response = await apiClient.get('/api/v1/users/me');
  return response.data;
}

export async function updateMyProfileApi(
  data: UpdateMyProfileRequest
): Promise<UpdateMyProfileResponse> {
  const response = await apiClient.patch('/api/v1/users/me', data);
  return response.data;
}

export async function updateMyPasswordApi(
  data: UpdateMyPasswordRequest
): Promise<UpdateMyPasswordResponse> {
  const response = await apiClient.patch('/api/v1/users/me/password', data);
  return response.data;
}

export async function reportWishApi(
  wishId: number,
  data: ReportWishRequest
): Promise<ReportWishResponse> {
  const response = await apiClient.post(`/api/v1/wishes/${wishId}/reports`, data);
  return response.data;
}

export interface ShareLinkCreateResponseData {
  shareUrl?: string | null;
  token?: string | null;
}

export type ShareLinkCreateResponse = ApiResponse<ShareLinkCreateResponseData | null>;

export async function createShareLinkApi(eventId: number): Promise<ShareLinkCreateResponse> {
  const response = await apiClient.post(`/api/v1/events/${eventId}/share-links`);
  return response.data;
}

export interface ShareLinkDetailResponseData {
  shareLinkId: number;
  eventId: number;
  userId: number;
  nickname: string | null;
  token: string;
  shareUrl: string;
  expireAt: string | null;
  isActive: boolean;
  expired: boolean;
}

export type ShareLinkDetailResponse = ApiResponse<ShareLinkDetailResponseData | null>;

export async function getShareLinkApi(token: string): Promise<ShareLinkDetailResponse> {
  const response = await apiClient.get(`/api/v1/events/share-links/${token}`);
  return response.data;
}
