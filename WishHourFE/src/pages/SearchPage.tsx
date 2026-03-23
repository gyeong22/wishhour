import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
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

/** 페이지네이션 컨테이너 */
const PAGINATION_CLS = `flex items-center justify-center gap-[1.33vw] pt-[3.55vw] text-text-main md:gap-[0.8vw] md:pt-[2.13vw] lg:gap-[0.47vw] lg:pt-[1.25vw] ${TEXT_XS}`;

/** 페이지 그룹 (번호 + 구분자) */
const PAGE_GROUP = 'inline-flex items-center gap-[1.33vw] md:gap-[0.8vw] lg:gap-[0.47vw]';

/** 페이지 번호 버튼 */
const PAGE_BTN = `border-none bg-transparent text-inherit font-ui cursor-pointer disabled:opacity-45 ${TEXT_XS}`;

/** 현재 페이지 표시 배지 */
const PAGE_CURRENT =
  'inline-flex rounded-full bg-[#e4c28f] px-[0.44vw] ' +
  'h-[3.55vw] min-w-[3.55vw] items-center justify-center ' +
  'md:h-[2.13vw] md:min-w-[2.13vw] md:px-[0.26vw] ' +
  'lg:h-[1.25vw] lg:min-w-[1.25vw] lg:px-[0.16vw]';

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
// ⚠️ 더미 데이터 — DB 연결 후 삭제
// ============================================
const USE_MOCK = true; // TODO: DB 연결 후 false로 변경하거나 삭제

const MOCK_ITEMS = [
  { wishId: 101, nickname: '별빛소원', preview: '시험 잘 보게 해주세요! 이번 학기는 꼭 장학금 받고 싶어요.', createdAt: '2026-03-20T14:30:00' },
  { wishId: 102, nickname: '하늘여행', preview: '우리 가족 모두 건강하게 해주세요.', createdAt: '2026-03-19T09:15:00' },
  { wishId: 103, nickname: '달빛구름', preview: '올해 안에 취업할 수 있게 도와주세요!', createdAt: '2026-03-18T22:45:00' },
  { wishId: 104, nickname: '초록바람', preview: '세계 여행을 떠날 수 있는 기회가 생겼으면 좋겠어요.', createdAt: '2026-03-17T11:00:00' },
  { wishId: 105, nickname: '꿈꾸는곰', preview: '오래된 친구와 다시 연락이 닿았으면 좋겠습니다.', createdAt: '2026-03-16T16:20:00' },
  { wishId: 106, nickname: '새벽이슬', preview: '맛있는 거 많이 먹고 살 안 찌게 해주세요 ㅎㅎ', createdAt: '2026-03-15T08:30:00' },
  { wishId: 107, nickname: '은하수길', preview: '반려동물이 아프지 않고 오래오래 함께할 수 있길 바랍니다.', createdAt: '2026-03-14T19:50:00' },
  { wishId: 108, nickname: '햇살가득', preview: '프로젝트 무사히 마무리할 수 있게 해주세요!', createdAt: '2026-03-13T13:10:00' },
  { wishId: 109, nickname: '봄비향기', preview: '좋은 사람 만나게 해주세요~', createdAt: '2026-03-12T21:00:00' },
  { wishId: 110, nickname: '무지개꿈', preview: '올해는 꼭 운전면허 따고 싶어요.', createdAt: '2026-03-11T10:40:00' },
];

// 총 23개 항목, 3페이지 분량 (size=10)
const MOCK_ALL_ITEMS = [
  ...MOCK_ITEMS,
  { wishId: 111, nickname: '소원나무', preview: '다음 달 면접 꼭 붙게 해주세요!', createdAt: '2026-03-10T15:25:00' },
  { wishId: 112, nickname: '파란하늘', preview: '매일 아침 기분 좋게 일어날 수 있으면 좋겠어요.', createdAt: '2026-03-09T07:00:00' },
  { wishId: 113, nickname: '구름위의', preview: '부모님이 항상 건강하셨으면 좋겠습니다.', createdAt: '2026-03-08T18:30:00' },
  { wishId: 114, nickname: '코드마법사', preview: '코딩 실력이 쑥쑥 늘었으면!', createdAt: '2026-03-07T12:15:00' },
  { wishId: 115, nickname: '반짝별님', preview: '이번 주말에 날씨가 좋았으면 좋겠어요.', createdAt: '2026-03-06T09:45:00' },
  { wishId: 116, nickname: '은빛달님', preview: '새로운 취미를 찾고 싶어요.', createdAt: '2026-03-05T20:10:00' },
  { wishId: 117, nickname: '노을빛', preview: '영어 회화를 유창하게 할 수 있게 해주세요.', createdAt: '2026-03-04T11:30:00' },
  { wishId: 118, nickname: '꽃잎비', preview: '올해는 저축 목표를 꼭 달성하고 싶습니다.', createdAt: '2026-03-03T14:00:00' },
  { wishId: 119, nickname: '티켓마스터', preview: '좋아하는 가수 콘서트 티켓팅 성공하게 해주세요!', createdAt: '2026-03-02T17:20:00' },
  { wishId: 120, nickname: '감사한마음', preview: '내 소원을 들어줘서 고마워요 :)', createdAt: '2026-03-01T23:59:00' },
  { wishId: 121, nickname: '벚꽃러버', preview: '봄이 빨리 왔으면 좋겠어요. 벚꽃 보고 싶다!', createdAt: '2026-02-28T10:00:00' },
  { wishId: 122, nickname: '힐링요정', preview: '스트레스 없는 하루를 보내고 싶어요.', createdAt: '2026-02-27T16:45:00' },
  { wishId: 123, nickname: '맛집헌터', preview: '맛집 탐방 많이 다닐 수 있는 한 해가 되길!', createdAt: '2026-02-26T12:30:00' },
];

function getMockPage(pageNum: number, size: number): SearchResponseData {
  const start = pageNum * size;
  const content = MOCK_ALL_ITEMS.slice(start, start + size);
  const totalPages = Math.ceil(MOCK_ALL_ITEMS.length / size);
  return {
    content,
    page: pageNum,
    size,
    totalElements: MOCK_ALL_ITEMS.length,
    totalPages,
    hasNext: pageNum < totalPages - 1,
  };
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

    // ⚠️ 더미 모드 — DB 연결 후 삭제
    if (USE_MOCK) {
      setSearchData(getMockPage(page, 10));
      return;
    }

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
                {searchData && searchData.totalPages >= 1 && (
                  <nav className={PAGINATION_CLS} aria-label="검색 결과 페이지네이션">
                    <button
                      type="button"
                      className={PAGE_BTN}
                      onClick={() => handlePageChange(Math.max(page - 1, 0))}
                      disabled={page === 0}
                      aria-label="이전 페이지"
                    >
                      ◀
                    </button>
                    {visiblePages.map((pageIdx, visibleIndex) => (
                      <span key={pageIdx} className={PAGE_GROUP}>
                        <button
                          type="button"
                          className={`${PAGE_BTN} ${page === pageIdx ? PAGE_CURRENT : ''}`}
                          onClick={() => handlePageChange(pageIdx)}
                        >
                          {pageIdx + 1}
                        </button>
                        {visibleIndex < visiblePages.length - 1 ? (
                          <span className={TEXT_XS} aria-hidden="true">|</span>
                        ) : null}
                      </span>
                    ))}
                    <button
                      type="button"
                      className={PAGE_BTN}
                      onClick={() => handlePageChange(Math.min(page + 1, searchData.totalPages - 1))}
                      disabled={!searchData.hasNext}
                      aria-label="다음 페이지"
                    >
                      ▶
                    </button>
                  </nav>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </CityBackground>
  );
}
