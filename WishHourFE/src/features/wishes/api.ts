import apiClient from '../../lib/axios';

export type CreateWishRequest = {
  content: string;
  nickname: string;
  recipientType: 'TARGET' | 'USER';
  recipientTarget?: string | null;
  shareToken?: string | null;
  eventId?: number | null;
  categoryId?: number | null;
};

export type CreateWishResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: {
    wishId: number;
  };
};

export async function createWish(body: CreateWishRequest): Promise<CreateWishResponse> {
  const idempotencyKey = crypto.randomUUID();
  const { data } = await apiClient.post<CreateWishResponse>('/api/v1/wishes/ingest', body, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return data;
}

  export type TargetSuggestion = {
    targetId: number;
    name: string;
    score: number;
  };

  type TargetSuggestionApiResponse = {
    success: boolean;
    code: string;
    message: string | null;
    data: TargetSuggestion[];
  };

  export async function fetchTargetSuggestions(
    q: string,
    size = 3
  ): Promise<TargetSuggestion[]> {
    const keyword = q.trim();
    if (!keyword) return [];

    const { data } = await apiClient.get<TargetSuggestionApiResponse>(
      '/api/v1/wishes/targets/suggest',
      { params: { q: keyword, size } }
    );

    return data.data ?? [];
  }
