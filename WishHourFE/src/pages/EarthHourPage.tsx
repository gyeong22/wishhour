import { useEffect, useState, type CSSProperties } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import { TimeBox, getTimeLeft } from '../components/common/Countdown';
import DotWorldMap from '../components/common/DotWorldMap';
import KoalaBuilding from '../sections/home/KoalaCharacter';


// ============================================
// 상수
// ============================================

/** 총 소원 개수 — API 연동 전 임시 하드코딩 */
const TOTAL_WISH_COUNT = 9478578941730;

// ============================================
// 타입 정의
// ============================================

type TimeLeft = ReturnType<typeof getTimeLeft>;

// ============================================
// 디자인 토큰
// ============================================

const TOKENS = {
  color: {
    title: '#ffffff',
    subtitle: 'rgba(255, 255, 255, 0.85)',
    date: 'rgba(255, 255, 255, 0.75)',
    wishCount: '#efc598',  // 소원 개수 강조 색상 (따뜻한 오렌지)
  },
  size: {
    titleFontSize: '2.8vw',
    subtitleFontSize: '1.4vw',
    dateFontSize: '1.1vw',
    endedTitleFontSize: '2.8vw',
    endedCountFontSize: '1.3vw',
    endedCountNumberFontSize: '1.6vw',
    mapWidth: '40%',
  },
  spacing: {
    titleLetterSpacing: '0.4vw',
    subtitleLineHeight: 1,
    timerGap: '0.67vw',
    endedTitleLetterSpacing: '0.3vw',
    /** 카운트다운 화면 — 타이틀 위치 */
    titleTop: '25%',
    /** 카운트다운 화면 — 서브타이틀 위치 */
    subtitleTop: '35%',
    /** 카운트다운 화면 — 날짜 위치 */
    dateTop: '48%',
    /** 카운트다운 화면 — 타이머 위치 */
    timerTop: '55%',
    /** 종료 화면 — 요소 간 세로 간격 */
    endedGap: '1vw',
    /** 종료 화면 — "총 소원 XXX 개" 단어 간 가로 간격 */
    endedCountGap: '0.8vw',
    /** 종료 화면 — 타이틀 위치 */
    endedTitleTop: '15%',
    /** 종료 화면 — 소원 개수 위치 */
    endedCountTop: '23%',
    /** 종료 화면 — 지도 위치 */
    mapTop: '30%',
  },
  typo: {
    titleWeight: 400,
    boldWeight: 700,
  },
} as const;

// ============================================
// 정적 스타일
// ============================================

const styles = {
  // ----- 카운트다운 화면 -----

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

  // TimeBox 4개를 가로로 배치하는 컨테이너
  timerRow: {
    position: 'absolute',
    top: TOKENS.spacing.timerTop,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: TOKENS.spacing.timerGap,
    alignItems: 'flex-start',
  } satisfies CSSProperties,

  // ----- 종료 화면 -----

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

  // 소원 개수 숫자 강조
  endedCountNumber: {
    fontSize: TOKENS.size.endedCountNumberFontSize,
    fontWeight: TOKENS.typo.boldWeight,
    color: TOKENS.color.wishCount,
  } satisfies CSSProperties,

  // 세계 지도 감싸는 컨테이너 (absolute 위치 지정)
  mapWrapper: {
    position: 'absolute',
    top: TOKENS.spacing.mapTop,
    left: '50%',
    transform: 'translateX(-50%)',
    width: TOKENS.size.mapWidth,
  } satisfies CSSProperties,
} as const;

// ============================================
// EarthHourPage
// ============================================

export default function EarthHourPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  const [debugEnded, setDebugEnded] = useState(false);

  // 1초마다 남은 시간 갱신
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 카운트다운이 모두 0이면 종료 상태 (디버그 토글로 강제 전환 가능)
  const isEnded =
    debugEnded ||
    (timeLeft.days === 0 &&
      timeLeft.hours === 0 &&
      timeLeft.minutes === 0 &&
      timeLeft.seconds === 0);

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {isEnded ? (
        // ===== 종료 화면 =====
        <>
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center" style={{ gap: TOKENS.spacing.endedGap }}>
            {/* 종료 타이틀 */}
            <h1 style={styles.endedTitle}>전 세계가 함께한 한 시간·</h1>

            {/* 총 소원 개수 */}
            <p style={styles.endedCount}>
              총 소원
              <span style={styles.endedCountNumber}>
                {TOTAL_WISH_COUNT.toLocaleString()}
              </span>
              개
            </p>

            {/* 점으로 이루어진 세계 지도 */}
            <div style={styles.mapWrapper}>
              <DotWorldMap />
            </div>
          </div>

          {/* 코알라 — 좌하단 고정 */}
          <KoalaBuilding text="우리가... 해냈어...!" isBubbleVisible />

          {/* [DEV] 카운트다운 화면으로 복귀 */}
          <button
            onClick={() => setDebugEnded(false)}
            style={{
              position: 'fixed',
              bottom: '1.5vw',
              right: '1.5vw',
              zIndex: 10,
              padding: '0.4vw 0.9vw',
              fontSize: '0.8vw',
              background: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.5)',
              border: '0.05vw solid rgba(255,255,255,0.2)',
              borderRadius: '0.3vw',
              cursor: 'pointer',
            }}
          >
            [DEV] 카운트다운 화면 보기
          </button>
        </>
      ) : (
        // ===== 카운트다운 화면 =====
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
          {/* 메인 타이틀 */}
          <h1 style={styles.title}>지구를 위한 한 시간</h1>

          {/* 서브타이틀 */}
          <p style={styles.subtitle}>
            전등을 끄고
            <br />
            별에게 소원을 빌어오
          </p>

          {/* 목표 날짜 */}
          <p style={styles.date}>3월 28일 (토) 오후 8:30 까지</p>

          {/* 카운트다운 타이머 */}
          <div style={styles.timerRow}>
            <TimeBox value={timeLeft.days}    label="day"     />
            <TimeBox value={timeLeft.hours}   label="hours"   />
            <TimeBox value={timeLeft.minutes} label="minutes" />
            <TimeBox value={timeLeft.seconds} label="seconds" />
          </div>

          {/* [DEV] 종료 화면 미리보기 토글 */}
          <button
            onClick={() => setDebugEnded(true)}
            style={{
              position: 'fixed',
              bottom: '1.5vw',
              right: '1.5vw',
              padding: '0.4vw 0.9vw',
              fontSize: '0.8vw',
              background: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.5)',
              border: '0.05vw solid rgba(255,255,255,0.2)',
              borderRadius: '0.3vw',
              cursor: 'pointer',
            }}
          >
            [DEV] 종료 화면 보기
          </button>
        </div>
      )}
    </CityBackground>
  );
}
