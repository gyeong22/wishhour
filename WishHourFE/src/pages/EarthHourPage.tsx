import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import { TimeBox, getTimeLeft } from '../components/common/Countdown';
import DotWorldMap from '../components/common/DotWorldMap';
import KoalaBuilding from '../sections/home/KoalaCharacter';

const TOTAL_WISH_COUNT = 9478578941730;

type TimeLeft = ReturnType<typeof getTimeLeft>;

// ============================================
// Keyframe 애니메이션 — Tailwind으로 표현 불가하여 <style> 유지
// ============================================
const SCROLL_HINT_CSS = `
  @keyframes scrollHintBlink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.15; }
  }
  @keyframes scrollArrowGlow {
    0%, 100% { opacity: 0.35; filter: drop-shadow(0 0 0px rgba(255,255,255,0)); }
    50% { opacity: 1; filter: drop-shadow(0 0 6px rgba(255,255,255,0.75)); }
  }
`;

const STATS_TRANSITION =
  'opacity 850ms cubic-bezier(0.22, 1, 0.36, 1), transform 850ms cubic-bezier(0.22, 1, 0.36, 1)';

// ============================================
// 타이핑 효과 훅
// ============================================
const TW_LINE1 = '2026 어스아워가';
const TW_LINE2 = '다가오는중...';
const TW_TOTAL = TW_LINE1.length + TW_LINE2.length;

function useTypewriter(isActive: boolean, speedMs = 120) {
  const [count, setCount] = useState(0);
  const idRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isActive || idRef.current !== null) return;

    idRef.current = setInterval(() => {
      setCount(c => {
        if (c >= TW_TOTAL) {
          clearInterval(idRef.current!);
          idRef.current = null;
          return c;
        }
        return c + 1;
      });
    }, speedMs);
  }, [isActive, speedMs]);

  useEffect(() => () => { if (idRef.current) clearInterval(idRef.current); }, []);

  return {
    line1: TW_LINE1.slice(0, Math.min(count, TW_LINE1.length)),
    line2: count > TW_LINE1.length ? TW_LINE2.slice(0, count - TW_LINE1.length) : '',
    isLine2Started: count > TW_LINE1.length,
    isDone: count >= TW_TOTAL,
  };
}

// ============================================
// 통계 섹션 — 스크롤 진입 시 fade-in
// ============================================
function StatsPlaceholderSection({
  isVisible,
  sectionRef,
}: {
  isVisible: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const { line1, line2, isLine2Started } = useTypewriter(isVisible);

  const dynamicStyle = useMemo<CSSProperties>(
    () => ({
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(2vw)',
      transition: STATS_TRANSITION,
      willChange: isVisible ? 'auto' : 'opacity, transform',
    }),
    [isVisible],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="지구를 위한 다음 통계 영역"
      className="relative flex min-h-screen items-center justify-center px-[5vw] py-[10vw] md:px-[5vw] md:py-[6vw] lg:px-[4vw] lg:py-[5vw]"
    >
      <style>{`
        @keyframes tw-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .tw-cursor { animation: tw-blink 0.9s step-end infinite; }
      `}</style>

      <div
        className="grid w-[90vw] grid-cols-1 gap-[3vw] md:w-[80vw] md:gap-[2vw] lg:w-[72vw] lg:grid-cols-[1.15fr_0.85fr] lg:gap-[1.5vw]"
        style={dynamicStyle}
      >
        {/* 히어로 카드 */}
        <article className="flex flex-col justify-between rounded-[4vw] border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[5vw] shadow-[0_0.7vw_1.8vw_rgba(0,0,0,0.14)] md:rounded-[2.5vw] md:p-[3vw] lg:min-h-[34vw] lg:rounded-[2vw] lg:p-[2.4vw]">
          <div>
            <p className="m-0 text-[3.5vw] uppercase tracking-[0.28vw] text-white/60 md:text-[1.8vw] md:tracking-[0.18vw] lg:text-[1.1vw] lg:tracking-[0.14vw]">
              Next Section
            </p>
            <h2 className="mt-[1.6vw] text-[6.4vw] font-bold leading-[1.08] text-white md:mt-[1vw] md:text-[4.2vw] lg:mt-[0.8vw] lg:text-[3.2vw]">
              {line1}
              {!isLine2Started && <span className="tw-cursor">|</span>}
              {isLine2Started && (
                <>
                  <br />
                  {line2}
                  <span className="tw-cursor">|</span>
                </>
              )}
            </h2>
          </div>
          <p className="m-0 text-[3.5vw] leading-[1.5] text-white/70 md:text-[1.8vw] lg:text-[1.2vw]">
            실제 통계 데이터가 들어오면 이 구역에 카드, 그래프, 지도 기반
            요약을 자연스럽게 확장할 수 있도록 자리만 먼저 잡아둔 상태입니다.
          </p>
        </article>

        {/* 서브 카드 그리드 */}
        <div className="grid grid-rows-2 gap-[3vw] md:gap-[2vw] lg:gap-[1.5vw]">
          <article className="flex flex-col justify-between rounded-[3vw] border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[4vw] shadow-[0_0.55vw_1.4vw_rgba(0,0,0,0.12)] md:rounded-[2vw] md:p-[2.3vw] lg:min-h-[13vw] lg:rounded-[1.5vw] lg:p-[1.8vw]">
            <div>
              <p className="m-0 text-[3.5vw] uppercase tracking-[0.28vw] text-white/60 md:text-[1.8vw] md:tracking-[0.18vw] lg:text-[1.1vw] lg:tracking-[0.14vw]">
                Placeholder A
              </p>
              <p className="m-0 text-[8.4vw] font-bold leading-none text-white md:text-[5.5vw] lg:text-[4.2vw]">
                --
              </p>
            </div>
            <p className="m-0 text-[3.5vw] leading-[1.5] text-white/70 md:text-[1.8vw] lg:text-[1.2vw]">
              어스아워 관련 홈페이지나 설명이 들어갈 예정입니다.
            </p>
          </article>

          <article className="flex flex-col justify-between rounded-[3vw] border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[4vw] shadow-[0_0.55vw_1.4vw_rgba(0,0,0,0.12)] md:rounded-[2vw] md:p-[2.3vw] lg:min-h-[13vw] lg:rounded-[1.5vw] lg:p-[1.8vw]">
            <div>
              <p className="m-0 text-[3.5vw] uppercase tracking-[0.28vw] text-white/60 md:text-[1.8vw] md:tracking-[0.18vw] lg:text-[1.1vw] lg:tracking-[0.14vw]">
                Placeholder B
              </p>
              <p className="m-0 text-[8.4vw] font-bold leading-none text-white md:text-[5.5vw] lg:text-[4.2vw]">
                --
              </p>
            </div>
            <p className="m-0 text-[3.5vw] leading-[1.5] text-white/70 md:text-[1.8vw] lg:text-[1.2vw]">
              어스아워 관련 홈페이지나 설명이 들어갈 예정입니다.
            </p>
          </article>
        </div>
      </div>

      {/* 위 화살표 */}
      <ScrollArrow direction="up" />
    </section>
  );
}

// ============================================
// 스크롤 화살표
// ============================================
function ScrollArrow({ direction = 'down' }: { direction?: 'down' | 'up' }) {
  const points = direction === 'up' ? '1,13 12,1 23,13' : '1,1 12,13 23,1';
  const positionClass =
    direction === 'up'
      ? 'absolute top-[9vh] left-1/2 -translate-x-1/2'
      : 'absolute bottom-[9vh] left-1/2 -translate-x-1/2';

  const handleClick = () => {
    if (direction === 'down') {
      // 페이지 하단(통계 섹션)으로 이동
      window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: 'smooth' });
    } else {
      // 페이지 상단(히어로 섹션)으로 이동
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={direction === 'down' ? '아래로 스크롤' : '위로 스크롤'}
      className={`${positionClass} z-[11] cursor-pointer border-none bg-transparent p-[1vw] md:p-[0.6vw] lg:p-[0.4vw]`}
    >
      <svg
        className="w-[3vw] text-white/40 md:w-[2vw] lg:w-[1.4vw] [animation:scrollArrowGlow_1.8s_ease-in-out_infinite]"
        viewBox="0 0 24 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points={points} />
      </svg>
    </button>
  );
}

// ============================================
// 개발용 토글 버튼
// ============================================
function DevToggleButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-[3vw] right-[3vw] z-10 cursor-pointer rounded-[0.6vw] border-[0.05vw] border-white/20 bg-white/10 px-[2vw] py-[1vw] text-[1.6vw] text-white/50 md:bottom-[2vw] md:right-[2vw] md:rounded-[0.4vw] md:px-[1.2vw] md:py-[0.5vw] md:text-[1vw] lg:bottom-[1.5vw] lg:right-[1.5vw] lg:rounded-[0.3vw] lg:px-[0.9vw] lg:py-[0.4vw] lg:text-[0.8vw]"
    >
      {label}
    </button>
  );
}

// ============================================
// 메인 페이지
// ============================================
export default function EarthHourPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [debugEnded, setDebugEnded] = useState(false);
  const [isStatsVisible, setIsStatsVisible] = useState(false);
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const headerFadeFrameRef = useRef<number | null>(null);
  const autoScrollDirectionRef = useRef<'down' | 'up' | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const hasArrivedAtStatsRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const statsSection = statsSectionRef.current;
    if (!statsSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStatsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(statsSection);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateHeaderTitle = () => {
      const projectTitle = document.getElementById('project-title');
      if (!projectTitle) return;

      const fadeDistance = window.innerWidth * 0.1;
      const nextOpacity = Math.max(0, 1 - window.scrollY / fadeDistance);

      projectTitle.style.opacity = `${nextOpacity}`;
      projectTitle.style.visibility = nextOpacity > 0.02 ? 'visible' : 'hidden';
    };

    const handleScroll = () => {
      if (headerFadeFrameRef.current !== null) return;

      headerFadeFrameRef.current = window.requestAnimationFrame(() => {
        updateHeaderTitle();
        headerFadeFrameRef.current = null;
      });
    };

    updateHeaderTitle();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);

      if (headerFadeFrameRef.current !== null) {
        window.cancelAnimationFrame(headerFadeFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('earth-hour-scroll-hidden');
    document.body.classList.add('earth-hour-scroll-hidden');

    return () => {
      document.documentElement.classList.remove('earth-hour-scroll-hidden');
      document.body.classList.remove('earth-hour-scroll-hidden');
    };
  }, []);

  const isEnded =
    debugEnded ||
    (timeLeft.days === 0 &&
      timeLeft.hours === 0 &&
      timeLeft.minutes === 0 &&
      timeLeft.seconds === 0);

  useEffect(() => {
    if (isEnded) return;

    const handleAutoScrollAssist = () => {
      const statsSection = statsSectionRef.current;
      if (!statsSection) return;

      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollYRef.current;
      const triggerScrollY = window.innerWidth * 0.015;
      const releaseScrollY = window.innerWidth * 0.01;

      const heroTop = 0;
      const autoScrollTargetY = document.documentElement.scrollHeight - window.innerHeight;
      const isScrollingDown = currentScrollY > previousScrollY;
      const isScrollingUp = currentScrollY < previousScrollY;

      if (currentScrollY >= autoScrollTargetY * 0.9 && autoScrollDirectionRef.current === 'down') {
        hasArrivedAtStatsRef.current = true;
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
      }

      if (currentScrollY <= releaseScrollY) {
        autoScrollDirectionRef.current = null;
        hasArrivedAtStatsRef.current = false;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
      }

      if (autoScrollDirectionRef.current === 'down' && isScrollingUp) {
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
        lastScrollYRef.current = currentScrollY;
        return;
      }
      if (autoScrollDirectionRef.current === 'up' && isScrollingDown) {
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (autoScrollDirectionRef.current === 'down' && currentScrollY < autoScrollTargetY * 0.9) {
        window.scrollTo({ top: autoScrollTargetY, behavior: 'smooth' });
        lastScrollYRef.current = currentScrollY;
        return;
      }
      if (autoScrollDirectionRef.current === 'up' && currentScrollY > releaseScrollY) {
        window.scrollTo({ top: heroTop, behavior: 'smooth' });
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const shouldAssistDown =
        isScrollingDown &&
        currentScrollY >= triggerScrollY &&
        currentScrollY < autoScrollTargetY &&
        autoScrollDirectionRef.current === null;

      const shouldAssistUp =
        isScrollingUp &&
        currentScrollY > triggerScrollY &&
        autoScrollDirectionRef.current === null &&
        hasArrivedAtStatsRef.current &&
        autoScrollTimerRef.current === null;

      if (!shouldAssistDown && !shouldAssistUp) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const nextDirection = shouldAssistDown ? 'down' : 'up';
      const nextTargetY = shouldAssistDown ? autoScrollTargetY : heroTop;

      autoScrollDirectionRef.current = nextDirection;
      window.scrollTo({
        top: nextTargetY,
        behavior: 'smooth',
      });

      if (autoScrollTimerRef.current !== null) {
        window.clearTimeout(autoScrollTimerRef.current);
      }

      autoScrollTimerRef.current = window.setTimeout(() => {
        autoScrollTimerRef.current = null;
      }, 900);

      lastScrollYRef.current = currentScrollY;
    };

    lastScrollYRef.current = window.scrollY;
    window.addEventListener('scroll', handleAutoScrollAssist, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleAutoScrollAssist);

      if (autoScrollTimerRef.current !== null) {
        window.clearTimeout(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
    };
  }, [isEnded]);

  return (
    <CityBackground fixedToViewport scrollable contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {isEnded ? (
        <>
          {/* ============================================ */}
          {/* 종료 화면                                     */}
          {/* ============================================ */}
          <section className="relative min-h-screen">
            <div className="relative z-10 flex h-screen flex-col items-center justify-center gap-[2vw] text-center md:gap-[1.3vw] lg:gap-[1vw]">
              <h1 className="absolute left-1/2 top-[15%] m-0 -translate-x-1/2 whitespace-nowrap text-[5.6vw] font-normal tracking-[0.6vw] text-white md:text-[3.6vw] md:tracking-[0.4vw] lg:text-[2.8vw] lg:tracking-[0.3vw]">
                어스아워가 끝났어요
              </h1>

              <p className="absolute left-1/2 top-[23%] m-0 flex -translate-x-1/2 items-baseline gap-[1.6vw] whitespace-nowrap text-[3.5vw] text-white md:gap-[1vw] md:text-[1.8vw] lg:gap-[0.8vw] lg:text-[1.3vw]">
                총 소원
                <span className="text-[3.2vw] font-bold text-[#efc598] md:text-[2.1vw] lg:text-[1.6vw]">
                  {TOTAL_WISH_COUNT.toLocaleString()}
                </span>
                개
              </p>

              <div className="absolute left-1/2 top-[30%] w-[75%] -translate-x-1/2 md:w-[55%] lg:w-[40%]">
                <DotWorldMap />
              </div>
            </div>
          </section>

          <KoalaBuilding text="우리가 해냈어...!" isBubbleVisible />

          <DevToggleButton
            label="[DEV] 카운트다운 보기"
            onClick={() => setDebugEnded(false)}
          />
        </>
      ) : (
        <div className="min-h-[200vh]">
          {/* ============================================ */}
          {/* 히어로 섹션 — 카운트다운                       */}
          {/* ============================================ */}
          <section className="relative min-h-screen">
            <style>{SCROLL_HINT_CSS}</style>
            <div className="relative z-10 flex h-screen flex-col items-center justify-center text-center">
              <h1 className="absolute left-1/2 top-[25%] m-0 -translate-x-1/2 whitespace-nowrap text-[5.6vw] font-normal tracking-[0.8vw] text-white md:text-[3.6vw] md:tracking-[0.5vw] lg:text-[2.8vw] lg:tracking-[0.4vw]">
                지구를 위한 한 시간
              </h1>

              <p className="absolute left-1/2 top-[35%] m-0 -translate-x-1/2 whitespace-nowrap text-center text-[2.8vw] leading-relaxed text-white/85 md:text-[1.8vw] lg:text-[1.4vw]">
                불을 끄고
                <br />
                별에게 소원을 빌어봐
              </p>

              <p className="absolute left-1/2 top-[48%] m-0 -translate-x-1/2 whitespace-nowrap text-[3.5vw] text-white/75 md:text-[1.8vw] lg:text-[1.1vw]">
                3월 28일 오후 8:30까지
              </p>

              <div className="absolute left-1/2 top-[55%] flex -translate-x-1/2 items-start gap-[1.34vw] md:gap-[0.87vw] lg:gap-[0.67vw]">
                <TimeBox value={timeLeft.days} label="day" />
                <TimeBox value={timeLeft.hours} label="hours" />
                <TimeBox value={timeLeft.minutes} label="minutes" />
                <TimeBox value={timeLeft.seconds} label="seconds" />
              </div>

              {/* 스크롤 유도 텍스트 */}
              <p className="pointer-events-none absolute bottom-[20vh] left-1/2 z-[11] m-0 -translate-x-1/2 whitespace-nowrap text-[3.5vw] tracking-[0.2vw] text-white/40 md:text-[1.8vw] md:tracking-[0.14vw] lg:text-[1.2vw] lg:tracking-[0.1vw] [animation:scrollHintBlink_2s_ease-in-out_infinite]">
                아래로 스크롤해보세요
              </p>

              {/* 아래 화살표 */}
              <ScrollArrow />
            </div>
          </section>

          {/* ============================================ */}
          {/* 통계 플레이스홀더 섹션                         */}
          {/* ============================================ */}
          <StatsPlaceholderSection
            isVisible={isStatsVisible}
            sectionRef={statsSectionRef}
          />

          <DevToggleButton
            label="[DEV] 종료 화면 보기"
            onClick={() => setDebugEnded(true)}
          />
        </div>
      )}
    </CityBackground>
  );
}