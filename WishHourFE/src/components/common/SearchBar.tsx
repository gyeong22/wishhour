// ============================================
// SearchBar — 검색 입력 + 버튼 공통 컴포넌트
// SearchPage, AnalysisPage 등에서 공용으로 사용
//
// 사용법:
//   <SearchBar value={v} onChange={setV} onSearch={fn} />
//   suggestions 드롭다운이 필요하면 suggestDropdown prop으로 주입
// ============================================

import { type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import GoldButton from '../ui/GoldButton';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

const ROW =
  'flex gap-[2vw] ' +
  'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw] ' +
  'md:gap-[1.2vw] ' +
  'lg:gap-[0.7vw]';

const INPUT_WRAP =
  'relative flex flex-1 items-center backdrop-blur-sm ' +
  'rounded-[1.7vw] border border-white/25 bg-white/10 ' +
  'md:rounded-[1vw] lg:rounded-[0.6vw]';

const ICON =
  'shrink-0 text-search-gold-icon ' +
  'ml-[2.5vw] h-[3.5vw] w-[3.5vw] ' +
  'md:ml-[1.5vw] md:h-[2vw] md:w-[2vw] ' +
  'lg:ml-[0.9vw] lg:h-[1.2vw] lg:w-[1.2vw]';

const INPUT =
  'w-full bg-transparent outline-none ' +
  'text-text-white placeholder:text-search-gold-placeholder ' +
  'h-[10vw] px-[2vw] text-[3.5vw] ' +
  'md:h-[5.5vw] md:px-[1.2vw] md:text-[2vw] ' +
  'lg:h-[2.8vw] lg:px-[0.7vw] lg:text-[1vw]';

/** 버튼 크기 — GoldButton className 오버라이드 */
const BTN =
  'shrink-0 ' +
  'h-[10vw] w-[20vw] rounded-[1.7vw] text-[3.5vw] ' +
  'md:h-[5.5vw] md:w-[12vw] md:rounded-[1vw] md:text-[2vw] ' +
  'lg:h-[2.8vw] lg:w-[7vw] lg:rounded-[0.6vw] lg:text-[1vw]';

const BTN_BG       = '#2a2142';
const BTN_BG_HOVER = '#3a2e5a';
const BTN_TEXT     = '#ffffff';

// ============================================
// 타입
// ============================================

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  /** Enter / 방향키 등 키보드 핸들링이 필요할 때 주입 */
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  /** 자동완성 드롭다운 노출 조건 판단에 사용 */
  onFocus?: () => void;
  placeholder?: string;
  buttonLabel?: string;
  /** 자동완성 드롭다운 — inputWrap 안에 absolute로 렌더링됨 */
  suggestDropdown?: ReactNode;
  /** 외부 클릭 감지용 ref (SearchPage의 suggestWrapRef 전달) */
  inputWrapRef?: RefObject<HTMLDivElement | null>;
  /** 검색 행 전체 클래스 오버라이드 (기본: ROW) */
  className?: string;
};

// ============================================
// 컴포넌트
// ============================================

export default function SearchBar({
  value,
  onChange,
  onSearch,
  onKeyDown,
  onFocus,
  placeholder = '검색어를 입력해줘',
  buttonLabel = '검색',
  suggestDropdown,
  inputWrapRef,
  className,
}: SearchBarProps) {
  return (
    <div className={className ?? ROW}>
      <div ref={inputWrapRef} className={INPUT_WRAP}>
        {/* 돋보기 아이콘 */}
        <svg
          className={ICON}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          placeholder={placeholder}
          className={INPUT}
        />

        {/* 자동완성 드롭다운 (optional) */}
        {suggestDropdown}
      </div>

      <GoldButton
        onClick={onSearch}
        className={BTN}
        color={BTN_BG}
        hoverColor={BTN_BG_HOVER}
        textColor={BTN_TEXT}
      >
        {buttonLabel}
      </GoldButton>
    </div>
  );
}
