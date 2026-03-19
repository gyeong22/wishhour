import apiClient from '../../lib/axios';

export type CreateWishRequest = {
  content: string;
  nickname: string;
  recipientTarget: string | null;
  eventId: number | null;
  categoryId: number | null;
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
  const { data } = await apiClient.post<CreateWishResponse>('/api/v1/wishes', body, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return data;
}