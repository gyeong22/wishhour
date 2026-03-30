// ============================================
// 검색 결과 타입
// ============================================

export type RecipientType = 'USER' | 'TARGET';
export type WishStatus = 'ACTIVE' | 'HIDDEN' | 'DELETED' | 'REPORTED';

export type WishSearchResult = {
  wishId: number;
  country: string;
  nickname: string;
  content: string;
  recipientType: RecipientType;
  recipientUser: string | null;
  recipientTarget: string | null;
  createdAt: string; // ISO 8601 형식
  eventId: number;
  preview: string;
  status: WishStatus;
};

export type SearchResponseData = {
  content: WishSearchResult[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

export type SearchResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: SearchResponseData;
};