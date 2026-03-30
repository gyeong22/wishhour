// ============================================
// ✏️ 크기 토큰 — 여기서 수정하세요
// ============================================

const TEXT_XS =
  'text-[3.55vw] md:text-[2.13vw] lg:text-[1.25vw]';

/** 페이지네이션 전체 컨테이너 */
const PAGINATION =
  `flex items-center justify-center gap-[1.33vw] pt-[3.55vw] text-text-main ` +
  `md:gap-[0.8vw] md:pt-[2.13vw] ` +
  `lg:gap-[0.47vw] lg:pt-[1.25vw] ${TEXT_XS}`;

/** 번호 + 구분자 묶음 */
const PAGE_GROUP = 'inline-flex items-center gap-[1.33vw] md:gap-[0.8vw] lg:gap-[0.47vw]';

/** 일반 페이지 버튼 (배경 없음) */
const PAGE_BTN =
  `border-none bg-transparent text-inherit font-ui cursor-pointer disabled:opacity-45 ${TEXT_XS}`;

/** 현재 페이지 버튼 (연주황색 원) — bg-transparent 없이 별도 정의 */
const PAGE_BTN_CURRENT =
  `border-none font-ui cursor-pointer ${TEXT_XS} ` +
  `inline-flex rounded-full bg-[#e4c28f] ` +
  `h-[3.55vw] min-w-[3.55vw] px-[0.44vw] items-center justify-center ` +
  `md:h-[2.13vw] md:min-w-[2.13vw] md:px-[0.26vw] ` +
  `lg:h-[1.25vw] lg:min-w-[1.25vw] lg:px-[0.16vw]`;

/** 구분자 | */
const DIVIDER = TEXT_XS;

// ============================================
// Props
// ============================================

type PaginationNavProps = {
  page: number;
  totalPages: number;
  visiblePages: number[];
  onPageChange: (nextPage: number) => void;
  ariaLabel?: string;
};

// ============================================
// PaginationNav
// ============================================

export default function PaginationNav({
  page,
  totalPages,
  visiblePages,
  onPageChange,
  ariaLabel = '페이지네이션',
}: PaginationNavProps) {
  if (totalPages < 1) return null;

  return (
    <nav className={PAGINATION} aria-label={ariaLabel}>

      {/* 이전 페이지 */}
      <button
        type="button"
        className={PAGE_BTN}
        onClick={() => onPageChange(Math.max(page - 1, 0))}
        disabled={page === 0}
        aria-label="이전 페이지"
      >
        ◀
      </button>

      {/* 페이지 번호 목록 */}
      {visiblePages.map((pageIdx, visibleIndex) => (
        <span key={pageIdx} className={PAGE_GROUP}>
          <button
            type="button"
            // 현재 페이지는 bg-transparent 없는 별도 클래스 사용
            className={page === pageIdx ? PAGE_BTN_CURRENT : PAGE_BTN}
            onClick={() => onPageChange(pageIdx)}
            aria-current={page === pageIdx ? 'page' : undefined}
          >
            {pageIdx + 1}
          </button>
          {visibleIndex < visiblePages.length - 1 && (
            <span className={DIVIDER} aria-hidden="true">|</span>
          )}
        </span>
      ))}

      {/* 다음 페이지 */}
      <button
        type="button"
        className={PAGE_BTN}
        onClick={() => onPageChange(Math.min(page + 1, totalPages - 1))}
        disabled={page >= totalPages - 1}
        aria-label="다음 페이지"
      >
        ▶
      </button>

    </nav>
  );
}
