import cloud, { type Word } from 'd3-cloud';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import ScrollArrow, { SCROLL_ARROW_KEYFRAMES } from '../components/common/ScrollArrow';
import SideMenu from '../components/common/SideMenu';
import { PIXEL_SCROLL_CLASS, PIXEL_SCROLL_CSS } from '../components/common/pixelScroll';
import { fetchCountryCountView, fetchTargetCountView } from '../features/stats/api';
import { CURRENT_EVENT_ID } from '../lib/event';
import type { CountryCountView, TargetCountView } from '../features/stats/types';

// ============================================
// 타입
// ============================================

type KeywordItem = {
  keyword: string;
  count: number;
};

// d3-cloud Word 타입에 color, pct 필드 확장
type CloudWord = Word & { color: string; pct: string };

type RankItem = {
  name: string;
  count: number;
};

// ============================================
// Mock 데이터 — 키워드 API 연결 전 임시값
// ============================================

const MOCK_KEYWORDS: KeywordItem[] = [
  { keyword: '취업', count: 1251898 },
  { keyword: '행복', count: 813521 },
  { keyword: '건강', count: 593912 },
  { keyword: '사랑', count: 423100 },
  { keyword: '합격', count: 380000 },
  { keyword: '평화', count: 310000 },
  { keyword: '성공', count: 290000 },
];

// ============================================
// 텍스트 / 레이블
// ============================================

const SEARCH_PLACEHOLDER = '통계 결과 검색어';
const SEARCH_BUTTON_LABEL = '검색';
const WORD_CLOUD_ARIA_LABEL = '소원 키워드 워드클라우드';
const EMPTY_DATA_LABEL = '데이터가 없습니다.';
const LOADING_LABEL = '불러오는 중...';

const KEYWORD_SECTION_TITLE = '내가 받은 소원 키워드';
const COUNTRY_SECTION_TITLE = '나라별 소원수';
const PERSON_SECTION_TITLE = '사람별 소원수';
const ANIMAL_SECTION_TITLE = '동물별 소원수';
const ANIMAL_ICON_ALT = '동물 아이콘';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 최대 너비 (lg: 31.25vw ≈ 450px@1440) */
const CARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 카드 고정 높이 — 뷰포트 내부 스크롤 영역 크기 (lg: 36vw ≈ 518px@1440) */
const CARD_FRAME_H = 'h-[100.41vw] md:h-[65vw] lg:h-[36vw]';
const CARD_FRAME = `relative ${CARD_FRAME_H}`;

/** 메인 카드 — 테두리·배경·패딩 (MyPage PANEL과 동일 규격) */
const CARD =
  'flex h-full w-full flex-col font-ui ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +            // ✏️ 카드 내부 여백
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 섹션 간 구분선 — my 값으로 섹션 사이 간격 조절 */
const SECTION_DIVIDER =
  'my-[6vw] border-t border-dashed border-[rgba(73,68,97,0.45)] ' +
  'md:my-[3.5vw] lg:my-[1.7vw]';

// ✏️ 텍스트 크기 — lg 기준 pixel: XS≈13px, INPUT≈13px(모바일16px), BASE≈14px, SM≈17px, TITLE≈22px
const TEXT_XS           = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';   // 기본 소형 (13px)
const TEXT_INPUT        = 'text-[4.1vw] md:text-[1.6vw] lg:text-[0.9vw]';    // 입력 필드 — iOS 줌 방지용 모바일 16px
const TEXT_BASE         = 'text-[3.3vw] md:text-[2.2vw] lg:text-[1.1vw]';     // 중형 (14px)
const TEXT_SECTION_TITLE = 'text-[4.44vw] md:text-[2.8vw] lg:text-[1.56vw]'; // 섹션 제목 (22px)

/** 순위 텍스트 — 1위 */
const TEXT_RANK_1  = TEXT_SECTION_TITLE;
/** 순위 텍스트 — 2~3위 */
const TEXT_RANK_23 = TEXT_BASE;
/** 카운트 숫자 */
const TEXT_COUNT   = TEXT_BASE;

/** 검색 입력 필드 — h 값으로 높이 조절 */
const SEARCH_INPUT =
  'h-[8.2vw] flex-1 rounded-[2vw] border-[0.5vw] border-white/80 bg-white/45 px-[2.67vw] ' +
  'font-ui text-text-main outline-none placeholder:text-[#6f6988] focus:border-[#f0d09e] ' +
  'md:h-[4.9vw] md:rounded-[1.15vw] md:border-[0.3vw] md:px-[1.6vw] ' +
  `lg:h-[2.9vw] lg:rounded-[0.55vw] lg:border-[0.156vw] lg:px-[0.94vw] ${TEXT_INPUT}`;

/** 검색 버튼 — h/px 값으로 크기 조절 */
const SEARCH_BTN =
  'h-[8.2vw] flex-shrink-0 rounded-[2vw] bg-[var(--color-accept-button)] px-[2.67vw] ' +
  'font-ui leading-none text-white ' +
  'md:h-[4.9vw] md:rounded-[1.15vw] md:px-[1.6vw] ' +
  `lg:h-[2.9vw] lg:rounded-[0.55vw] lg:px-[0.94vw] ${TEXT_XS}`;

/** 섹션 아이콘 크기 (lg: 3.125vw ≈ 45px@1440) */
const ICON_WRAP = 'flex-shrink-0 w-[8.89vw] md:w-[5.33vw] lg:w-[3.125vw]';

const FULL_WIDTH    = 'w-full';
const WORD_CLOUD_SVG = 'block w-full';

/** 워드클라우드 배경 박스 — p 값으로 내부 여백 조절 */
const WORD_CLOUD_CARD =
  'w-full rounded-[2vw] bg-[rgba(30,26,46,0)] p-[3.55vw] ' +
  'md:rounded-[1.15vw] md:p-[2.13vw] ' +
  'lg:rounded-[0.55vw] lg:p-[1.25vw]';

/** 키워드 섹션 내부 gap (순위 목록 ↔ 워드클라우드 사이 간격) */
const KEYWORD_SECTION_CONTENT =
  'flex flex-col gap-[0vw] md:gap-[0vw] lg:gap-[0vw]';

const CONTENT_FLEX = 'flex-1';

/** 순위 목록 행간 간격 */
const RANK_LIST = 'flex flex-col gap-[2.22vw] md:gap-[1.3vw] lg:gap-[0.78vw]';
/** 순위 행 내부 요소 간격 */
const RANK_ROW   = 'flex items-center gap-[2.22vw] md:gap-[1.3vw] lg:gap-[0.78vw]';
/** 순위 번호 너비 (w 값으로 숫자 열 너비 조절) */
const RANK_NUMBER_BASE = `${TEXT_XS} w-[3.55vw] shrink-0 text-center font-bold md:w-[2.13vw] lg:w-[1.25vw]`;

/** 섹션 래퍼 gap (섹션 제목 ↔ 본문 사이 간격) */
const SECTION_WRAP    = 'flex flex-col gap-[2.67vw] md:gap-[1.6vw] lg:gap-[0.94vw]';
/** 섹션 아이콘 ↔ 콘텐츠 사이 간격 */
const SECTION_CONTENT = 'flex items-start gap-[2.67vw] md:gap-[1.6vw] lg:gap-[0.94vw]';

/** 검색바 하단 여백 + 내부 간격 */
const SEARCH_BAR =
  'mb-[2.67vw] flex shrink-0 items-center gap-[2.67vw] ' +
  'md:mb-[1.6vw] md:gap-[1.6vw] ' +
  'lg:mb-[0.94vw] lg:gap-[0.94vw]';

/** 페이지 루트 — pb 값으로 하단 플로팅 버튼 여백 조절 */
const PAGE_ROOT = 'flex min-h-dvh flex-col pb-[12.22vw]';

/** 콘텐츠 시작 위치 — pt의 17vw/10vw/6vw 부분이 헤더 아래 오프셋 */
const PAGE_CONTENT =
  'relative z-10 mx-auto flex w-full flex-1 flex-col items-center ' +
  'px-[4.7vw] pt-[calc(5vh+17vw)] ' +
  'md:px-[2.8vw] md:pt-[calc(5vh+10vw)] ' +
  'lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]';

const PAGE_CARD = `relative flex w-full flex-col ${CARD_MAX_W}`;
const CARD_SCROLL = `${PIXEL_SCROLL_CLASS} ${CARD} overflow-y-auto`;

/** ScrollArrow 위치 — bottom 값으로 화살표 높이 조절 */
const SCROLL_ARROW_CLASS =
  'absolute bottom-[2vw] left-1/2 z-[11] -translate-x-1/2 ' +
  'md:bottom-[1.2vw] lg:bottom-[0.8vw]';

// ============================================
// SVG / 워드클라우드 스타일 토큰
// ============================================

const WORD_CLOUD_FONT_FAMILY = 'DungGeunMo';
const WORD_CLOUD_FONT_WEIGHT: CSSProperties['fontWeight'] = 'bold';
const WORD_CLOUD_POINTER_CURSOR: CSSProperties['cursor'] = 'pointer';
const WORD_CLOUD_BUBBLE_FILL = 'rgba(255,255,255,0.95)';
const WORD_CLOUD_BUBBLE_TEXT_FILL = '#3e3959';
const WORD_CLOUD_BUBBLE_RADIUS_RATIO = 0.3;
const WORD_CLOUD_BUBBLE_MIN_WIDTH_RATIO = 3.8;
const WORD_CLOUD_BUBBLE_WIDTH_RATIO = 1.1;
const WORD_CLOUD_BUBBLE_HEIGHT_RATIO = 1.6;
const WORD_CLOUD_BUBBLE_TAIL_Y_RATIO = 0.82;
const WORD_CLOUD_BUBBLE_TAIL_WIDTH_RATIO = 0.4;
const WORD_CLOUD_BUBBLE_TAIL_H = 5;           // ✏️ 말풍선 꼬리 높이 (px, SVG 좌표)
const WORD_CLOUD_BUBBLE_TEXT_Y_RATIO = 0.7;   // 말풍선 텍스트 baseline 위치 (박스 높이의 비율)
/** 말풍선 글자 크기 (px, SVG 좌표 기준) — ✏️ 이 값만 바꾸면 말풍선 전체 크기가 비례 변경됨 */
const WORD_CLOUD_TOOLTIP_FONT_SIZE = 15;

const WORD_CLOUD_TEXT_STYLE = {
  fontFamily: WORD_CLOUD_FONT_FAMILY,
  fontWeight: WORD_CLOUD_FONT_WEIGHT,
  cursor: WORD_CLOUD_POINTER_CURSOR,
} satisfies CSSProperties;

const WORD_CLOUD_BUBBLE_GROUP_STYLE = {
  pointerEvents: 'none',
} satisfies CSSProperties;

const WORD_CLOUD_TOOLTIP_TEXT_STYLE = {
  fontFamily: WORD_CLOUD_FONT_FAMILY,
  fontWeight: WORD_CLOUD_FONT_WEIGHT,
  fill: WORD_CLOUD_BUBBLE_TEXT_FILL,
} satisfies CSSProperties;

/** 스크롤 끝 판정 여유값 (px) — 값을 높이면 더 일찍 화살표가 사라짐 */
const SCROLL_THRESHOLD = 5;
/** ScrollArrow 클릭 1회당 스크롤 거리 (px) */
const SCROLL_STEP = 200;

// ============================================
// 색상 토큰 (Tailwind 클래스용)
// ============================================

const COLOR_PRIMARY = 'text-text-main';
const COLOR_ACCENT = 'text-[#4c4473]';
const COLOR_MUTED = 'text-[#6f6988]';
const CARD_LOADING_TEXT = `${TEXT_XS} ${COLOR_MUTED}`;
const SECTION_TITLE_CLASS = `${TEXT_SECTION_TITLE} ${COLOR_PRIMARY} font-semibold`;
const RANK_NAME_BASE = `${COLOR_PRIMARY} ${CONTENT_FLEX}`;

/** 순위별 메달 색상 (1위=금, 2위=은, 3위=동)/ */
const RANK_MEDAL_COLORS = [
  'text-[#d4a843]',
  'text-[#9e9eb5]',
  'text-[#c08055]',
] as const;

/** 워드클라우드 단어 색상 팔레트 */
const WORD_COLORS = [
  '#9b8de0', '#e8b44e', '#5bbcad',
  '#e87d7d', '#7dd67b', '#e8a44e', '#7b9de0',
] as const;

// ============================================
// ✏️ 워드클라우드 크기 — 여기서 수정하세요
// d3-cloud 내부 좌표 공간 (SVG viewBox 기준)
// ============================================

/** 워드클라우드 SVG 내부 너비 */
const CLOUD_W = 400;
/** 워드클라우드 SVG 내부 높이 */
const CLOUD_H = 190;
/** 가장 많이 등장한 키워드의 폰트 크기 */
const FONT_MAX = 58;
/** 가장 적게 등장한 키워드의 폰트 크기 */
const FONT_MIN = 22;

// ============================================
// 워드클라우드 유틸
// ============================================

/**
 * 시드 기반 의사난수 생성기 (mulberry32)
 * d3-cloud의 .random()에 주입해 배치를 항상 동일하게 고정한다.
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getWordCloudTextStyle(word: CloudWord): CSSProperties {
  return {
    ...WORD_CLOUD_TEXT_STYLE,
    fontSize: word.size ?? FONT_MIN,
    fill: word.color,
  };
}

function getWordCloudTooltipTextStyle(fontSize: number): CSSProperties {
  return {
    ...WORD_CLOUD_TOOLTIP_TEXT_STYLE,
    fontSize,
  };
}

// ============================================
// 워드클라우드 컴포넌트
// ============================================

type WordCloudProps = { keywords: KeywordItem[] };

function WordCloud({ keywords }: WordCloudProps) {
  const [placedWords, setPlacedWords] = useState<CloudWord[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    if (keywords.length === 0) return;

    const maxCount = Math.max(...keywords.map((k) => k.count));
    const minCount = Math.min(...keywords.map((k) => k.count));
    const range = maxCount - minCount || 1;

    const total = keywords.reduce((sum, k) => sum + k.count, 0);

    // count 비율에 따라 폰트 크기 선형 보간, 퍼센트 계산
    const input: CloudWord[] = keywords.map((k, i) => ({
      text: k.keyword,
      size: FONT_MIN + ((k.count - minCount) / range) * (FONT_MAX - FONT_MIN),
      color: WORD_COLORS[i % WORD_COLORS.length],
      pct: total > 0 ? `${((k.count / total) * 100).toFixed(1)}%` : '',
    }));

    cloud<CloudWord>()
      .size([CLOUD_W, CLOUD_H])
      .words(input)
      .padding(5)
      .rotate(() => 0)
      .random(seededRandom(2)) // 시드 고정 → 항상 동일한 배치
      .font(WORD_CLOUD_FONT_FAMILY)
      .fontSize((d) => d.size ?? FONT_MIN)
      .on('end', (computed) => {
        // d3-cloud가 배치 후 돌려주는 words에는 x, y, rotate가 채워져 있음
        // color는 input에서 넣었으므로 그대로 전달됨
        setPlacedWords(computed as CloudWord[]);
      })
      .start();
  }, [keywords]);

  return (
    <div className={WORD_CLOUD_CARD}>
      <svg
        viewBox={`0 0 ${CLOUD_W} ${CLOUD_H}`}
        className={WORD_CLOUD_SVG}
        aria-label={WORD_CLOUD_ARIA_LABEL}
      >
        {/* d3-cloud는 중앙(0,0) 기준으로 배치하므로 g를 중앙으로 이동 */}
        <g transform={`translate(${CLOUD_W / 2},${CLOUD_H / 2})`}>
          {/* 1차 패스: 단어만 렌더링 */}
          {placedWords.map((w, i) => (
            <text
              key={i}
              textAnchor="middle"
              transform={`translate(${w.x ?? 0},${w.y ?? 0})`}
              style={getWordCloudTextStyle(w)}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => setHoveredIndex(hoveredIndex === i ? null : i)}
            >
              {w.text}
            </text>
          ))}

          {/* 2차 패스: 활성 말풍선 — 항상 모든 단어 위에 렌더링 */}
          {hoveredIndex !== null && (() => {
            const w = placedWords[hoveredIndex];
            if (!w) return null;
            const sz = w.size ?? FONT_MIN;
            // 말풍선 치수
            const pctFontSize = WORD_CLOUD_TOOLTIP_FONT_SIZE;
            const bw = Math.max(
              sz * WORD_CLOUD_BUBBLE_WIDTH_RATIO,
              pctFontSize * WORD_CLOUD_BUBBLE_MIN_WIDTH_RATIO
            );
            const bh = pctFontSize * WORD_CLOUD_BUBBLE_HEIGHT_RATIO;
            const tailTipY = -(sz * WORD_CLOUD_BUBBLE_TAIL_Y_RATIO);
            const tailW = pctFontSize * WORD_CLOUD_BUBBLE_TAIL_WIDTH_RATIO;
            const tailH = WORD_CLOUD_BUBBLE_TAIL_H;
            const boxY = tailTipY - tailH - bh;
            const textY = boxY + bh * WORD_CLOUD_BUBBLE_TEXT_Y_RATIO;
            return (
              <g
                key="bubble"
                transform={`translate(${w.x ?? 0},${w.y ?? 0})`}
                style={WORD_CLOUD_BUBBLE_GROUP_STYLE}
              >
                {/* 박스 */}
                <rect
                  x={-bw / 2}
                  y={boxY}
                  width={bw}
                  height={bh}
                  rx={bh * WORD_CLOUD_BUBBLE_RADIUS_RATIO}
                  fill={WORD_CLOUD_BUBBLE_FILL}
                />
                {/* 꼬리 삼각형 */}
                <polygon
                  points={`0,${tailTipY} ${-tailW},${tailTipY - tailH} ${tailW},${tailTipY - tailH}`}
                  fill={WORD_CLOUD_BUBBLE_FILL}
                />
                {/* 퍼센트 텍스트 */}
                <text
                  x={0}
                  y={textY}
                  textAnchor="middle"
                  style={getWordCloudTooltipTextStyle(pctFontSize)}
                >
                  {w.pct}
                </text>
              </g>
            );
          })()}
        </g>
      </svg>
    </div>
  );
}

// ============================================
// 순위 목록 컴포넌트
// ============================================

type RankListProps = { items: RankItem[] };

function RankList({ items }: RankListProps) {
  if (items.length === 0) {
    return <p className={CARD_LOADING_TEXT}>{EMPTY_DATA_LABEL}</p>;
  }

  return (
    <div className={RANK_LIST}>
      {items.slice(0, 3).map((item, i) => {
        const isFirst = i === 0;
        return (
          <div
            key={i}
            className={RANK_ROW}
          >
            {/* 순위 번호 */}
            <span
              className={`${RANK_NUMBER_BASE} ${RANK_MEDAL_COLORS[i]}`}
            >
              {i + 1}
            </span>

            {/* 이름 */}
            <span
              className={`${isFirst ? TEXT_RANK_1 : TEXT_RANK_23} ${isFirst ? 'font-semibold' : 'font-normal'} ${RANK_NAME_BASE}`}
            >
              {item.name}
            </span>

            {/* 카운트 */}
            <span className={`${TEXT_COUNT} ${COLOR_ACCENT} shrink-0 font-semibold`}>
              {item.count.toLocaleString()}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// 섹션 래퍼 컴포넌트
// ============================================

type SectionProps = {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
};

function Section({ title, icon, children }: SectionProps) {
  return (
    <div className={SECTION_WRAP}>
      {/* 섹션 제목 */}
      <h2 className={SECTION_TITLE_CLASS}>
        {title}
      </h2>

      {/* 아이콘 + 콘텐츠 */}
      <div className={SECTION_CONTENT}>
        {icon && <div className={ICON_WRAP}>{icon}</div>}
        <div className={CONTENT_FLEX}>{children}</div>
      </div>
    </div>
  );
}

// ============================================
// 아이콘 SVG 컴포넌트
// ============================================



// ============================================
// 페이지 컴포넌트
// ============================================

export default function AnalysisPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(true);
  const [countries, setCountries] = useState<RankItem[]>([]);
  const [persons, setPersons] = useState<RankItem[]>([]);
  const [animals, setAnimals] = useState<RankItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - SCROLL_THRESHOLD);
  };

  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      try {
        const [countryData, personData, animalData] = await Promise.all([
          fetchCountryCountView(CURRENT_EVENT_ID, undefined, undefined, 3),
          fetchTargetCountView(CURRENT_EVENT_ID, 1, 3), // categoryId=1: 사람
          fetchTargetCountView(CURRENT_EVENT_ID, 2, 3), // categoryId=2: 동물
        ]);
        if (cancelled) return;
        setCountries(countryData.map((d: CountryCountView) => ({ name: d.countryName, count: d.wishCount })));
        setPersons(personData.map((d: TargetCountView) => ({ name: d.targetName, count: d.wishCount })));
        setAnimals(animalData.map((d: TargetCountView) => ({ name: d.targetName, count: d.wishCount })));
      } catch {
        // 로드 실패 시 빈 배열 유지 (RankList에서 "데이터가 없습니다" 표시)
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {/* ScrollArrow 애니메이션 + 픽셀 스크롤바 */}
      <style>{SCROLL_ARROW_KEYFRAMES + PIXEL_SCROLL_CSS}</style>

      {/* fixedToViewport — 배경/빌딩이 뷰포트에 고정, MyPage와 같은 상단 여백 구조 사용 */}
      <CityBackground fixedToViewport contentClassName={PAGE_ROOT}>
        <Header />
        <SideMenu />

        <div className={PAGE_CONTENT}>
          {/* MyPage와 같은 카드 폭/상단 여백 비율 */}
          <div className={PAGE_CARD} aria-label="분석 페이지">
            {/* 검색바 — MyPage 인풋/버튼 비율 기준 */}
            <div className={SEARCH_BAR}>
              <input
                type="text"
                placeholder={SEARCH_PLACEHOLDER}
                className={SEARCH_INPUT}
              />
              <button type="button" className={SEARCH_BTN}>
                {SEARCH_BUTTON_LABEL}
              </button>
            </div>

            {/* 카드 영역 — MyPage처럼 고정 높이, 내부 카드만 스크롤 */}
            <div className={CARD_FRAME}>
              {/* 메인 카드 — 내부 스크롤 */}
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className={CARD_SCROLL}
              >
                {/* 섹션 1: 내가 받은 소원 키워드 (로그인 사용자 개인 통계 — API 연결 전 mock) */}
                <Section title={KEYWORD_SECTION_TITLE}>
                  <div className={KEYWORD_SECTION_CONTENT}>
                    <WordCloud keywords={MOCK_KEYWORDS} />
                    <RankList
                      items={MOCK_KEYWORDS.slice(0, 3).map((k) => ({ name: k.keyword, count: k.count }))}
                    />
                  </div>
                </Section>

                <div className={SECTION_DIVIDER} />

                {/* 섹션 2: 나라별 소원수 */}
                <Section title={COUNTRY_SECTION_TITLE} icon={<img src="/location_icon.svg" alt="위치 아이콘" className="w-3/4 mx-auto" />}>
                  {isLoading ? (
                    <p className={CARD_LOADING_TEXT}>{LOADING_LABEL}</p>
                  ) : (
                    <RankList items={countries} />
                  )}
                </Section>

                <div className={SECTION_DIVIDER} />

                {/* 섹션 3: 사람별 소원수 (categoryId=1) */}
                <Section title={PERSON_SECTION_TITLE} icon={<img src="/popular_person_icon.svg" alt="사람 아이콘" className={FULL_WIDTH} />}>
                  {isLoading ? (
                    <p className={CARD_LOADING_TEXT}>{LOADING_LABEL}</p>
                  ) : (
                    <RankList items={persons} />
                  )}
                </Section>

                <div className={SECTION_DIVIDER} />

                {/* 섹션 4: 동물별 소원수 (categoryId=2) */}
                <Section
                  title={ANIMAL_SECTION_TITLE}
                  icon={<img src="/doggy_icon.svg" alt={ANIMAL_ICON_ALT} className="w-3/4 mx-auto" />}
                >
                  {isLoading ? (
                    <p className={CARD_LOADING_TEXT}>{LOADING_LABEL}</p>
                  ) : (
                    <RankList items={animals} />
                  )}
                </Section>
              </div>

              {/* 아래로 스크롤 유도 화살표 — 하단에 도달하면 사라짐 */}
              {canScrollDown && (
                <ScrollArrow
                  direction="down"
                  className={SCROLL_ARROW_CLASS}
                  onClick={() =>
                    scrollRef.current?.scrollBy({ top: SCROLL_STEP, behavior: 'smooth' })
                  }
                />
              )}
            </div>
          </div>
        </div>
      </CityBackground>
    </>
  );
}
