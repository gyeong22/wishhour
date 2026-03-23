import { useEffect, useRef, useState } from 'react';
import earthVectorImage from '../../assets/images/EarthVector.svg';
import sandglassVectorImage from '../../assets/images/SandglassVector.svg';
import { fetchEventMeta, fetchStatsOverview } from '../../features/stats/api';
import type { EventMeta } from '../../features/stats/types';
import SpeechBubble from './SpeechBubble';

// ============================================
// Earth Hour 목표 시간 설정
// ============================================
const TARGET_DATE = new Date('2026-03-28T20:30:00');

export function getTimeLeft() {
  const now = new Date();
  const diff = TARGET_DATE.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}

// ============================================
// 색상 — 네온 keyframe에서 참조
// ============================================
const COLOR_BADGE_BORDER = '#5B23FF';
const COLOR_BADGE_TITLE = '#1dffed';
const COLOR_DATE  = '#FF22FB';
const COLOR_TIME  = '#008BFF';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// ============================================

/** 전체 컨테이너 스케일 — 모바일 원경뷰 크기 (숫자만 변경: 0.5=50%, 0.7=70%, 1=원래크기) */
const SCALE_MOBILE = 'scale-[0.55]';
/** 전체 컨테이너 스케일 — 데스크톱 크기 (lg: 이상) */
const SCALE_DESKTOP = 'lg:scale-100';

/** 말풍선 wrapper 패딩 (우하단 여백) */
const BUBBLE_WRAPPER = 'hidden pb-[3vw] pr-[7.5vw] md:pb-[2.4vw] md:pr-[6vw] lg:block lg:pb-[2vw] lg:pr-[5vw]';
/** 말풍선 안 소원 개수 텍스트 크기 */
const BUBBLE_COUNT_TEXT = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.2vw]';

/** 배지 외부 래퍼 — 배지 전체를 감싸는 어두운 박스의 패딩/라운드 */
const BADGE_OUTER = 'rounded-l-[0.6vw] py-[1.2vw] pl-[1.1vw] md:rounded-l-[0.48vw] md:py-[1vw] md:pl-[0.84vw] lg:rounded-l-[0.4vw] lg:py-[0.8vw] lg:pl-[0.7vw]';
/** 배지 내부 최소 너비 — 전광판 가로 크기 */
const BADGE_MIN_WIDTH = 'min-w-[21vw] md:min-w-[16.8vw] lg:min-w-[14vw]';
/** 배지 내부 패딩 */
const BADGE_PADDING = 'px-[7vw] py-[1.2vw] md:px-[7vw] md:py-[1.2vw] lg:px-[7vw] lg:py-[1.2vw]';
/** 배지 내부 테두리 두께 (네온 보더) */
const BADGE_BORDER = 'border-[0.45vw] md:border-[0.36vw] lg:border-[0.3vw]';
/** 배지 내부 아이템 간격 */
const BADGE_INNER_GAP = 'gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]';

/** 배지 문구 텍스트 크기 (EARTH HOUR / 날짜 / 시간) */
const BADGE_TEXT = 'text-[3.5vw] tracking-[0.15vw] md:text-[1.8vw] md:tracking-[0.12vw] lg:text-[1.4vw] lg:tracking-[0.1vw]';

/** 기둥 높이 — 배지와 카운트다운 박스를 잇는 기둥 */
const PILLAR_HEIGHT = 'h-[2vw] md:h-[1.6vw] lg:h-[1.3vw]';
/** 기둥 너비 */
const PILLAR_WIDTH = 'w-[2.3vw] md:w-[2.3vw] lg:w-[2.3vw]';

/** 카운트다운 박스 높이 */
const BOX_HEIGHT = 'h-[25.5vw] md:h-[20.4vw] lg:h-[17vw]';
/** 카운트다운 박스 내부 패딩/간격/라운드 */
const BOX_INNER = 'gap-[1.2vw] rounded-t-[0.6vw] px-[4.5vw] md:gap-[1vw] md:rounded-t-[0.48vw] md:px-[3.6vw] lg:gap-[0.8vw] lg:rounded-t-[0.4vw] lg:px-[3vw]';
/** 날짜 텍스트 크기 ("3월 28일 ...") */
const DATE_TEXT = 'text-[3.2vw] md:text-[2.1vw] lg:text-[1.6vw]';
/** TimeBox 4개 사이 간격 */
const TIMEBOX_GAP = 'gap-[1vw] md:gap-[0.8vw] lg:gap-[0.67vw]';

/** TimeBox — 숫자 박스 크기/텍스트/패딩 */
const TIMEBOX_BOX = 'h-[8.3vw] min-w-[6.5vw] rounded-[0.6vw] border-[0.11vw] p-[0.6vw] text-[4.5vw] md:h-[6.6vw] md:min-w-[5.2vw] md:rounded-[0.48vw] md:border-[0.08vw] md:p-[0.48vw] md:text-[3.6vw] lg:h-[5.5vw] lg:min-w-[4.3vw] lg:rounded-[0.4vw] lg:border-[0.07vw] lg:p-[0.4vw] lg:text-[3vw]';
/** TimeBox — 숫자·라벨 사이 간격 */
const TIMEBOX_INNER_GAP = 'gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]';
/** TimeBox — 라벨 텍스트 크기 (hrs/min/sec) */
const TIMEBOX_LABEL = 'text-[3.2vw] tracking-[0.11vw] md:text-[1.6vw] md:tracking-[0.08vw] lg:text-[1vw] lg:tracking-[0.07vw]';

// ============================================
// 네온 펄스 애니메이션 — keyframe에서 색상값 참조 필요
// ============================================
const neonBright     = (c: string) => `0 0 0.8vw ${c}, 0 0 1vw ${c}, 0 0 0.1vw ${c}`;
const neonDim        = (c: string) => `0 0 0.3vw ${c}, 0 0 0.5vw ${c}`;
const neonDropBright = (c: string) => `drop-shadow(0 0 0.2vw ${c}) drop-shadow(0 0 0.4vw ${c})`;
const neonDropDim    = (c: string) => `drop-shadow(0 0 0.3vw ${c})`;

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
`;

// ============================================
// TimeBox — 반응형 카운트다운 숫자 박스
// ============================================
const SHORT_LABELS: Record<string, string> = {
  hours: 'hrs',
  minutes: 'min',
  seconds: 'sec',
};

export function TimeBox({ value, label }: { value: number; label: string }) {
  const shortLabel = SHORT_LABELS[label] ?? label;

  return (
    <div className={`flex flex-col items-center ${TIMEBOX_INNER_GAP}`}>
      <div className={`flex items-center justify-center border-solid border-white/15 bg-white/90 font-bold text-[#3a334c] ${TIMEBOX_BOX}`}>
        {pad(value)}
      </div>
      <span className={`text-white/80 ${TIMEBOX_LABEL}`}>
        <span className="lg:hidden">{shortLabel}</span>
        <span className="hidden lg:inline">{label}</span>
      </span>
    </div>
  );
}

/** 오늘까지 접수된 소원 총 개수 (추후 API 연동 예정) */
const DEFAULT_TOTAL_WISH_COUNT = 0;
const WISH_COUNT_ANIMATION_MS = 900;
const DEFAULT_COUNTDOWN_EVENT_ID = 1;
const OVERVIEW_REFRESH_MS = 10000;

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
  const [isWishCountAnimating, setIsWishCountAnimating] = useState(false);
  const previousWishCountRef = useRef(displayedWishCount);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
          const events = await fetchEventMeta();
          targetEventId = resolveCountdownEventId(events);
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
    setIsWishCountAnimating(true);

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
      setIsWishCountAnimating(false);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      setIsWishCountAnimating(false);
    };
  }, [resolvedWishCount]);

  return (
    <>
    <style>{NEON_PULSE_CSS}</style>

    {/* 전체 컨테이너: 화면 우하단 고정 (캐러셀 모드: relative 위치) */}
    <div
      className={`fixed bottom-0 right-0 z-10 flex flex-col items-end gap-0${!mobileCarousel ? ` ${SCALE_MOBILE} origin-bottom-right ${SCALE_DESKTOP}` : ''}`}
      style={mobileCarousel ? { position: 'relative', bottom: 'auto', right: 'auto' } : {}}
    >

      {/* 오늘까지 빈 소원 수 말풍선 */}
      <div
        className={BUBBLE_WRAPPER}
        style={mobileCarousel ? { paddingBottom: '1vh', paddingRight: 0 } : {}}
      >
        <SpeechBubble
          text={
            <>
              오늘까지 빈 소원은
              <br />
              <span
                className={`font-bold ${BUBBLE_COUNT_TEXT}`}
                style={{
                  display: 'inline-block',
                  transition: 'transform 180ms ease, color 180ms ease',
                  transform: isWishCountAnimating ? 'scale(1.08)' : 'scale(1)',
                  color: isWishCountAnimating ? '#7c3aed' : 'inherit',
                }}
              >
                {displayedWishCount}
              </span>{' '}
              개야 ...
            </>
          }
        />
      </div>

      {/* ========== EARTH HOUR 배지 박스 ========== */}
      <div className={`flex flex-col items-center bg-[#33303c] pr-0 ${BADGE_OUTER}`}>

        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div className={`flex flex-col items-center border-r-0 border-solid border-[#5B23FF] bg-[#320531] [animation:neonPulse_2s_ease-in-out_infinite] ${BADGE_MIN_WIDTH} ${BADGE_PADDING} ${BADGE_BORDER} ${BADGE_INNER_GAP}`}>

          {/* EARTH HOUR 타이틀 */}
          <span className={`font-bold text-white [animation:neonTextPulse_2s_ease-in-out_infinite] ${BADGE_TEXT}`}>
            EARTH  HOUR
          </span>

          {/* 아이콘(좌우) + 날짜·시간(가운데) */}
          <div className="flex w-full items-center justify-between">
            <img src={earthVectorImage} className="h-[2em] w-[2em] [animation:neonImagePulse_2s_ease-in-out_infinite]" alt="earth" />
            <div className={`flex flex-col items-center ${BADGE_INNER_GAP}`}>
              <span className={`text-[#FF22FB] [animation:neonTextPulsePink_2s_ease-in-out_infinite] ${BADGE_TEXT}`}>26.03.28</span>
              <span className={`font-bold text-[#008BFF] [animation:neonTextPulseBlue_2s_ease-in-out_infinite] ${BADGE_TEXT}`}>8:30pm</span>
            </div>
            <img src={sandglassVectorImage} className="h-[2em] w-[2em] [animation:neonImagePulse_2s_ease-in-out_infinite]" alt="sandglass" />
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
          3월 28일 (토) 오후 8:30 까지
        </div>

        <div className={`flex ${TIMEBOX_GAP}`}>
          <TimeBox value={timeLeft.days} label="day" />
          <TimeBox value={timeLeft.hours} label="hours" />
          <TimeBox value={timeLeft.minutes} label="minutes" />
          <TimeBox value={timeLeft.seconds} label="seconds" />
        </div>
      </div>
    </div>
    </>
  );
}
