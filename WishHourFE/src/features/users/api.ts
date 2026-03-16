import apiClient from '../../lib/axios';
import type { ApiResponse } from '../auth/types';

export interface WishListItem {
  id: number | string;
  recipient?: string | null;
  sender?: string | null;
  title?: string | null;
  content?: string | null;
  message?: string | null;
  createdAt?: string | null;
  sentAt?: string | null;
  receivedAt?: string | null;
  date?: string | null;
}

export interface MyProfile {
  email?: string | null;
  nickname?: string | null;
}

export interface UpdateNicknameRequest {
  nickname: string;
}

export type WishListResponse = ApiResponse<WishListItem[] | { content?: WishListItem[] } | null>;
export type MyProfileResponse = ApiResponse<MyProfile | null>;
export type UpdateNicknameResponse = ApiResponse<MyProfile | null>;

export async function getSentWishesApi(): Promise<WishListResponse> {
  const response = await apiClient.get('/api/v1/users/me/sentWishes');
  return response.data;
}

export async function getInboxWishesApi(): Promise<WishListResponse> {
  const response = await apiClient.get('/api/v1/users/me/inbox');
  return response.data;
}

export async function getMyProfileApi(): Promise<MyProfileResponse> {
  const response = await apiClient.get('/api/v1/users/me');
  return response.data;
}

export async function updateNicknameApi(
  data: UpdateNicknameRequest
): Promise<UpdateNicknameResponse> {
  const response = await apiClient.patch('/api/v1/users/nickname', data);
  return response.data;
}
