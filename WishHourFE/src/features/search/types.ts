// ============================================
// 검색 결과 타입
// ============================================
export type WishSearchResult = {
  wishId: number;
  preview: string;
  createdAt: string; // ISO 8601 형식
};

export type SearchResponseData = {
  wishes: WishSearchResult[];
  nextCursor: string | null;
  hasNext: boolean;
};

export type SearchResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: SearchResponseData;
};