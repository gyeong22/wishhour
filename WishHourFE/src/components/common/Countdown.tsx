import { useEffect, useRef, useState, type CSSProperties } from 'react';
import earthVectorImage from '../../assets/images/EarthVector.svg';
import sandglassVectorImage from '../../assets/images/SandglassVector.svg';
import { fetchEventMeta, fetchStatsOverview } from '../../features/stats/api';
import type { EventMeta } from '../../features/stats/types';
import TimeBox from './TimeBox';
import { getTimeLeft } from '../../utils/countdownUtils';

// ============================================
// 색상 — 네온 keyframe에서 참조
// ============================================
const COLOR_BADGE_BORDER = '#5B23FF';
const COLOR_BADGE_TITLE = '#1dffed';
const COLOR_DATE  = '#FF22FB';
const COLOR_TIME  = '#008BFF';

// ============================================
// ✏️ 폰트 사이즈 — 여기서 수정하세요
// ============================================
/** 배지 타이틀 텍스트 (EARTH HOUR) */
const BADGE_TITLE_TEXT   = 'text-[5vw] tracking-[0.15vw] md:text-[3.5vw] md:tracking-[0.12vw] lg:text-[2.5vw] lg:tracking-[0.1vw]';
/** 배지 날짜 텍스트 (27.03.27) */
const BADGE_DATE_TEXT    = 'text-[3.5vw] tracking-[0.15vw] md:text-[2vw] md:tracking-[0.12vw] lg:text-[1.5vw] lg:tracking-[0.1vw]';
/** 배지 시간 텍스트 (8:30pm) */
const BADGE_TIME_TEXT    = 'text-[3.5vw] tracking-[0.15vw] md:text-[2vw] md:tracking-[0.12vw] lg:text-[1.5vw] lg:tracking-[0.1vw]';
/** 배지 보조 타이틀 텍스트 (오늘까지 빈 소원) */
const BADGE_ALT_TITLE_TEXT = 'text-[4vw] md:text-[3.3vw] lg:text-[2vw]';
/** 배지 소원 개수 텍스트 */
const BADGE_COUNT_VALUE_TEXT = 'text-[4.1vw] md:text-[2.6vw] lg:text-[1.9vw]';
/** 카운트다운 날짜 ("3월 28일...") */
const DATE_TEXT          = 'text-[3.2vw] md:text-[2.1vw] lg:text-[1.6vw]';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// ============================================

/** 전체 컨테이너 스케일 — 모바일 원경뷰 크기 (숫자만 변경: 0.5=50%, 0.7=70%, 1=원래크기) */
const SCALE_MOBILE = 'scale-[0.55]';
/** 전체 컨테이너 스케일 — 데스크톱 크기 (lg: 이상) */
const SCALE_DESKTOP = 'lg:scale-100';

/** 배지 외부 래퍼 — 배지 전체를 감싸는 어두운 박스의 패딩/라운드 */
const BADGE_OUTER = 'rounded-l-[0.6vw] py-[1.2vw] pl-[1.1vw] md:rounded-l-[0.48vw] md:py-[1vw] md:pl-[0.84vw] lg:rounded-l-[0.4vw] lg:py-[0.8vw] lg:pl-[0.7vw]';
/** 배지 내부 최소 너비 — 원본 전광판 가로 크기 유지 */
const BADGE_MIN_WIDTH = 'min-w-[21vw] md:min-w-[16.8vw] lg:min-w-[14vw]';
/** 배지 내부 패딩 */
const BADGE_PADDING = 'px-[7vw] py-[1.2vw] md:px-[7vw] md:py-[1.2vw] lg:px-[5vw] lg:py-[1vw]';
/** 배지 보조 페이지 내부 패딩 — 긴 한글 타이틀이 줄바꿈되지 않도록 좌우 여백을 줄인다 */
const BADGE_ALT_PADDING = 'px-[5vw] py-[1.2vw] md:px-[1.8vw] md:py-[1.2vw] lg:px-[3vw] lg:py-[1vw]';
/** 배지 내부 테두리 두께 (네온 보더) */
const BADGE_BORDER = 'border-[0.0vw] md:border-[0.0vw] lg:border-[0.1vw]';
/** 배지 내부 아이템 간격 */
const BADGE_INNER_GAP = 'gap-[0vw] md:gap-[0vw] lg:gap-[0vw]';
/** 배지 보조 페이지 수직 정렬 — 제목과 숫자 묶음을 전광판 중앙 쪽으로 내린다 */
const BADGE_ALT_LAYOUT = 'justify-center gap-[0.5vw] md:gap-[0.4vw] lg:gap-[0.3vw]';
/** 배지 네온 반짝임 1주기 */
const BADGE_NEON_PULSE_DURATION_MS = 2000;
/** 배지 내용 전환 주기 — 네온 반짝임 주기의 두 배 */
const BADGE_ROTATE_INTERVAL_MS = BADGE_NEON_PULSE_DURATION_MS * 2;

/** 기둥 높이 — 배지와 카운트다운 박스를 잇는 기둥 */
const PILLAR_HEIGHT = 'h-[2vw] md:h-[1.6vw] lg:h-[1.3vw]';
/** 기둥 너비 */
const PILLAR_WIDTH = 'w-[2.6vw] md:w-[2.3vw] lg:w-[2.3vw]';

/** 카운트다운 박스 높이 */
const BOX_HEIGHT = 'h-[25.5vw] md:h-[20.4vw] lg:h-[17vw]';
/** 카운트다운 박스 내부 패딩/간격/라운드 */
const BOX_INNER = 'gap-[1.2vw] rounded-t-[0.6vw] px-[4.5vw] md:gap-[1vw] md:rounded-t-[0.48vw] md:px-[3.6vw] lg:gap-[0.8vw] lg:rounded-t-[0.4vw] lg:px-[3vw]';
/** TimeBox 4개 사이 간격 */
const TIMEBOX_GAP = 'gap-[1vw] md:gap-[0.8vw] lg:gap-[0.67vw]';
const TIMEBOX_SEPARATOR_WRAP = 'flex h-[8.3vw] items-center md:h-[6.6vw] lg:h-[5.5vw]';
const TIMEBOX_SEPARATOR =
  '-mx-[0.66vw] text-[3.1vw] font-bold leading-none text-white ' +
  'md:-mx-[0.46vw] md:text-[2.2vw] ' +
  'lg:-mx-[0.32vw] lg:text-[1.6vw]';

// ============================================
// 네온 펄스 애니메이션 — keyframe에서 색상값 참조 필요
// ============================================
const neonBright     = (c: string) => `0 0 0.8vw ${c}, 0 0 0.8vw ${c}, 0 0 0.08vw ${c}`;
const neonDim        = (c: string) => `0 0 0.3vw ${c}, 0 0 0.3vw ${c}`;
const neonDropBright = (c: string) => `drop-shadow(0 0 0.2vw ${c}) drop-shadow(0 0 0.3vw ${c})`;
const neonDropDim    = (c: string) => `drop-shadow(0 0 0.2vw ${c})`;

const NEON_PULSE_CSS = `
  @keyframes neonPulse {
    0%, 100% { box-shadow: ${neonBright(COLOR_BADGE_BORDER)}; }
    50%       { box-shadow: ${neonDim(COLOR_BADGE_BORDER)}; }
  }
  @keyframes neonTextPulse {
    0%, 100% { text-shadow: ${neonBright(COLOR_BADGE_TITLE)}; }
    50%       { text-shadow: ${neonDim(COLOR_BADGE_TITLE)}; }
  }
  @keyframes neonTextPulsePink {
    0%, 100% { text-shadow: ${neonBright(COLOR_DATE)}; }
    50%       { text-shadow: ${neonDim(COLOR_DATE)}; }
  }
  @keyframes neonTextPulseBlue {
    0%, 100% { text-shadow: ${neonBright(COLOR_TIME)}; }
    50%       { text-shadow: ${neonDim(COLOR_TIME)}; }
  }
  @keyframes neonImagePulse {
    0%, 100% { filter: ${neonDropBright(COLOR_DATE)}; }
    50%       { filter: ${neonDropDim(COLOR_DATE)}; }
  }

  .display-board-texture {
    background-color: #24031f;
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
      linear-gradient(180deg, rgba(255, 255, 255, 0.012), rgba(0, 0, 0, 0.16));
    background-size: 5px 5px, 5px 5px, 100% 100%;
    background-position: 0 0, 0 0, 0 0;
  }

  .display-board-title {
    color: transparent;
    background-image:
      linear-gradient(180deg, rgba(239, 255, 252, 0.96), rgba(29, 255, 237, 0.82)),
      linear-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
    background-size: 100% 100%, 4px 4px, 4px 4px;
    background-position: 0 0, 0 0, 0 0;
    -webkit-background-clip: text;
    background-clip: text;
  }
`;


/** 오늘까지 접수된 소원 총 개수 (추후 API 연동 예정) */
const DEFAULT_TOTAL_WISH_COUNT = 0;
const WISH_COUNT_ANIMATION_MS = 900;
const DEFAULT_COUNTDOWN_EVENT_ID = 1;
const OVERVIEW_REFRESH_MS = 10000;
const EVENT_META_REFRESH_MS = 5 * 60 * 1000;
const BADGE_SLIDES = ['default', 'wishCount'] as const;

type BadgeSlide = (typeof BADGE_SLIDES)[number];

const styles = {
  badgeBoardAnimation: {
    animation: `neonPulse ${BADGE_NEON_PULSE_DURATION_MS}ms ease-in-out infinite`,
  } satisfies CSSProperties,

  badgeTitleAnimation: {
    animation: `neonTextPulse ${BADGE_NEON_PULSE_DURATION_MS}ms ease-in-out infinite`,
  } satisfies CSSProperties,

  badgePinkTextAnimation: {
    animation: `neonTextPulsePink ${BADGE_NEON_PULSE_DURATION_MS}ms ease-in-out infinite`,
  } satisfies CSSProperties,

  badgeBlueTextAnimation: {
    animation: `neonTextPulseBlue ${BADGE_NEON_PULSE_DURATION_MS}ms ease-in-out infinite`,
  } satisfies CSSProperties,

  badgeImageAnimation: {
    animation: `neonImagePulse ${BADGE_NEON_PULSE_DURATION_MS}ms ease-in-out infinite`,
  } satisfies CSSProperties,
} as const;

/**
 * 홈 Countdown은 Earth Hour 대표 이벤트 1개만 기준으로 total을 보여준다.
 *
 * 우선순위:
 * 1. active=true 이벤트
 * 2. 남아 있는 이벤트 중 가장 먼저 끝나는 이벤트
 * 3. 그래도 없으면 첫 번째 이벤트
 * 4. 이벤트 목록 자체가 비어 있으면 fallback eventId=1
 */
function resolveCountdownEventId(events: EventMeta[]): number | null {
  if (events.length === 0) {
    return DEFAULT_COUNTDOWN_EVENT_ID;
  }

  const activeEvent = events.find((event) => event.active);
  if (activeEvent) {
    return activeEvent.eventId;
  }

  const now = Date.now();
  const upcomingEvent = [...events]
    .filter((event) => new Date(event.endsAt).getTime() >= now)
    .sort((a, b) => new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime())[0];

  return upcomingEvent?.eventId ?? events[0].eventId;
}

// ============================================
// Countdown 메인 컴포넌트
// ============================================
type CountdownProps = {
  mobileCarousel?: boolean;
  layoutMode?: 'fixed' | 'flow';
  isLightsOff?: boolean;
  /**
   * 부모에서 total을 이미 계산해 전달할 수 있게 열어둔 prop.
   * 값을 넘기면 Countdown 내부 overview polling은 생략한다.
   */
  totalWishCount?: number;
  /**
   * 특정 이벤트를 기준으로 total을 강제하고 싶을 때 사용한다.
   * 값을 넘기지 않으면 이벤트 목록에서 대표 eventId를 자동 선택한다.
   */
  eventId?: number | null;
};

export default function Countdown({
  mobileCarousel = false,
  layoutMode = 'fixed',
  isLightsOff = false,
  totalWishCount,
  eventId = null,
}: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [resolvedWishCount, setResolvedWishCount] = useState(
    totalWishCount ?? DEFAULT_TOTAL_WISH_COUNT
  );
  const [displayedWishCount, setDisplayedWishCount] = useState(
    totalWishCount ?? DEFAULT_TOTAL_WISH_COUNT
  );
  const [activeBadgeSlide, setActiveBadgeSlide] = useState<BadgeSlide>(BADGE_SLIDES[0]);
  const previousWishCountRef = useRef(displayedWishCount);
  const resolvedEventIdRef = useRef<number | null>(eventId);
  const lastEventMetaFetchedAtRef = useRef(0);
  const isDefaultBadgeSlide = activeBadgeSlide === 'default';
  const badgeContentPaddingClass = isDefaultBadgeSlide ? BADGE_PADDING : BADGE_ALT_PADDING;
  const badgeContentLayoutClass = isDefaultBadgeSlide ? '' : BADGE_ALT_LAYOUT;
  const isFlowLayout = mobileCarousel || layoutMode === 'flow';
  const badgeBoardStyle: CSSProperties = {
    ...styles.badgeBoardAnimation,
    filter: isLightsOff ? 'brightness(0.28)' : 'brightness(1)',
    boxShadow: isLightsOff ? 'none' : undefined,
    transition: 'filter 1200ms ease-out, box-shadow 1200ms ease-out',
  };
  const badgeTextStyle: CSSProperties = isLightsOff
    ? { animation: 'none', opacity: 0.32, textShadow: 'none', transition: 'opacity 1200ms ease-out, text-shadow 1200ms ease-out' }
    : {};
  const badgeImageStyle: CSSProperties = isLightsOff
    ? { animation: 'none', opacity: 0.28, filter: 'none', transition: 'opacity 1200ms ease-out, filter 1200ms ease-out' }
    : {};

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveBadgeSlide((currentSlide) =>
        currentSlide === BADGE_SLIDES[0] ? BADGE_SLIDES[1] : BADGE_SLIDES[0]
      );
    }, BADGE_ROTATE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (eventId == null) {
      resolvedEventIdRef.current = null;
      lastEventMetaFetchedAtRef.current = 0;
      return;
    }

    resolvedEventIdRef.current = eventId;
    lastEventMetaFetchedAtRef.current = Date.now();
  }, [eventId]);

  useEffect(() => {
    if (totalWishCount !== undefined) {
      setResolvedWishCount(totalWishCount);
      return;
    }

    let cancelled = false;

    async function loadOverviewTotal() {
      try {
        let targetEventId = eventId;

        if (targetEventId == null) {
          const now = Date.now();
          const shouldRefreshEventMeta =
            resolvedEventIdRef.current == null ||
            now - lastEventMetaFetchedAtRef.current >= EVENT_META_REFRESH_MS;

          if (shouldRefreshEventMeta) {
            const events = await fetchEventMeta();
            targetEventId = resolveCountdownEventId(events);
            resolvedEventIdRef.current = targetEventId;
            lastEventMetaFetchedAtRef.current = Date.now();
          } else {
            targetEventId = resolvedEventIdRef.current;
          }
        }

        targetEventId = targetEventId ?? DEFAULT_COUNTDOWN_EVENT_ID;

        const overview = await fetchStatsOverview(targetEventId);

        if (!cancelled) {
          setResolvedWishCount(overview.total);
        }
      } catch {
        // Countdown은 홈의 보조 숫자라서, stats 요청 실패가 홈 전체를 깨지 않게 0으로 fallback한다.
        if (!cancelled) {
          setResolvedWishCount(DEFAULT_TOTAL_WISH_COUNT);
        }
      }
    }

    void loadOverviewTotal();
    const intervalId = window.setInterval(() => {
      void loadOverviewTotal();
    }, OVERVIEW_REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [eventId, totalWishCount]);

  useEffect(() => {
    const startValue = previousWishCountRef.current;
    const endValue = resolvedWishCount;

    if (startValue === endValue) {
      previousWishCountRef.current = endValue;
      setDisplayedWishCount(endValue);
      return;
    }

    let animationFrameId = 0;
    const startedAt = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startedAt;
      const progress = Math.min(elapsed / WISH_COUNT_ANIMATION_MS, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + (endValue - startValue) * easedProgress);

      setDisplayedWishCount(nextValue);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(animate);
        return;
      }

      setDisplayedWishCount(endValue);
      previousWishCountRef.current = endValue;
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [resolvedWishCount]);

  return (
    <>
    <style>{NEON_PULSE_CSS}</style>

    {/* 전체 컨테이너: 화면 우하단 고정 (캐러셀 모드: relative 위치) */}
    <div
      className={`${isFlowLayout ? 'relative' : 'fixed bottom-0 right-0'} z-10 flex flex-col items-end gap-0${!mobileCarousel ? ` ${SCALE_MOBILE} origin-bottom-right ${SCALE_DESKTOP}` : ''}`}
      style={isFlowLayout ? { bottom: 'auto', right: 'auto' } : {}}
    >

      {/* ========== EARTH HOUR 배지 박스 ========== */}
      <div className={`flex flex-col items-center bg-[#33303c] pr-0 ${BADGE_OUTER}`}>

        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div
          className={`display-board-texture relative overflow-hidden border-r-0 border-solid border-[#5B23FF] ${BADGE_MIN_WIDTH} ${BADGE_BORDER}`}
          style={badgeBoardStyle}
        >
          {/* 원본 EARTH HOUR 레이아웃을 invisible로 유지해 전광판 크기를 고정한다. */}
          <div
            className={`invisible flex flex-col items-center ${BADGE_PADDING} ${BADGE_INNER_GAP}`}
            aria-hidden="true"
          >
            <span
              className={`display-board-title font-bold ${BADGE_TITLE_TEXT}`}
              style={{ ...styles.badgeTitleAnimation, ...badgeTextStyle }}
            >
              EARTH  HOUR
            </span>

            <div className="flex w-full items-center justify-between gap-[3vw] md:gap-[1.2vw] lg:gap-[1vw]">
              <img
                src={earthVectorImage}
                className="h-[2em] w-[2em]"
                style={{ ...styles.badgeImageAnimation, ...badgeImageStyle }}
                alt="earth"
              />
              <div className={`flex flex-col items-center ${BADGE_INNER_GAP}`}>
                <span
                  className={`block whitespace-nowrap text-[#FF22FB] ${BADGE_DATE_TEXT}`}
                  style={{ ...styles.badgePinkTextAnimation, ...badgeTextStyle }}
                >
                  27.03.27
                </span>
                <span
                  className={`block whitespace-nowrap font-bold text-[#008BFF] ${BADGE_TIME_TEXT}`}
                  style={{ ...styles.badgeBlueTextAnimation, ...badgeTextStyle }}
                >
                  8:30pm
                </span>
              </div>
              <img
                src={sandglassVectorImage}
                className="h-[2em] w-[2em]"
                style={{ ...styles.badgeImageAnimation, ...badgeImageStyle }}
                alt="sandglass"
              />
            </div>
          </div>

          <div
            className={`absolute inset-0 flex flex-col items-center ${badgeContentPaddingClass} ${BADGE_INNER_GAP} ${badgeContentLayoutClass}`}
          >
            <span
              className={`display-board-title whitespace-nowrap font-bold ${isDefaultBadgeSlide ? BADGE_TITLE_TEXT : BADGE_ALT_TITLE_TEXT}`}
              style={{ ...styles.badgeTitleAnimation, ...badgeTextStyle }}
            >
              {isDefaultBadgeSlide ? 'EARTH  HOUR' : '오늘까지 빈 소원'}
            </span>

            <div className="flex w-full items-center justify-between gap-[3vw] md:gap-[1.2vw] lg:gap-[1vw]">
              <img
                src={earthVectorImage}
                className="h-[2em] w-[2em]"
                style={{ ...styles.badgeImageAnimation, ...badgeImageStyle }}
                alt="earth"
              />
              <div className={`flex flex-col items-center ${BADGE_INNER_GAP}`}>
                {isDefaultBadgeSlide ? (
                  <>
                    <span
                      className={`block whitespace-nowrap text-[#FF22FB] ${BADGE_DATE_TEXT}`}
                      style={{ ...styles.badgePinkTextAnimation, ...badgeTextStyle }}
                    >
                      27.03.27
                    </span>
                    <span
                      className={`block whitespace-nowrap font-bold text-[#008BFF] ${BADGE_TIME_TEXT}`}
                      style={{ ...styles.badgeBlueTextAnimation, ...badgeTextStyle }}
                    >
                      8:30pm
                    </span>
                  </>
                ) : (
                  <span
                    className={`block whitespace-nowrap font-bold tabular-nums text-[#FF22FB] ${BADGE_COUNT_VALUE_TEXT}`}
                    style={{ ...styles.badgePinkTextAnimation, ...badgeTextStyle }}
                  >
                    {displayedWishCount.toLocaleString()}
                    <span className="text-white"> 개</span>
                  </span>
                )}
              </div>
              <img
                src={sandglassVectorImage}
                className="h-[2em] w-[2em]"
                style={{ ...styles.badgeImageAnimation, ...badgeImageStyle }}
                alt="sandglass"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========== 기둥 (배지 ↔ 카운트다운 연결) ========== */}
      <div className={`relative w-full ${PILLAR_HEIGHT}`}>
        <div className={`absolute left-[35%] h-full bg-[#33303c] ${PILLAR_WIDTH}`} />
        <div className={`absolute right-[15%] h-full bg-[#33303c] ${PILLAR_WIDTH}`} />
      </div>

      {/* ========== 카운트다운 박스 ========== */}
      <div className={`box-border flex flex-col items-center justify-center bg-[#33303c] ${BOX_HEIGHT} ${BOX_INNER}`}>
        <div className={`text-white ${DATE_TEXT}`}>
          3월 27일 (토) 오후 8:30 까지
        </div>

        <div className={`flex items-start ${TIMEBOX_GAP}`}>
          <TimeBox value={timeLeft.days} label="day" />
          <div className={TIMEBOX_SEPARATOR_WRAP}>
            <span className={TIMEBOX_SEPARATOR} aria-hidden="true">:</span>
          </div>
          <TimeBox value={timeLeft.hours} label="hours" />
          <div className={TIMEBOX_SEPARATOR_WRAP}>
            <span className={TIMEBOX_SEPARATOR} aria-hidden="true">:</span>
          </div>
          <TimeBox value={timeLeft.minutes} label="minutes" />
          <div className={TIMEBOX_SEPARATOR_WRAP}>
            <span className={TIMEBOX_SEPARATOR} aria-hidden="true">:</span>
          </div>
          <TimeBox value={timeLeft.seconds} label="seconds" />
        </div>
      </div>
    </div>
    </>
  );
}
