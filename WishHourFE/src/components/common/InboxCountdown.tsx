import { useCallback, useEffect, useRef, useState } from 'react';

// ============================================
// 받은 소원 공개 목표 시간
// ============================================
const TARGET_DATE = new Date('2026-03-28T21:30:00+09:00');

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 텍스트 — 카운트다운 날짜 (36px 기준) */
const TEXT_DATE = 'text-[7.95vw] md:text-[4.76vw] lg:text-[2.81vw]';
/** 텍스트 — 카운트다운 타이틀 (32px 기준) */
const TEXT_TITLE_CD = 'text-[7.1vw] md:text-[4.25vw] lg:text-[2.5vw]';
/** 텍스트 — 카운트다운 숫자 (40px 기준) */
const TEXT_COUNTDOWN = 'text-[8.875vw] md:text-[5.3vw] lg:text-[3.125vw]';
/** 텍스트 — 카운트다운 라벨 (16px 기준) */
const TEXT_BASE = 'text-[3.55vw] md:text-[2.13vw] lg:text-[1.25vw]';

/** 카운트다운 패널 */
const COUNTDOWN_PANEL =
  'flex flex-col items-center justify-center text-center ' +
  'gap-[2.22vw] min-h-[110vw] md:gap-[1.3vw] md:min-h-[65vw] lg:gap-[0.78vw] lg:min-h-[39vw]';

/** 카운트다운 4열 그리드 */
const COUNTDOWN_GRID =
  'grid grid-cols-4 w-full max-w-[65.8vw] mt-[4.88vw] gap-[2.67vw] ' +
  'md:max-w-[39.6vw] md:mt-[2.92vw] md:gap-[1.6vw] ' +
  'lg:max-w-[23.1vw] lg:mt-[1.72vw] lg:gap-[0.94vw]';

/** 카운트다운 숫자 박스 */
const COUNTDOWN_BOX =
  'flex items-center justify-center rounded-[2.22vw] bg-[rgba(255,255,255,0.92)] ' +
  'min-w-[14.86vw] min-h-[21.3vw] px-[2.22vw] ' +
  'md:min-w-[8.9vw] md:min-h-[12.75vw] md:px-[1.3vw] md:rounded-[1.3vw] ' +
  'lg:min-w-[5.23vw] lg:min-h-[7.5vw] lg:px-[0.625vw] lg:rounded-[0.625vw]';

// ============================================

type CountdownState = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

const TIME_UNITS = [
  { key: 'days', label: 'day' },
  { key: 'hours', label: 'hours' },
  { key: 'minutes', label: 'minutes' },
  { key: 'seconds', label: 'seconds' },
] as const;

function getTimeLeft(): CountdownState {
  const diff = TARGET_DATE.getTime() - Date.now();

  if (diff <= 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    totalMs: diff,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

// ============================================

type InboxCountdownProps = {
  onOpen?: () => void;
};

export default function InboxCountdown({ onOpen }: InboxCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<CountdownState>(getTimeLeft);
  const onOpenRef = useRef(onOpen);

  useEffect(() => {
    onOpenRef.current = onOpen;
  });

  const handleTick = useCallback(() => {
    const next = getTimeLeft();
    setTimeLeft(next);
    if (next.totalMs <= 0) {
      onOpenRef.current?.();
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(handleTick, 1000);
    return () => window.clearInterval(timer);
  }, [handleTick]);

  return (
    <div className={COUNTDOWN_PANEL} aria-live="polite">
      <p className={`m-0 text-text-main ${TEXT_DATE}`}>3월 28일</p>
      <p className={`m-0 text-text-main ${TEXT_TITLE_CD}`}>오후 9시 반 공개</p>
      <div className={COUNTDOWN_GRID}>
        {TIME_UNITS.map(({ key, label }) => (
          <div key={key} className="flex flex-col items-center gap-[2.22vw] md:gap-[1.3vw] lg:gap-[0.78vw]">
            <div className={COUNTDOWN_BOX}>
              <span className={`text-text-main leading-none ${TEXT_COUNTDOWN}`}>
                {pad(timeLeft[key])}
              </span>
            </div>
            <span className={`text-text-main opacity-80 leading-none ${TEXT_BASE}`}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}