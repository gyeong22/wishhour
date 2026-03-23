import apiClient from '../../lib/axios';
import type { SearchResponse } from './types';

export type SearchWishesParams = {
  keyword: string;
  page?: number;
  size?: number;
  sortField?: 'createdAt';
  sortType?: 'DESC' | 'ASC';
  searchField?: 'content';
  countryId?: number;
};

export async function searchWishes(params: SearchWishesParams): Promise<SearchResponse> {
  const { data } = await apiClient.get<SearchResponse>('/api/v1/wishes', {
    params: {
      sortField: 'createdAt',
      sortType: 'DESC',
      size: 10,
      ...params,
    },
  });
  return data;
}