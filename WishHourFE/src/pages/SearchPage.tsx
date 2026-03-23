import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import PaginationNav from '../components/common/PaginationNav';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import GoldButton from '../components/ui/GoldButton';
import { searchWishes } from '../features/search/api';
import type { SearchResponseData } from '../features/search/types';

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
  btnBg:      '#2a2142',
  btnBgHover: '#3a2e5a',
  btnText:    '#ffffff',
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

  // 검색창 행 — MyPage BOARD_MAX_W와 동일한 너비
  searchRow: [
    'mb-[3vw] flex gap-[2vw]',
    'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]',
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

  // 상태 텍스트 ("검색 중..." / "검색 결과")
  // - 색상: text-white/70
  statusText: [
    'text-text-white/70',
    'mb-[2vw] text-[3vw]',
    'md:mb-[1.2vw] md:text-[1.7vw]',
    'lg:mb-[0.7vw] lg:text-[0.85vw]',
  ].join(' '),

} as const;

// ============================================
// ✏️ 텍스트 크기 토큰
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 텍스트 — 기본 소형 (12px 기준) */
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
/** 텍스트 — 소형 (15px 기준) */
const TEXT_SM = 'text-[3.33vw] md:text-[2vw] lg:text-[1.17vw]';

// ============================================
// ✏️ 패널 + 편지 목록 + 페이지네이션 토큰
// MyPage와 동일한 디자인
// ============================================

/** 게시판 컨테이너 너비 — MyPage와 동일 */
const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 패널 (결과 카드) */
const PANEL =
  'w-full flex flex-col justify-between overflow-hidden ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 소원 목록 — 고정 높이 + 내부 스크롤
 *  모바일/태블릿은 세로 공간이 넉넉해서 vw 기준으로 더 늘림
 *  데스크톱은 MyPage와 동일한 23vw 유지 */
const WISH_LIST = 'flex flex-col min-h-[90vw] max-h-[90vw] overflow-y-auto md:min-h-[50vw] md:max-h-[50vw] lg:min-h-[28vw] lg:max-h-[28vw]';

/** 소원 편지 버튼 */
const LETTER_BTN = 'w-full border-none bg-transparent p-0 text-left cursor-pointer';

/** 소원 편지 본문 */
const LETTER = 'border-b border-dashed border-[rgba(73,68,97,0.45)] py-[2.22vw] md:py-[1.3vw] lg:py-[0.78vw]';

/** 소원 편지 헤더 (FROM + 날짜) */
const LETTER_HEADER = `flex items-center justify-between mb-[0.89vw] text-text-main md:mb-[0.53vw] lg:mb-[0.31vw] ${TEXT_XS}`;

/** 소원 편지 메시지 */
const LETTER_MSG = `m-0 text-text-main leading-[1.2] break-keep ${TEXT_XS}`;

/** 목록 하단 (페이지네이션 영역) */
const LIST_FOOTER = 'min-h-[8vw] pt-[1.77vw] md:min-h-[4.8vw] md:pt-[1.06vw] lg:min-h-[2.8vw] lg:pt-[0.47vw]';


/** 빈 목록 텍스트 */
const TEXT_EMPTY = `m-auto text-center text-[#4a4666] ${TEXT_SM}`;

// ============================================
// 페이지네이션 헬퍼
// ============================================
function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 0) return [];
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i);
  const start = Math.min(Math.max(currentPage - 2, 0), totalPages - 5);
  return Array.from({ length: 5 }, (_, i) => start + i);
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
  const [page, setPage] = useState(0);

  const prevQueryRef = useRef(query);
  useEffect(() => {
    if (prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setPage(0);
    }
  }, [query]);

  useEffect(() => {
    if (query === '') { setSearchData(null); return; }

    setIsLoading(true);
    searchWishes({ keyword: query, page, size: 10, searchField: 'content', sortField: 'createdAt', sortType: 'DESC' })
      .then((res) => {
        if (res.success) setSearchData(res.data);
        else setSearchData({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, hasNext: false });
      })
      .catch(() => setSearchData({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, hasNext: false }))
      .finally(() => setIsLoading(false));
  }, [query, page]);

  const handleSearch = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed === '') return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [inputValue, navigate]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visiblePages = getVisiblePages(page, searchData?.totalPages ?? 0);
  const totalElements = searchData?.totalElements ?? 0;

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-[12.22vw]">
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
          <div className={BOARD_MAX_W}>
            <p className={CLS.statusText}>
              {isLoading ? '검색 중...' : `"${query}"를 위해 빈 소원 ${totalElements}개`}
            </p>

            {/* 패널 — MyPage처럼 항상 표시, 내부 상태만 변경 */}
            <div className={PANEL}>
              <div className={WISH_LIST}>
                {isLoading ? (
                  <p className={TEXT_EMPTY}>검색 중입니다.</p>
                ) : !searchData || searchData.content.length === 0 ? (
                  <p className={TEXT_EMPTY}>
                    "{query}"를 위해{'\n'}첫 소원을 빌어봐...!
                  </p>
                ) : (
                  searchData.content.map((result, index) => (
                    <article
                      key={result.wishId}
                      className={`${LETTER}${index === searchData.content.length - 1 ? ' border-b-0' : ''}`}
                    >
                      <header className={LETTER_HEADER}>
                        <span>FROM. {result.nickname || '-'}</span>
                        <time>{formatDate(result.createdAt)}</time>
                      </header>
                      <p className={LETTER_MSG}>{result.preview || '소원 내용이 없습니다.'}</p>
                    </article>
                  ))
                )}
              </div>

              {/* 페이지네이션 */}
              <div className={LIST_FOOTER}>
                <PaginationNav
                  page={page}
                  totalPages={searchData?.totalPages ?? 0}
                  visiblePages={visiblePages}
                  onPageChange={handlePageChange}
                  ariaLabel="검색 결과 페이지네이션"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </CityBackground>
  );
}
