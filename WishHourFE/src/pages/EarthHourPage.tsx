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

const TOKENS = {
  color: {
    title: '#ffffff',
    subtitle: 'rgba(255, 255, 255, 0.85)',
    date: 'rgba(255, 255, 255, 0.75)',
    wishCount: '#efc598',
    statsPanel: 'rgba(14, 18, 37, 0.62)',
    statsBorder: 'rgba(255, 255, 255, 0.14)',
    statsLabel: 'rgba(255, 255, 255, 0.62)',
    statsValue: '#ffffff',
    statsHint: 'rgba(255, 255, 255, 0.72)',
    devButtonBackground: 'rgba(255,255,255,0.12)',
    devButtonText: 'rgba(255,255,255,0.5)',
    devButtonBorder: 'rgba(255,255,255,0.2)',
  },
  size: {
    titleFontSize: '2.8vw',
    subtitleFontSize: '1.4vw',
    dateFontSize: '1.1vw',
    endedTitleFontSize: '2.8vw',
    endedCountFontSize: '1.3vw',
    endedCountNumberFontSize: '1.6vw',
    mapWidth: '40%',
    statsWidth: '72vw',
    statsNumberFontSize: '4.2vw',
    statsLabelFontSize: '1.1vw',
    statsHintFontSize: '1.2vw',
    statsTitleFontSize: '3.2vw',
  },
  spacing: {
    titleLetterSpacing: '0.4vw',
    subtitleLineHeight: 1,
    timerGap: '0.67vw',
    endedTitleLetterSpacing: '0.3vw',
    titleTop: '25%',
    subtitleTop: '35%',
    dateTop: '48%',
    timerTop: '55%',
    endedGap: '1vw',
    endedCountGap: '0.8vw',
    endedTitleTop: '15%',
    endedCountTop: '23%',
    mapTop: '30%',
    sectionPaddingX: '4vw',
    sectionPaddingY: '5vw',
    statsCardGap: '1.5vw',
    statsCardPaddingLg: '2.4vw',
    statsCardPaddingSm: '1.8vw',
    statsTitleMarginTop: '0.8vw',
  },
  typo: {
    titleWeight: 400,
    boldWeight: 700,
  },
  motion: {
    statsDuration: '850ms',
    statsEasing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;

const styles = {
  page: {
    minHeight: '200vh',
  } satisfies CSSProperties,

  heroSection: {
    position: 'relative',
    minHeight: '100vh',
  } satisfies CSSProperties,

  title: {
    position: 'absolute',
    top: TOKENS.spacing.titleTop,
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: TOKENS.size.titleFontSize,
    fontWeight: TOKENS.typo.titleWeight,
    color: TOKENS.color.title,
    letterSpacing: TOKENS.spacing.titleLetterSpacing,
    whiteSpace: 'nowrap',
    margin: 0,
  } satisfies CSSProperties,

  subtitle: {
    position: 'absolute',
    top: TOKENS.spacing.subtitleTop,
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: TOKENS.size.subtitleFontSize,
    color: TOKENS.color.subtitle,
    lineHeight: TOKENS.spacing.subtitleLineHeight,
    whiteSpace: 'nowrap',
    textAlign: 'center',
    margin: 0,
  } satisfies CSSProperties,

  date: {
    position: 'absolute',
    top: TOKENS.spacing.dateTop,
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: TOKENS.size.dateFontSize,
    color: TOKENS.color.date,
    whiteSpace: 'nowrap',
    margin: 0,
  } satisfies CSSProperties,

  timerRow: {
    position: 'absolute',
    top: TOKENS.spacing.timerTop,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: TOKENS.spacing.timerGap,
    alignItems: 'flex-start',
  } satisfies CSSProperties,

  endedHeroSection: {
    position: 'relative',
    minHeight: '100vh',
  } satisfies CSSProperties,

  endedTitle: {
    position: 'absolute',
    top: TOKENS.spacing.endedTitleTop,
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: TOKENS.size.endedTitleFontSize,
    fontWeight: TOKENS.typo.titleWeight,
    color: TOKENS.color.title,
    letterSpacing: TOKENS.spacing.endedTitleLetterSpacing,
    whiteSpace: 'nowrap',
    margin: 0,
  } satisfies CSSProperties,

  endedCount: {
    position: 'absolute',
    top: TOKENS.spacing.endedCountTop,
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: TOKENS.size.endedCountFontSize,
    color: TOKENS.color.title,
    margin: 0,
    display: 'flex',
    alignItems: 'baseline',
    gap: TOKENS.spacing.endedCountGap,
    whiteSpace: 'nowrap',
  } satisfies CSSProperties,

  endedCountNumber: {
    fontSize: TOKENS.size.endedCountNumberFontSize,
    fontWeight: TOKENS.typo.boldWeight,
    color: TOKENS.color.wishCount,
  } satisfies CSSProperties,

  mapWrapper: {
    position: 'absolute',
    top: TOKENS.spacing.mapTop,
    left: '50%',
    transform: 'translateX(-50%)',
    width: TOKENS.size.mapWidth,
  } satisfies CSSProperties,

  statsSection: {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: `${TOKENS.spacing.sectionPaddingY} ${TOKENS.spacing.sectionPaddingX}`,
    // 화면 밖에 있을 때 렌더링을 생략해 초기 로드 비용 절감
    contentVisibility: 'auto',
    containIntrinsicSize: '0 100vh',
  } satisfies CSSProperties,

  statsInner: {
    width: TOKENS.size.statsWidth,
    display: 'grid',
    gap: TOKENS.spacing.statsCardGap,
  } satisfies CSSProperties,

  statsHeroCard: {
    minHeight: '34vw',
    padding: TOKENS.spacing.statsCardPaddingLg,
    borderRadius: '2vw',
    background: TOKENS.color.statsPanel,
    border: `0.05vw solid ${TOKENS.color.statsBorder}`,
    boxShadow: '0 0.7vw 1.8vw rgba(0, 0, 0, 0.14)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  } satisfies CSSProperties,

  statsGrid: {
    display: 'grid',
    gap: TOKENS.spacing.statsCardGap,
    gridTemplateRows: '1fr 1fr',
  } satisfies CSSProperties,

  statsCard: {
    minHeight: '13vw',
    padding: TOKENS.spacing.statsCardPaddingSm,
    borderRadius: '1.5vw',
    background: TOKENS.color.statsPanel,
    border: `0.05vw solid ${TOKENS.color.statsBorder}`,
    boxShadow: '0 0.55vw 1.4vw rgba(0, 0, 0, 0.12)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  } satisfies CSSProperties,

  statsEyebrow: {
    margin: 0,
    color: TOKENS.color.statsLabel,
    fontSize: TOKENS.size.statsLabelFontSize,
    letterSpacing: '0.14vw',
    textTransform: 'uppercase',
  } satisfies CSSProperties,

  statsTitle: {
    margin: `${TOKENS.spacing.statsTitleMarginTop} 0 0`,
    color: TOKENS.color.title,
    fontSize: TOKENS.size.statsTitleFontSize,
    lineHeight: 1.08,
    fontWeight: TOKENS.typo.boldWeight,
  } satisfies CSSProperties,

  statsHint: {
    margin: 0,
    color: TOKENS.color.statsHint,
    fontSize: TOKENS.size.statsHintFontSize,
    lineHeight: 1.5,
  } satisfies CSSProperties,

  statsValue: {
    margin: 0,
    color: TOKENS.color.statsValue,
    fontSize: TOKENS.size.statsNumberFontSize,
    fontWeight: TOKENS.typo.boldWeight,
    lineHeight: 1,
  } satisfies CSSProperties,

  devButton: {
    position: 'fixed',
    bottom: '1.5vw',
    right: '1.5vw',
    zIndex: 10,
    padding: '0.4vw 0.9vw',
    fontSize: '0.8vw',
    background: TOKENS.color.devButtonBackground,
    color: TOKENS.color.devButtonText,
    border: `0.05vw solid ${TOKENS.color.devButtonBorder}`,
    borderRadius: '0.3vw',
    cursor: 'pointer',
  } satisfies CSSProperties,
} as const;

const getStatsSectionStyle = (isVisible: boolean): CSSProperties => ({
  opacity: isVisible ? 1 : 0,
  transform: isVisible ? 'translateY(0)' : 'translateY(2vw)',
  transition: [
    `opacity ${TOKENS.motion.statsDuration} ${TOKENS.motion.statsEasing}`,
    `transform ${TOKENS.motion.statsDuration} ${TOKENS.motion.statsEasing}`,
  ].join(', '),
  // 아직 화면에 진입하지 않은 상태에만 GPU 레이어 힌트를 줌
  // 애니메이션 완료 후에는 willChange를 해제해 GPU 메모리를 절약
  willChange: isVisible ? 'auto' : 'opacity, transform',
});

function StatsPlaceholderSection({
  isVisible,
  sectionRef,
}: {
  isVisible: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  // isVisible이 바뀔 때만 스타일 객체를 새로 생성
  const innerStyle = useMemo(
    () => ({ ...styles.statsInner, ...getStatsSectionStyle(isVisible) }),
    [isVisible],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="지구를 위한 다음 통계 영역"
      style={styles.statsSection}
    >
      <div
        className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]"
        style={innerStyle}
      >
        <article style={styles.statsHeroCard}>
          <div>
            <p style={styles.statsEyebrow}>Next Section</p>
            <h2 style={styles.statsTitle}>
              스크롤로 이어지는
              <br />
              통계 영역 준비 중
            </h2>
          </div>
          <p style={styles.statsHint}>
            실제 통계 데이터가 들어오면 이 구역에 카드, 그래프, 지도 기반
            요약을 자연스럽게 확장할 수 있도록 자리만 먼저 잡아둔 상태입니다.
          </p>
        </article>

        <div style={styles.statsGrid}>
          <article style={styles.statsCard}>
            <div>
              <p style={styles.statsEyebrow}>Placeholder A</p>
              <p style={styles.statsValue}>--</p>
            </div>
            <p style={styles.statsHint}>
              누적 참여 수나 실시간 집계 수치가 들어갈 예정입니다.
            </p>
          </article>

          <article style={styles.statsCard}>
            <div>
              <p style={styles.statsEyebrow}>Placeholder B</p>
              <p style={styles.statsValue}>--</p>
            </div>
            <p style={styles.statsHint}>
              국가별 분포, 시간대별 변화 같은 보조 통계가 들어갈 수 있습니다.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

function DevToggleButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} style={styles.devButton}>
      {label}
    </button>
  );
}

export default function EarthHourPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [debugEnded, setDebugEnded] = useState(false);
  const [isStatsVisible, setIsStatsVisible] = useState(false);
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const headerFadeFrameRef = useRef<number | null>(null);
  const autoScrollDirectionRef = useRef<'down' | 'up' | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);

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
      const statsSectionTop = statsSection.offsetTop;
      const heroTop = 0;
      const autoScrollTargetY = Math.max(0, statsSectionTop - window.innerHeight * 0.04);
      const isScrollingDown = currentScrollY > previousScrollY;
      const isScrollingUp = currentScrollY < previousScrollY;

      if (currentScrollY <= releaseScrollY) {
        autoScrollDirectionRef.current = null;
      }

      const shouldAssistDown =
        isScrollingDown &&
        currentScrollY >= triggerScrollY &&
        currentScrollY < autoScrollTargetY &&
        autoScrollDirectionRef.current !== 'down';

      const shouldAssistUp =
        isScrollingUp &&
        currentScrollY > triggerScrollY &&
        currentScrollY <= statsSectionTop &&
        autoScrollDirectionRef.current !== 'up';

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
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {isEnded ? (
        <>
          <section style={styles.endedHeroSection}>
            <div
              className="relative z-10 flex h-screen flex-col items-center justify-center text-center"
              style={{ gap: TOKENS.spacing.endedGap }}
            >
              <h1 style={styles.endedTitle}>어스아워가 끝났어요</h1>

              <p style={styles.endedCount}>
                총 소원
                <span style={styles.endedCountNumber}>
                  {TOTAL_WISH_COUNT.toLocaleString()}
                </span>
                개
              </p>

              <div style={styles.mapWrapper}>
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
        <div style={styles.page}>
          <section style={styles.heroSection}>
            <div className="relative z-10 flex h-screen flex-col items-center justify-center text-center">
              <h1 style={styles.title}>지구를 위한 한 시간</h1>

              <p style={styles.subtitle}>
                불을 끄고
                <br />
                별에게 소원을 빌어봐
              </p>

              <p style={styles.date}>3월 28일 오후 8:30까지</p>

              <div style={styles.timerRow}>
                <TimeBox value={timeLeft.days} label="day" />
                <TimeBox value={timeLeft.hours} label="hours" />
                <TimeBox value={timeLeft.minutes} label="minutes" />
                <TimeBox value={timeLeft.seconds} label="seconds" />
              </div>
            </div>
          </section>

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
