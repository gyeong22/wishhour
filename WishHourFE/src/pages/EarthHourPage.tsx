import { useEffect, useState, type CSSProperties } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import { TimeBox, getTimeLeft } from '../components/common/Countdown';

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
  },
  size: {
    titleFontSize: '2.8vw',
    subtitleFontSize: '1.4vw',
    dateFontSize: '1.1vw',
  },
  spacing: {
    titleLetterSpacing: '0.4vw',
    subtitleLineHeight: 1.8,
    timerGap: '0.67vw',
  },
  typo: {
    titleWeight: 400,
  },
} as const;

// ============================================
// 정적 스타일
// ============================================

const styles = {
  title: {
    fontSize: TOKENS.size.titleFontSize,
    fontWeight: TOKENS.typo.titleWeight,
    color: TOKENS.color.title,
    letterSpacing: TOKENS.spacing.titleLetterSpacing,
    margin: 0,
  } satisfies CSSProperties,

  subtitle: {
    fontSize: TOKENS.size.subtitleFontSize,
    color: TOKENS.color.subtitle,
    lineHeight: TOKENS.spacing.subtitleLineHeight,
    margin: 0,
  } satisfies CSSProperties,

  date: {
    fontSize: TOKENS.size.dateFontSize,
    color: TOKENS.color.date,
    margin: 0,
  } satisfies CSSProperties,

  // TimeBox 4개를 가로로 배치하는 컨테이너
  timerRow: {
    display: 'flex',
    gap: TOKENS.spacing.timerGap,
    alignItems: 'flex-start',
  } satisfies CSSProperties,
} as const;

// ============================================
// EarthHourPage
// ============================================

export default function EarthHourPage() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);

  // 1초마다 남은 시간 갱신
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {/* 페이지 중앙 콘텐츠 영역 */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-[2.5vw] text-center">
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
      </div>
    </CityBackground>
  );
}
