import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 최대 너비 */
const CARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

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
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 간격 - 섹션 간격 */
const SECTION_GAP = 'gap-[4.44vw] md:gap-[2.67vw] lg:gap-[1.56vw]';

// ============================================
// 통계 섹션
// ============================================

/** 총 소원 수 섹션 */
type WishCountSectionProps = {
  totalCount: number;
};

function WishCountSection({ totalCount }: WishCountSectionProps) {
  return (
    <div className="flex flex-col gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>
        시간당 소원 수
      </h3>
      <div className="flex items-baseline gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
        <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
          {totalCount.toLocaleString()}
        </span>
        <span className={`${TEXT_BASE} text-[#888]`}>개</span>
      </div>
    </div>
  );
}

/** 소원 대상 수 섹션 */
type WishTargetSectionProps = {
  personCount: number;
  thingCount: number;
};

function WishTargetSection({ personCount, thingCount }: WishTargetSectionProps) {
  return (
    <div className="flex flex-col gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>
        소원 대상 수
      </h3>
      <div className={`flex gap-[2.67vw] md:gap-[1.6vw] lg:gap-[0.94vw]`}>
        {/* 사람 */}
        <div className="flex flex-col gap-[0.56vw] md:gap-[0.33vw] lg:gap-[0.2vw]">
          <span className={`${TEXT_SM} text-[#666]`}>사람</span>
          <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
            {personCount.toLocaleString()}
          </span>
        </div>

        {/* 일 */}
        <div className="flex flex-col gap-[0.56vw] md:gap-[0.33vw] lg:gap-[0.2vw]">
          <span className={`${TEXT_SM} text-[#666]`}>일</span>
          <span className={`${TEXT_LARGE_NUM} font-bold text-[#6b5ba9]`}>
            {thingCount.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

/** 나라별 TOP 5 섹션 */
type CountryStats = {
  name: string;
  count: number;
};

type CountryTopSectionProps = {
  data: CountryStats[];
};

function CountryTopSection({ data }: CountryTopSectionProps) {
  // 최댓값으로 정규화 (막대 너비 계산용)
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="flex flex-col gap-[1.11vw] md:gap-[0.67vw] lg:gap-[0.39vw]">
      <h3 className={`${TEXT_SECTION_TITLE} font-bold text-[#3e3959]`}>
        나라별 소원 수 <span className="text-[#999]">TOP 5</span>
      </h3>

      <div className={`flex flex-col gap-[1.78vw] md:gap-[1.07vw] lg:gap-[0.63vw]`}>
        {data.map((item, index) => {
          const percentage = (item.count / maxCount) * 100;

          return (
            <div key={index} className="flex flex-col gap-[0.56vw] md:gap-[0.33vw] lg:gap-[0.2vw]">
              {/* 국가명 + 숫자 */}
              <div className="flex justify-between">
                <span className={`${TEXT_SM} text-[#666]`}>{item.name}</span>
                <span className={`${TEXT_SM} font-semibold text-[#6b5ba9]`}>
                  {item.count.toLocaleString()}
                </span>
              </div>

              {/* 막대 그래프 */}
              <div className="h-[0.84vw] md:h-[0.5vw] lg:h-[0.29vw] bg-[#e8e8f0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6b5ba9] to-[#8a7bb3] rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// Stats Page
// ============================================

export default function StatsPage() {
  // TODO: API에서 데이터 가져오기
  const mockData = {
    totalWishCount: 322394,
    personCount: 1994,
    thingCount: 11063,
    countryTop5: [
      { name: '대한민국', count: 95230 },
      { name: '일본', count: 65420 },
      { name: '필리핀', count: 45890 },
      { name: '인도', count: 32150 },
      { name: '대만', count: 28320 },
    ],
  };

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-dvh flex-col"
    >
      <Header />

      {/* 메인 콘텐츠 */}
      <div className="flex flex-1 items-center justify-center px-[5.33vw] md:px-[3.19vw] lg:px-[1.875vw] py-[3.33vw] md:py-[2vw] lg:py-[1.17vw]">
        <div className={CARD_MAX_W}>
          <div className={`${CARD} ${SECTION_GAP}`}>
            <WishCountSection totalCount={mockData.totalWishCount} />
            <WishTargetSection
              personCount={mockData.personCount}
              thingCount={mockData.thingCount}
            />
            <CountryTopSection data={mockData.countryTop5} />
          </div>
        </div>
      </div>
    </CityBackground>
  );
}
