export type StaticCategoryMeta = {
  categoryId: number;
  categoryName: string;
};

export const STATIC_STATS_CATEGORIES: StaticCategoryMeta[] = [
  { categoryId: 1, categoryName: '사람' },
  { categoryId: 2, categoryName: '동물' },
  { categoryId: 3, categoryName: '식물/자연' },
  { categoryId: 4, categoryName: '국가/지역' },
  { categoryId: 5, categoryName: '조직/집단' },
  { categoryId: 6, categoryName: '팀/스포츠' },
  { categoryId: 7, categoryName: '지구/환경' },
  { categoryId: 8, categoryName: '가상인물/캐릭터' },
  { categoryId: 9, categoryName: '사물/개념' },
  { categoryId: 10, categoryName: '기타' },
];

export function getStaticCategoryName(categoryId: number): string {
  return STATIC_STATS_CATEGORIES.find((category) => category.categoryId === categoryId)?.categoryName
    ?? `카테고리 ${categoryId}`;
}

