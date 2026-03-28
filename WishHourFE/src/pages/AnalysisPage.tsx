import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import koalaIcon from '../assets/images/animals/koala.svg';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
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

type DonutSegment = {
  label: string;
  count: number;
  color: string;
};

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
];

const MOCK_DONUT_SEGMENTS: DonutSegment[] = [
  { label: '취업/성공', count: 1251898, color: '#9b8de0' },
  { label: '행복',      count: 813521,  color: '#e8b44e' },
  { label: '건강',      count: 593912,  color: '#5bbcad' },
  { label: '사랑',      count: 423100,  color: '#e87d7d' },
  { label: '기타',      count: 310000,  color: '#7dd67b' },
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

/** 도넛 차트 내부 카드 (어두운 배경) */
const DONUT_INNER =
  'w-full rounded-[1.78vw] bg-[#1e1a2e] ' +
  'p-[3.11vw] mt-[2.67vw] ' +
  'md:rounded-[1.07vw] md:p-[1.87vw] md:mt-[1.6vw] ' +
  'lg:rounded-[0.625vw] lg:p-[1.1vw] lg:mt-[0.94vw]';

/** 도넛 범례 색상 점 */
const LEGEND_DOT = 'flex-shrink-0 rounded-full w-[1.78vw] h-[1.78vw] md:w-[1.07vw] md:h-[1.07vw] lg:w-[0.625vw] lg:h-[0.625vw]';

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

// ============================================
// SVG 도넛 차트 유틸
// ============================================

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** 도넛 세그먼트 arc path 문자열 계산 */
function buildArcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  // 360도에 가까우면 클램프 — start=end이면 arc가 사라지므로
  const safeEnd = end - start >= 360 ? start + 359.99 : end;
  const s = polarToCartesian(cx, cy, r, start);
  const e = polarToCartesian(cx, cy, r, safeEnd);
  const largeArc = safeEnd - start > 180 ? 1 : 0;
  return `M ${s.x.toFixed(3)} ${s.y.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${e.x.toFixed(3)} ${e.y.toFixed(3)}`;
}

// ============================================
// 도넛 차트 컴포넌트
// ============================================

type DonutChartProps = { segments: DonutSegment[] };

function DonutChart({ segments }: DonutChartProps) {
  const CX = 50, CY = 50, R = 35, STROKE_W = 11;
  const total = segments.reduce((sum, seg) => sum + seg.count, 0);

  // 각 세그먼트의 시작/끝 각도 계산
  let currentAngle = 0;
  const arcs = segments.map((seg) => {
    const start = currentAngle;
    const sweep = total > 0 ? (seg.count / total) * 360 : 0;
    currentAngle += sweep;
    return { ...seg, start, end: currentAngle };
  });

  return (
    <div className={DONUT_INNER}>
      {/* 도넛 SVG */}
      <svg viewBox="0 0 100 100" className="w-full">
        {/* 배경 트랙 */}
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#2d2848" strokeWidth={STROKE_W} />
        {/* 세그먼트 */}
        {arcs.map((arc, i) => (
          <path
            key={i}
            d={buildArcPath(CX, CY, R, arc.start, arc.end)}
            fill="none"
            stroke={arc.color}
            strokeWidth={STROKE_W}
            strokeLinecap="butt"
          />
        ))}
      </svg>

      {/* 범례 */}
      <div className="flex flex-col gap-[1.56vw] mt-[2.22vw] md:gap-[0.94vw] md:mt-[1.33vw] lg:gap-[0.55vw] lg:mt-[0.78vw]">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-[1.33vw] md:gap-[0.8vw] lg:gap-[0.47vw]">
              <span className={LEGEND_DOT} style={{ backgroundColor: seg.color }} />
              <span className={`${TEXT_XS} text-white/80`}>{seg.label}</span>
            </div>
            <span className={`${TEXT_XS} font-semibold text-white/50`}>
              {seg.count.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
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
  const [countries, setCountries] = useState<RankItem[]>([]);
  const [persons, setPersons] = useState<RankItem[]>([]);
  const [animals, setAnimals] = useState<RankItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
    // scrollable — 4개 섹션이 뷰포트를 초과하므로 문서 스크롤 허용
    // fixedToViewport — 별/빌딩 배경은 스크롤해도 viewport에 고정
    <CityBackground scrollable fixedToViewport contentClassName="flex flex-col items-center">
      <Header />
      <SideMenu />

      <div
        className={`${CARD_MAX_W} flex flex-col pt-[20vw] pb-[34vw] md:pt-[14vw] md:pb-[26vw] lg:pt-[10vw] lg:pb-[16vw]`}
      >
        {/* 검색바 — UI만 구현, 기능은 추후 연결 */}
        <div className="flex gap-[2.22vw] mb-[2.67vw] md:gap-[1.33vw] md:mb-[1.6vw] lg:gap-[0.78vw] lg:mb-[0.94vw]">
          <input
            type="text"
            placeholder="통계 결과 검색어"
            className={SEARCH_INPUT}
          />
          <button type="button" className={SEARCH_BTN}>
            검색
          </button>
        </div>

        {/* 메인 카드 */}
        <div className={CARD}>
          {/* 섹션 1: 내가 받은 소원 키워드 (로그인 사용자 개인 통계 — API 연결 전 mock) */}
          <Section title="내가 받은 소원 키워드" icon={<PersonIcon />}>
            <RankList
              items={MOCK_KEYWORDS.map((k) => ({ name: k.keyword, count: k.count }))}
            />
            <DonutChart segments={MOCK_DONUT_SEGMENTS} />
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
      </div>
    </CityBackground>
  );
}