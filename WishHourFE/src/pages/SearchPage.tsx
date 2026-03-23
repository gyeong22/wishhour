import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import GoldButton from '../components/ui/GoldButton';
import { searchWishes } from '../features/search/api';
import type { SearchResponseData, WishSearchResult } from '../features/search/types';

// ============================================
// 날짜 포맷 유틸
// ============================================
function formatDate(isoString: string): string {
  const d = new Date(isoString);
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yy}.${mm}.${dd}. ${hh}:${min}`;
}

// ============================================
// ✏️ 색상값 — 여기서 수정하세요
// ============================================
const C = {
  gold:            '#ffffff',
  goldIcon:        'rgba(255,213,145,0.5)',
  goldPlaceholder: 'rgba(247,217,167,0.4)',
  cardText:        '#2a2535',
  cardBg:          'rgba(221,221,221,0.85)',
  inputBg:         'rgba(255,255,255,0.1)',
  inputBorder:     'rgba(255,255,255,0.25)',
  btnBg:           '#2a2142',
  btnBgHover:      '#3a2e5a',
  btnText:         '#ffffff',
} as const;

// ============================================
// Tailwind 클래스 상수 — ⚠️ 클래스는 반드시 완전한 정적 문자열이어야 함
// (template literal로 동적 조합하면 Tailwind JIT가 감지 못함!)
// 색상값은 위 C 객체를 참고해서 직접 작성
// 비율 기준: 데스크톱 35vw → 태블릿 ×1.71(60vw) → 모바일 ×2.43(85vw)
// ============================================

// ============================================
// 페이지 레이아웃 클래스
// 색상: @theme(index.css) → text-text-white, text-search-card-text 등
// 배경: :root(index.css) → bg-[var(--search-card-bg)]
// 반응형: 모바일(기본) → md(태블릿 768px) → lg(데스크톱 1024px)
// ============================================
const CLS = {

  // 페이지 컨테이너
  // - 상단 여백(pt): 모바일 20vw / 태블릿 12vw / 데스크톱 6vw
  // - 텍스트 색상: text-white (@theme --color-text-white)
  page: [
    'relative z-10 flex flex-col items-center',
    'text-text-white',
    'pt-[calc(5vh+20vw)] md:pt-[calc(5vh+12vw)] lg:pt-[calc(5vh+6vw)]',
  ].join(' '),

  // 검색창 행
  // - 너비(w): 모바일 85vw / 태블릿 60vw / 데스크톱 35vw
  // - 간격(gap): 모바일 2vw / 태블릿 1.2vw / 데스크톱 0.7vw
  searchRow: [
    'mb-[3vw] flex gap-[2vw]',
    'w-[85vw] md:w-[60vw] lg:w-[35vw]',
    'md:mb-[1.75vw] md:gap-[1.2vw]',
    'lg:mb-[1vw] lg:gap-[0.7vw]',
  ].join(' '),

  // 검색 입력 래퍼
  // - 모서리(rounded): 모바일 1.7vw / 태블릿 1vw / 데스크톱 0.6vw
  // - 테두리: white/25, 배경: white/10
  inputWrap: [
    'relative flex flex-1 items-center backdrop-blur-sm',
    'rounded-[1.7vw] border border-white/25 bg-white/10',
    'md:rounded-[1vw] lg:rounded-[0.6vw]',
  ].join(' '),

  // 검색 아이콘
  // - 크기(w,h): 모바일 3.5vw / 태블릿 2vw / 데스크톱 1.2vw
  // - 색상: search-gold-icon (@theme)
  searchIcon: [
    'shrink-0 text-search-gold-icon',
    'ml-[2.5vw] h-[3.5vw] w-[3.5vw]',
    'md:ml-[1.5vw] md:h-[2vw] md:w-[2vw]',
    'lg:ml-[0.9vw] lg:h-[1.2vw] lg:w-[1.2vw]',
  ].join(' '),

  // 검색 입력 필드
  // - 높이(h): 모바일 10vw / 태블릿 5.5vw / 데스크톱 2.8vw
  // - 글자(text): 모바일 3.5vw / 태블릿 2vw / 데스크톱 1vw
  // - 색상: text-white, placeholder: search-gold-placeholder (@theme)
  input: [
    'w-full bg-transparent outline-none',
    'text-text-white placeholder:text-search-gold-placeholder',
    'h-[10vw] px-[2vw] text-[3.5vw]',
    'md:h-[5.5vw] md:px-[1.2vw] md:text-[2vw]',
    'lg:h-[2.8vw] lg:px-[0.7vw] lg:text-[1vw]',
  ].join(' '),

  // 검색 버튼
  // - 크기(w×h): 모바일 20×10vw / 태블릿 12×5.5vw / 데스크톱 7×2.8vw
  searchBtn: [
    'shrink-0',
    'h-[10vw] w-[20vw] rounded-[1.7vw] text-[3.5vw]',
    'md:h-[5.5vw] md:w-[12vw] md:rounded-[1vw] md:text-[2vw]',
    'lg:h-[2.8vw] lg:w-[7vw] lg:rounded-[0.6vw] lg:text-[1vw]',
  ].join(' '),

  // 검색 결과 영역 — 너비만 반응형
  resultArea: 'w-[85vw] md:w-[60vw] lg:w-[35vw]',

  // 상태 텍스트 ("검색 중..." / "검색 결과")
  // - 색상: text-white/70
  statusText: [
    'text-text-white/70',
    'mb-[2vw] text-[3vw]',
    'md:mb-[1.2vw] md:text-[1.7vw]',
    'lg:mb-[0.7vw] lg:text-[0.85vw]',
  ].join(' '),

  // 결과 없음 카드
  // - 최소 높이(min-h): 모바일 55vw / 태블릿 32vw / 데스크톱 18vw
  // - 모서리(rounded): 모바일 1.5vw / 태블릿 0.9vw / 데스크톱 0.5vw
  // - 배경: --search-card-bg (index.css :root에서 수정)
  emptyWrap: [
    'flex items-center justify-center',
    'bg-[var(--search-card-bg)]',
    'min-h-[55vw] rounded-[1.5vw]',
    'md:min-h-[32vw] md:rounded-[0.9vw]',
    'lg:min-h-[18vw] lg:rounded-[0.5vw]',
  ].join(' '),

  // 결과 없음 텍스트
  // - 색상: search-card-text (@theme)
  emptyText: [
    'text-center font-bold leading-relaxed',
    'text-search-card-text',
    'text-[3.5vw] md:text-[2vw] lg:text-[1.1vw]',
  ].join(' '),

  // 결과 카드 목록 — 간격(gap)만 반응형
  cardList: 'flex flex-col gap-[2.5vw] md:gap-[1.5vw] lg:gap-[0.8vw]',

} as const;

// ============================================
// 검색 결과 카드 클래스
// ============================================
const CARD = {

  // 카드 컨테이너
  // - 모서리(rounded): 모바일 1.2vw / 태블릿 0.7vw / 데스크톱 0.4vw
  // - 안쪽 여백(px,py): 모바일 3×2.5vw / 태블릿 2×1.5vw / 데스크톱 1.2×0.9vw
  // - 배경: --search-card-bg (index.css :root에서 수정)
  wrap: [
    'bg-[var(--search-card-bg)]',
    'rounded-[1.2vw] px-[3.0vw] py-[2.5vw]',
    'md:rounded-[0.7vw] md:px-[2vw] md:py-[1.5vw]',
    'lg:rounded-[0.4vw] lg:px-[1.2vw] lg:py-[0.9vw]',
  ].join(' '),

  // 날짜 — 색상: card-text/50 (반투명)
  date: 'text-[2.4vw] text-search-card-text/50 md:text-[1.4vw] lg:text-[0.75vw]',

  // 구분선 — 색상: card-text/15
  divider: 'my-[1.5vw] border-t border-search-card-text/15 md:my-[0.9vw] lg:my-[0.5vw]',

  // 소원 미리보기 — 색상: card-text/80
  preview: 'text-[2.8vw] leading-relaxed text-search-card-text/80 md:text-[1.6vw] lg:text-[0.85vw]',

} as const;

// ============================================
// 페이지네이션 클래스
// ============================================
const PAGINATION = {
  // 컨테이너 — 색상: text-white
  wrap: [
    'flex items-center justify-center text-text-white',
    'mt-[3vw] gap-[4vw]',
    'md:mt-[1.75vw] md:gap-[2.5vw]',
    'lg:mt-[1vw] lg:gap-[1.5vw]',
  ].join(' '),

  // 이전/다음 버튼
  btn: 'text-[3.5vw] disabled:opacity-30 md:text-[2vw] lg:text-[1vw]',
} as const;

// ============================================
// 검색 결과 카드
// ============================================
type WishResultCardProps = { result: WishSearchResult };

function WishResultCard({ result }: WishResultCardProps) {
  return (
    <div className={CARD.wrap}>
      <div className="flex items-baseline justify-end">
        <span className={CARD.date}>{formatDate(result.createdAt)}</span>
      </div>
      <div className={CARD.divider} />
      <p className={CARD.preview}>{result.preview}</p>
    </div>
  );
}

// ============================================
// 커서 기반 페이지네이션
// ============================================
type CursorPaginationProps = {
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

function CursorPagination({ hasPrev, hasNext, onPrev, onNext }: CursorPaginationProps) {
  return (
    <div className={PAGINATION.wrap}>
      <button onClick={onPrev} disabled={!hasPrev} className={PAGINATION.btn} aria-label="이전 페이지">◀</button>
      <button onClick={onNext} disabled={!hasNext} className={PAGINATION.btn} aria-label="다음 페이지">▶</button>
    </div>
  );
}

// ============================================
// SearchPage
// ============================================
export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const [inputValue, setInputValue] = useState(query);
  const [searchData, setSearchData] = useState<SearchResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([]);
  const [currentCursor, setCurrentCursor] = useState<string | undefined>(undefined);

  const prevQueryRef = useRef(query);
  useEffect(() => {
    if (prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setCursorStack([]);
      setCurrentCursor(undefined);
    }
  }, [query]);

  useEffect(() => {
    if (query === '') { setSearchData(null); return; }
    setIsLoading(true);
    searchWishes({ keyword: query, cursor: currentCursor, size: 10 })
      .then((res) => {
        if (res.success) setSearchData(res.data);
        else setSearchData({ items: [], nextCursor: null, hasNext: false });
      })
      .catch(() => setSearchData({ items: [], nextCursor: null, hasNext: false }))
      .finally(() => setIsLoading(false));
  }, [query, currentCursor]);

  const handleSearch = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed === '') return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [inputValue, navigate]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleNext = () => {
    if (!searchData?.nextCursor) return;
    setCursorStack((prev) => [...prev, currentCursor]);
    setCurrentCursor(searchData.nextCursor);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setCursorStack((prev) => {
      const newStack = [...prev];
      const prevCursor = newStack.pop();
      setCurrentCursor(prevCursor);
      return newStack;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      <div className={CLS.page}>

        {/* 검색창 */}
        <div className={CLS.searchRow}>
          <div className={CLS.inputWrap}>
            <svg className={CLS.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="검색어를 입력해줘"
              className={CLS.input}
            />
          </div>
          <GoldButton onClick={handleSearch} className={CLS.searchBtn} color={C.btnBg} hoverColor={C.btnBgHover} textColor={C.btnText}>검색</GoldButton>
        </div>

        {/* 검색 결과 */}
        {query !== '' && (
          <div className={CLS.resultArea}>
            <p className={CLS.statusText}>
              {isLoading ? '검색 중...' : `"${query}" 를 위해 빈 소원`}
            </p>

            {!isLoading && searchData !== null && (
              <>
                {searchData.items.length === 0 ? (
                  <div className={CLS.emptyWrap}>
                    <p className={CLS.emptyText}>
                      "{query}"를 위해<br />첫 소원을 빌어봐...!
                    </p>
                  </div>
                ) : (
                  <div className={CLS.cardList}>
                    {searchData.items.map((result) => (
                      <WishResultCard key={result.wishId} result={result} />
                    ))}
                  </div>
                )}

                {(cursorStack.length > 0 || searchData.hasNext) && (
                  <CursorPagination
                    hasPrev={cursorStack.length > 0}
                    hasNext={searchData.hasNext}
                    onPrev={handlePrev}
                    onNext={handleNext}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </CityBackground>
  );
}
