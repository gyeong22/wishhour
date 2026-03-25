import { useEffect, useState } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import { fetchCountryCountView, fetchEventMeta, fetchStatsOverview } from '../features/stats/api';
import { STATIC_STATS_CATEGORIES } from '../features/stats/categoryMeta';
import type { CountryCountView, StatsOverview } from '../features/stats/types';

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
      className="flex items-end gap-[0.44vw] px-[1.1vw] md:gap-[0.26vw] md:px-[0.65vw] lg:gap-[0.156vw] lg:px-[0.39vw]"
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

// TODO: API 연동 시 categoryId를 key로 실제 데이터로 교체
const RANKING_MOCK: Record<number, RankingItem[]> = {
  1:  [{ name: '엄마', count: 31000 }, { name: '아빠', count: 27500 }, { name: '친구', count: 24200 }, { name: '형제', count: 21800 }, { name: '선생님', count: 19400 }, { name: '연인', count: 17000 }, { name: '동료', count: 14600 }, { name: '이웃', count: 12200 }, { name: '멘토', count: 10800 }, { name: '의사', count: 9400 }],
  2:  [{ name: '강아지', count: 18800 }, { name: '고양이', count: 16200 }, { name: '토끼', count: 14900 }, { name: '햄스터', count: 12600 }, { name: '앵무새', count: 10300 }, { name: '물고기', count: 9100 }, { name: '거북이', count: 8200 }, { name: '고슴도치', count: 7400 }, { name: '페럿', count: 6800 }, { name: '친칠라', count: 5500 }],
  3:  [{ name: '벚꽃', count: 15200 }, { name: '소나무', count: 13800 }, { name: '해바라기', count: 12400 }, { name: '장미', count: 11000 }, { name: '대나무', count: 9600 }, { name: '은행나무', count: 8200 }, { name: '민들레', count: 6800 }, { name: '클로버', count: 5400 }, { name: '라벤더', count: 4000 }, { name: '튤립', count: 3800 }],
  4:  [{ name: '대한민국', count: 95230 }, { name: '일본', count: 65420 }, { name: '필리핀', count: 45890 }, { name: '인도', count: 32150 }, { name: '대만', count: 28320 }, { name: '미국', count: 21000 }, { name: '중국', count: 18700 }, { name: '프랑스', count: 14500 }, { name: '독일', count: 11200 }, { name: '영국', count: 9800 }],
  5:  [{ name: '회사', count: 22000 }, { name: '학교', count: 19500 }, { name: '정부', count: 17000 }, { name: '병원', count: 14500 }, { name: '군대', count: 12000 }, { name: '교회', count: 9500 }, { name: '시민단체', count: 7000 }, { name: 'NGO', count: 4500 }, { name: '협회', count: 2000 }, { name: '조합', count: 1500 }],
  6:  [{ name: '손흥민', count: 18800 }, { name: '박지성', count: 16200 }, { name: '이강인', count: 14900 }, { name: '류현진', count: 12600 }, { name: '김연아', count: 10300 }, { name: '박태환', count: 9100 }, { name: '이종범', count: 8200 }, { name: '차범근', count: 7400 }, { name: '황희찬', count: 6800 }, { name: '조현우', count: 5500 }],
  7:  [{ name: '지구', count: 28000 }, { name: '바다', count: 24500 }, { name: '숲', count: 21000 }, { name: '대기', count: 17500 }, { name: '빙하', count: 14000 }, { name: '산호초', count: 10500 }, { name: '습지', count: 7000 }, { name: '강', count: 3500 }, { name: '사막', count: 2000 }, { name: '툰드라', count: 1500 }],
  8:  [{ name: '기장산', count: 23392 }, { name: '대한민국', count: 23392 }, { name: '일본', count: 20100 }, { name: '일본', count: 19800 }, { name: '미국', count: 17500 }, { name: '미국', count: 16200 }, { name: '중국', count: 12400 }, { name: '중국', count: 11900 }, { name: '프랑스', count: 8800 }, { name: '프랑스', count: 8500 }],
  9:  [{ name: '건강', count: 31000 }, { name: '합격', count: 27500 }, { name: '취업', count: 24200 }, { name: '사랑', count: 21800 }, { name: '돈', count: 19400 }, { name: '행복', count: 17000 }, { name: '평화', count: 14600 }, { name: '가족', count: 12200 }, { name: '성공', count: 10800 }, { name: '여행', count: 9400 }],
  10: [{ name: '소원1', count: 9000 }, { name: '소원2', count: 8000 }, { name: '소원3', count: 7000 }, { name: '소원4', count: 6000 }, { name: '소원5', count: 5000 }, { name: '소원6', count: 4000 }, { name: '소원7', count: 3000 }, { name: '소원8', count: 2000 }, { name: '소원9', count: 1500 }, { name: '소원10', count: 1000 }],
};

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
      <span className={`shrink-0 text-right text-[#555] ${TEXT_SM}`} style={{ width: '10%' }}>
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

function RankingSection() {
  const [categoryId, setCategoryId] = useState(STATIC_STATS_CATEGORIES[0].categoryId);
  const items = (RANKING_MOCK[categoryId] ?? []).slice(0, TOP_N);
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
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [countries, setCountries] = useState<CountryCountView[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const events = await fetchEventMeta();
        const activeEvent = events.find((e) => e.active) ?? events[0];
        if (!activeEvent || cancelled) return;

        const [nextOverview, nextCountries] = await Promise.all([
          fetchStatsOverview(activeEvent.eventId),
          fetchCountryCountView(activeEvent.eventId, undefined, undefined, 5),
        ]);

        if (!cancelled) {
          setOverview(nextOverview);
          setCountries(nextCountries);
        }
      } catch {
        // 로드 실패 시 초기 null 상태 유지
      }
    }

    void load();
    return () => { cancelled = true; };
  }, []);

  const countryTop5 = countries.map((c) => ({ name: c.countryName, count: c.wishCount }));

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-dvh flex-col"
    >
      <Header />
      <SideMenu />

      {/* 메인 콘텐츠 */}
      <div className="flex flex-1 items-center justify-center px-[5.33vw] md:px-[3.19vw] lg:px-[1.875vw] py-[3.33vw] md:py-[2vw] lg:py-[1.17vw]">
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
              <div className="my-auto">
                <RankingSection />
              </div>
            )}
          </div>
        </div>
      </div>
    </CityBackground>
  );
}
