import cloud, { type Word } from 'd3-cloud';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import koalaIcon from '../assets/images/animals/koala.svg';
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
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 최대 너비 — Stats.tsx와 동일 */
const CARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 메인 카드 스타일 */
const CARD =
  'w-full flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[4.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 섹션 간 구분선 */
const SECTION_DIVIDER = 'border-t border-[#e0dce8] my-[3.56vw] md:my-[2.14vw] lg:my-[1.25vw]';

/** 섹션 제목 (20px 기준) */
const TEXT_SECTION_TITLE = 'text-[4.44vw] md:text-[2.67vw] lg:text-[1.56vw]';

/** 1위 이름 텍스트 (14px 기준) */
const TEXT_RANK_1 = 'text-[3.56vw] md:text-[2.14vw] lg:text-[1.25vw]';

/** 2~3위 이름 텍스트 (12px 기준) */
const TEXT_RANK_23 = 'text-[2.84vw] md:text-[1.7vw] lg:text-[1vw]';

/** 카운트 숫자 텍스트 (13px 기준) */
const TEXT_COUNT = 'text-[3.11vw] md:text-[1.87vw] lg:text-[1.1vw]';

/** 소형 텍스트 (10px 기준) */
const TEXT_XS = 'text-[2.44vw] md:text-[1.47vw] lg:text-[0.86vw]';

/** 검색 입력 필드 */
const SEARCH_INPUT =
  'flex-1 bg-white/20 border border-white/30 text-white placeholder-white/60 outline-none ' +
  'px-[2.67vw] py-[1.33vw] rounded-[1.11vw] ' +
  'md:px-[1.6vw] md:py-[0.8vw] md:rounded-[0.67vw] ' +
  'lg:px-[0.94vw] lg:py-[0.47vw] lg:rounded-[0.39vw] ' +
  TEXT_XS;

/** 검색 버튼 */
const SEARCH_BTN =
  'flex-shrink-0 bg-white/20 border border-white/30 text-white font-bold ' +
  'px-[3.56vw] py-[1.33vw] rounded-[1.11vw] ' +
  'md:px-[2.14vw] md:py-[0.8vw] md:rounded-[0.67vw] ' +
  'lg:px-[1.25vw] lg:py-[0.47vw] lg:rounded-[0.39vw] ' +
  TEXT_XS;

/** 섹션 아이콘 래퍼 */
const ICON_WRAP = 'flex-shrink-0 w-[8.89vw] md:w-[5.33vw] lg:w-[3.125vw]';

/** 워드클라우드 내부 카드 (어두운 배경) */
const WORD_CLOUD_CARD =
  'w-full rounded-[1.78vw] bg-[#1e1a2e] ' +
  'p-[3.11vw] mt-[2.67vw] ' +
  'md:rounded-[1.07vw] md:p-[1.87vw] md:mt-[1.6vw] ' +
  'lg:rounded-[0.625vw] lg:p-[1.1vw] lg:mt-[0.94vw]';

// ============================================
// 색상 토큰 (Tailwind 클래스용)
// ============================================

const COLOR_PRIMARY = 'text-[#3e3959]';
const COLOR_ACCENT   = 'text-[#6b5ba9]';
const COLOR_MUTED    = 'text-[#999]';

/** 순위별 메달 색상 (1위=금, 2위=은, 3위=동) */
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
const CLOUD_H = 220;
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
      .font('DungGeunMo')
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
        className="block w-full"
        aria-label="소원 키워드 워드클라우드"
      >
        {/* d3-cloud는 중앙(0,0) 기준으로 배치하므로 g를 중앙으로 이동 */}
        <g transform={`translate(${CLOUD_W / 2},${CLOUD_H / 2})`}>
          {/* 1차 패스: 단어만 렌더링 */}
          {placedWords.map((w, i) => (
            <text
              key={i}
              textAnchor="middle"
              transform={`translate(${w.x ?? 0},${w.y ?? 0})`}
              style={{
                fontSize: w.size ?? FONT_MIN,
                fontFamily: 'DungGeunMo',
                fontWeight: 'bold',
                fill: w.color,
                cursor: 'pointer',
              }}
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
            const pctFontSize = 14;           // ✏️ 말풍선 글자 크기 고정값
            const bw = Math.max(sz * 1.1, pctFontSize * 3.8); // 박스 너비 (글자 기준 최소폭 보장)
            const bh = pctFontSize * 1.6;     // 박스 높이 (글자 크기 기준 고정)
            const tailTipY = -(sz * 0.82);    // 꼬리 끝 (단어 상단)
            const tailW    = pctFontSize * 0.4; // 꼬리 반폭
            const tailH    = 5;               // 꼬리 높이
            const boxY     = tailTipY - tailH - bh;  // 박스 상단 y
            const textY    = boxY + bh * 0.70;       // 텍스트 baseline
            return (
              <g
                key="bubble"
                transform={`translate(${w.x ?? 0},${w.y ?? 0})`}
                style={{ pointerEvents: 'none' }}
              >
                {/* 박스 */}
                <rect
                  x={-bw / 2}
                  y={boxY}
                  width={bw}
                  height={bh}
                  rx={bh * 0.3}
                  fill="rgba(255,255,255,0.95)"
                />
                {/* 꼬리 삼각형 */}
                <polygon
                  points={`0,${tailTipY} ${-tailW},${tailTipY - tailH} ${tailW},${tailTipY - tailH}`}
                  fill="rgba(255,255,255,0.95)"
                />
                {/* 퍼센트 텍스트 */}
                <text
                  x={0}
                  y={textY}
                  textAnchor="middle"
                  style={{
                    fontSize: pctFontSize,
                    fontFamily: 'DungGeunMo',
                    fontWeight: 'bold',
                    fill: '#3e3959',
                  }}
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
    return <p className={`${TEXT_XS} ${COLOR_MUTED}`}>데이터가 없습니다.</p>;
  }

  return (
    <div className="flex flex-col gap-[1.78vw] md:gap-[1.07vw] lg:gap-[0.63vw]">
      {items.slice(0, 3).map((item, i) => {
        const isFirst = i === 0;
        return (
          <div
            key={i}
            className="flex items-center gap-[1.33vw] md:gap-[0.8vw] lg:gap-[0.47vw]"
          >
            {/* 순위 번호 */}
            <span
              className={`${TEXT_XS} font-bold w-[2.67vw] text-center shrink-0 md:w-[1.6vw] lg:w-[0.94vw] ${RANK_MEDAL_COLORS[i]}`}
            >
              {i + 1}
            </span>

            {/* 이름 */}
            <span
              className={`${isFirst ? TEXT_RANK_1 : TEXT_RANK_23} ${isFirst ? 'font-bold' : 'font-medium'} flex-1 ${COLOR_PRIMARY}`}
            >
              {item.name}
            </span>

            {/* 카운트 */}
            <span className={`${TEXT_COUNT} font-semibold shrink-0 ${COLOR_ACCENT}`}>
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
  icon: ReactNode;
  children: ReactNode;
};

function Section({ title, icon, children }: SectionProps) {
  return (
    <div className="flex flex-col gap-[2.67vw] md:gap-[1.6vw] lg:gap-[0.94vw]">
      {/* 섹션 제목 — 가운데 정렬 */}
      <h2 className={`${TEXT_SECTION_TITLE} font-bold text-center ${COLOR_PRIMARY}`}>
        {title}
      </h2>

      {/* 아이콘 + 콘텐츠 */}
      <div className="flex items-start gap-[2.67vw] md:gap-[1.6vw] lg:gap-[0.94vw]">
        <div className={ICON_WRAP}>{icon}</div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

// ============================================
// 아이콘 SVG 컴포넌트
// ============================================

/** 사람 아이콘 — 키워드/사람별 섹션 공용 */
function PersonIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
      <circle cx="16" cy="9" r="5" fill="#7b9de0" />
      <rect x="9" y="16" width="14" height="12" rx="3" fill="#e8a44e" />
    </svg>
  );
}

/** 위치핀 아이콘 — 나라별 섹션 */
function LocationIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
      <path
        d="M16 2C11.03 2 7 6.03 7 11C7 17.25 16 30 16 30C16 30 25 17.25 25 11C25 6.03 20.97 2 16 2ZM16 14C14.34 14 13 12.66 13 11C13 9.34 14.34 8 16 8C17.66 8 19 9.34 19 11C19 12.66 17.66 14 16 14Z"
        fill="#7b6fd4"
      />
    </svg>
  );
}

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
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 5);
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

      {/* fixedToViewport — 배경/빌딩이 뷰포트에 고정, h-dvh로 브라우저 스크롤 없음 */}
      <CityBackground fixedToViewport contentClassName="flex flex-col items-center h-full">
        <Header />
        <SideMenu />

        {/* 뷰포트 전체 높이를 활용하는 flex 컬럼 */}
        <div
          className={`${CARD_MAX_W} flex flex-col h-full pt-[18vw] pb-[8vw] md:pt-[12vw] md:pb-[5vw] lg:pt-[7vw] lg:pb-[3vw]`}
        >
          {/* 검색바 — UI만 구현, 기능은 추후 연결 */}
          <div className="shrink-0 flex gap-[2.22vw] mb-[2.67vw] md:gap-[1.33vw] md:mb-[1.6vw] lg:gap-[0.78vw] lg:mb-[0.94vw]">
            <input
              type="text"
              placeholder="통계 결과 검색어"
              className={SEARCH_INPUT}
            />
            <button type="button" className={SEARCH_BTN}>
              검색
            </button>
          </div>

          {/* 카드 영역 — relative: ScrollArrow 위치 기준, flex-1 + min-h-0: 남은 높이 차지 */}
          <div className="relative flex-1 min-h-0">
            {/* 메인 카드 — 내부 스크롤 */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className={`${PIXEL_SCROLL_CLASS} ${CARD} h-full overflow-y-auto`}
            >
              {/* 섹션 1: 내가 받은 소원 키워드 (로그인 사용자 개인 통계 — API 연결 전 mock) */}
              <Section title="내가 받은 소원 키워드" icon={<PersonIcon />}>
                <RankList
                  items={MOCK_KEYWORDS.slice(0, 3).map((k) => ({ name: k.keyword, count: k.count }))}
                />
                <WordCloud keywords={MOCK_KEYWORDS} />
              </Section>

              <div className={SECTION_DIVIDER} />

              {/* 섹션 2: 나라별 소원수 */}
              <Section title="나라별 소원수" icon={<LocationIcon />}>
                {isLoading ? (
                  <p className={`${TEXT_XS} ${COLOR_MUTED}`}>불러오는 중...</p>
                ) : (
                  <RankList items={countries} />
                )}
              </Section>

              <div className={SECTION_DIVIDER} />

              {/* 섹션 3: 사람별 소원수 (categoryId=1) */}
              <Section title="사람별 소원수" icon={<PersonIcon />}>
                {isLoading ? (
                  <p className={`${TEXT_XS} ${COLOR_MUTED}`}>불러오는 중...</p>
                ) : (
                  <RankList items={persons} />
                )}
              </Section>

              <div className={SECTION_DIVIDER} />

              {/* 섹션 4: 동물별 소원수 (categoryId=2) */}
              <Section
                title="동물별 소원수"
                icon={<img src={koalaIcon} alt="동물 아이콘" className="w-full" />}
              >
                {isLoading ? (
                  <p className={`${TEXT_XS} ${COLOR_MUTED}`}>불러오는 중...</p>
                ) : (
                  <RankList items={animals} />
                )}
              </Section>
            </div>

            {/* 아래로 스크롤 유도 화살표 — 하단에 도달하면 사라짐 */}
            {canScrollDown && (
              <ScrollArrow
                direction="down"
                className="absolute bottom-[2vw] left-1/2 -translate-x-1/2 z-11 md:bottom-[1.2vw] lg:bottom-[0.8vw]"
                onClick={() =>
                  scrollRef.current?.scrollBy({ top: 200, behavior: 'smooth' })
                }
              />
            )}
          </div>
        </div>
      </CityBackground>
    </>
  );
}
