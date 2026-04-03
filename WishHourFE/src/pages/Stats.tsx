import { useEffect, useState } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import { fetchCountryCountView, fetchStatsOverview, fetchTargetCountView, resolveActiveEventId } from '../features/stats/api';
import { STATIC_STATS_CATEGORIES } from '../features/stats/categoryMeta';
import type { CountryCountView, StatsOverview, TargetCountView } from '../features/stats/types';

const STATS_REFRESH_MS = 60000;

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 최대 너비 */
const CARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 순위 차트 — 바 두께 (여기서 수정) · mobile 4vw 기준, md ÷1.7, lg ÷2.84 */
const BAR_H = 'h-[4vw] md:h-[2.35vw] lg:h-[1.41vw]';

/** 순위 차트 — 바 사이 간격 (여기서 수정) · mobile 3.8vw 기준, md ÷1.7, lg ÷2.84 */
const BAR_GAP = 'gap-[3.8vw] md:gap-[2.24vw] lg:gap-[1.34vw]';

/** 카드 최소 높이 — MyPage PANEL(패딩) + INBOX_COUNTDOWN_PANEL(내부 min-h) 합산 */
const CARD_MIN_H = 'min-h-[100.41vw] md:min-h-[65vw] lg:min-h-[36vw]';

/** 페이지 본문 — 헤더 로고/타이틀과 탭이 겹치지 않도록 상단 여백 확보 */
const PAGE_CONTENT =
  'relative z-10 mx-auto flex w-full flex-1 flex-col items-center ' +
  'px-[5.33vw] pt-[calc(5vh+17vw)] ' +
  'md:px-[3.19vw] md:pt-[calc(5vh+10vw)] ' +
  'lg:px-[1.875vw] lg:pt-[calc(5vh+6vw)]';

/** 텍스트 — 섹션 제목 (20px 기준) */
const TEXT_SECTION_TITLE = 'text-[4.44vw] md:text-[2.67vw] lg:text-[1.56vw]';
/** 텍스트 — 큰 숫자 (32px 기준) */
const TEXT_LARGE_NUM = 'text-[7.11vw] md:text-[4.27vw] lg:text-[2.5vw]';
/** 텍스트 — 일반 본문 (12px 기준) */
const TEXT_BASE = 'text-[2.67vw] md:text-[1.6vw] lg:text-[0.94vw]';
/** 텍스트 — 소형 (11px 기준) */
const TEXT_SM = 'text-[2.44vw] md:text-[1.47vw] lg:text-[0.86vw]';

/** 카드 공통 스타일 */
const CARD =
  'w-full flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[4.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 섹션 간격 */
const SECTION_GAP = 'gap-[4.44vw] md:gap-[2.67vw] lg:gap-[1.56vw]';

/** 카테고리 select — 밑줄 스타일 */
const CATEGORY_SELECT =
  'appearance-none bg-transparent border-0 border-b border-[#3e3959] ' +
  'font-ui font-bold text-[#3e3959] cursor-pointer outline-none ' +
  `pr-[3.5vw] md:pr-[2.1vw] lg:pr-[1.25vw] ${TEXT_SECTION_TITLE}`;

// ============================================
// 탭 네비
// ============================================

type StatsTab = 'stats' | 'ranking';

/** 탭 버튼 — 공통 */
const TAB_COMMON =
  'border border-b-0 border-[#59506f] font-ui cursor-pointer transition-all ' +
  'w-[24.4vw] rounded-t-[2.22vw] ' +
  'md:w-[14.6vw] md:rounded-t-[1.3vw] ' +
  'lg:w-[8.59vw] lg:rounded-t-[0.78vw]';
/** 탭 버튼 — 비활성 */
const TAB_INACTIVE =
  'bg-[rgba(125,116,141,0.82)] text-white ' +
  'h-[7.1vw] md:h-[4.25vw] lg:h-[2.5vw]';
/** 탭 버튼 — 활성 */
const TAB_ACTIVE = 'bg-[#e4c28f] text-[#3e3959] h-[10vw] md:h-[5.31vw] lg:h-[3.125vw]';
/** 탭 텍스트 크기 */
const TEXT_TAB = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';

const statsTabs: Array<{ key: StatsTab; label: string }> = [
  { key: 'stats',   label: '소원 수' },
  { key: 'ranking', label: '순위' },
];

type StatsTabNavProps = {
  activeTab: StatsTab;
  onTabChange: (tab: StatsTab) => void;
};

function StatsTabNav({ activeTab, onTabChange }: StatsTabNavProps) {
  return (
    <div
      className="relative z-[50] flex items-end gap-[0.44vw] px-[1.1vw] md:gap-[0.26vw] md:px-[0.65vw] lg:gap-[0.156vw] lg:px-[0.39vw]"
      role="tablist"
      aria-label="통계 탭"
    >
      {statsTabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.key}
          className={`${TAB_COMMON} ${TEXT_TAB} ${activeTab === tab.key ? TAB_ACTIVE : TAB_INACTIVE}`}
          onClick={() => onTabChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// ============================================
// 소원 수 탭 — 섹션 컴포넌트들
// ============================================

type WishCountSectionProps = { totalCount: number };

function WishCountSection({ totalCount }: WishCountSectionProps) {
  return (
    <div className="flex flex-col gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>실시간 소원 수</h3>
      <div className="flex items-baseline gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
        <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
          {totalCount.toLocaleString()}
        </span>
        <span className={`${TEXT_BASE} text-[#888]`}>개</span>
      </div>
    </div>
  );
}

type WishTargetSectionProps = { personCount: number; thingCount: number };

function WishTargetSection({ personCount, thingCount }: WishTargetSectionProps) {
  return (
    <div className="flex flex-col gap-[3vw] md:gap-[2vw] lg:gap-[1vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>소원 대상 수</h3>
      <div className="flex gap-[8vw] md:gap-[4.8vw] lg:gap-[2.82vw]">
        <div className="flex flex-col gap-[0vw] md:gap-[0vw] lg:gap-[0vw]">
          <span className={`${TEXT_SM} text-[#666] text-center` }>사용자</span>
          <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
            {personCount.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col gap-[0vw] md:gap-[0vw] lg:gap-[0vw]">
          <span className={`${TEXT_SM} text-[#666] text-center`}>사용자 외</span>
          <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
            {thingCount.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

type CountryStats = { name: string; count: number };
type CountryTopSectionProps = { data: CountryStats[] };

function CountryTopSection({ data }: CountryTopSectionProps) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="flex flex-col gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>
        나라별 소원 수 <span className="text-[#999]">TOP 5</span>
      </h3>
      <div className="flex flex-col gap-[1.78vw] md:gap-[1.07vw] lg:gap-[0.63vw]">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col gap-[0.56vw] md:gap-[0.33vw] lg:gap-[0.2vw]">
            <div className="flex justify-between">
              <span className={`${TEXT_SM} text-[#666]`}>{item.name}</span>
              <span className={`${TEXT_SM} font-semibold text-[#6b5ba9]`}>
                {item.count.toLocaleString()}
              </span>
            </div>
            <div className="h-[0.84vw] md:h-[0.5vw] lg:h-[0.29vw] bg-[#e8e8f0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6b5ba9] to-[#8a7bb3] rounded-full transition-all"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// 순위 탭 — 카테고리 + 가로 바 차트
// ============================================

type RankingItem = { name: string; count: number };

const TOP_N = 10;

type BarItemProps = { name: string; count: number; maxCount: number; rank: number };

function BarItem({ name, count, maxCount, rank }: BarItemProps) {
  const widthPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  const barGradient =
    rank <= 2
      ? 'linear-gradient(to right, #9b8de0, #6b5ba9)'
      : 'linear-gradient(to right, #7b6bbf, #5548a0)';

  return (
    <div className="flex items-center gap-[1.78vw] md:gap-[1.07vw] lg:gap-[0.63vw]">
      {/* 이름 — 우측 정렬 고정 너비 */}
      <span className={`shrink-0 text-right text-[#555] ${TEXT_SM}`} style={{ width: '22%' }}>
        {name}
      </span>

      {/* 바 영역 — 점선 격자 배경 */}
      <div
        className={`relative flex-1 overflow-hidden ${BAR_H}`}
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(130,110,170,0.25) 1px, transparent 1px)',
          backgroundSize: '8% 70%',
        }}
      >
        <div
          className="absolute inset-y-0 left-0 flex items-center justify-end transition-all duration-500"
          style={{
            width: `${widthPct}%`,
            background: barGradient,
            minWidth: widthPct > 0 ? '4%' : '0',
          }}
        >
          <span className={`pr-[1vw] font-semibold text-white ${TEXT_SM}`} style={{ whiteSpace: 'nowrap' }}>
            {count.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

type RankingSectionProps = { eventId: number | null };

function RankingSection({ eventId }: RankingSectionProps) {
  const [categoryId, setCategoryId] = useState(STATIC_STATS_CATEGORIES[0].categoryId);
  const [items, setItems] = useState<RankingItem[]>([]);

  useEffect(() => {
    if (eventId === null) return;
    const resolvedEventId = eventId;
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchTargetCountView(resolvedEventId, categoryId, TOP_N);
        if (!cancelled) {
          setItems(data.map((target: TargetCountView) => ({ name: target.targetName, count: target.wishCount })));
        }
      } catch {
        if (!cancelled) setItems([]);
      }
    }

    void load();
    const intervalId = window.setInterval(() => {
      void load();
    }, STATS_REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [eventId, categoryId]);

  const maxCount = Math.max(...items.map((d) => d.count), 1);

  return (
    <div className="flex flex-col gap-[6.4vw] md:gap-[3.76vw] lg:gap-[2.25vw]">
      {/* 헤더 — 카테고리 드롭다운 + TOP N */}
      <div className="flex items-center justify-between">
        <div className="relative flex items-center">
          <select
            className={CATEGORY_SELECT}
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            aria-label="카테고리 선택"
          >
            {STATIC_STATS_CATEGORIES.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
            ))}
          </select>
          <span className={`pointer-events-none absolute right-0 text-[#3e3959] ${TEXT_BASE}`}>▼</span>
        </div>
        <span className={`font-bold text-[#3e3959] tracking-widest ${TEXT_SECTION_TITLE}`}>
          TOP {TOP_N}
        </span>
      </div>

      {/* 바 차트 */}
      <div className={`flex flex-col ${BAR_GAP}`}>
        {items.map((item, index) => (
          <BarItem
            key={`${categoryId}-${index}`}
            rank={index + 1}
            name={item.name}
            count={item.count}
            maxCount={maxCount}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// Stats Page
// ============================================

export default function StatsPage() {
  const [activeTab, setActiveTab] = useState<StatsTab>('stats');
  const [eventId, setEventId] = useState<number | null>(null);
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [countries, setCountries] = useState<CountryCountView[]>([]);


  useEffect(() => {
    let cancelled = false;

    async function resolveEventId() {
      try {
        const resolvedEventId = await resolveActiveEventId();
        if (resolvedEventId === null || cancelled) return;

        setEventId(resolvedEventId);
      } catch {
        // 로드 실패 시 초기 null 상태 유지
      }
    }

    void resolveEventId();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (eventId === null) return;
    const resolvedEventId = eventId;

    let cancelled = false;

    async function loadStats() {
      try {
        const [nextOverview, nextCountries] = await Promise.all([
          fetchStatsOverview(resolvedEventId),
          fetchCountryCountView(resolvedEventId, undefined, undefined, 5),
        ]);

        if (!cancelled) {
          setOverview(nextOverview);
          setCountries(nextCountries);
        }
      } catch {
        // 濡쒕뱶 ?ㅽ뙣 ??湲곗〈 ?곹깭瑜?洹몃?濡??좎?
      }
    }

    void loadStats();
    const intervalId = window.setInterval(() => {
      void loadStats();
    }, STATS_REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [eventId]);

  const countryTop5 = countries.map((c) => ({ name: c.countryName, count: c.wishCount }));

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-dvh flex-col pb-[12.22vw]"
    >
      {/* 브라우저 스크롤 차단 — JSX 렌더와 동시에 적용 */}
      <style>{`html, body { overflow: hidden !important; }`}</style>
      <Header />
      <SideMenu />

      <main className={PAGE_CONTENT}>
        <div className={CARD_MAX_W}>
          <StatsTabNav activeTab={activeTab} onTabChange={setActiveTab} />

          <div className={`${CARD} ${SECTION_GAP} ${CARD_MIN_H}`}>
            {activeTab === 'stats' ? (
              <>
                <WishCountSection totalCount={overview?.total ?? 0} />
                <WishTargetSection
                  personCount={overview?.userTotal ?? 0}
                  thingCount={overview?.targetTotal ?? 0}
                />
                <CountryTopSection data={countryTop5} />
              </>
            ) : (
              <div className="flex-1 flex flex-col">
                <RankingSection eventId={eventId} />
              </div>
            )}
          </div>
        </div>
      </main>
    </CityBackground>
  );
}
