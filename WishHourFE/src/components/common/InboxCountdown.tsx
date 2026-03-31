import { Fragment, useCallback, useEffect, useRef, useState } from 'react';

const TARGET_DATE = new Date('2027-03-27T21:30:00+09:00');

const TEXT_DATE = 'text-[7.2vw] md:text-[4.3vw] lg:text-[2.45vw]';
const TEXT_TITLE_CD = 'text-[6.4vw] md:text-[3.85vw] lg:text-[2.2vw]';
const TEXT_COUNTDOWN = 'text-[7.95vw] md:text-[4.76vw] lg:text-[2.8vw]';
const TEXT_BASE = 'text-[3.1vw] md:text-[1.86vw] lg:text-[1.05vw]';

const COUNTDOWN_PANEL =
  'flex h-full w-full flex-col items-center justify-center text-center ' +
  'gap-[1.8vw] md:gap-[1.05vw] lg:gap-[0.62vw]';

const COUNTDOWN_ROW =
  'flex items-start justify-center w-full max-w-[60vw] mt-[3.9vw] gap-[2vw] ' +
  'md:max-w-[36vw] md:mt-[2.3vw] md:gap-[1.2vw] ' +
  'lg:max-w-[21vw] lg:mt-[1.3vw] lg:gap-[0.7vw]';

const SEPARATOR_WRAP =
  'flex min-h-[18vw] items-center ' +
  'md:min-h-[10.8vw] ' +
  'lg:min-h-[6.5vw]';

const SEPARATOR =
  '-mx-[0.66vw] text-[3.1vw] font-bold leading-none text-text-main ' +
  'md:-mx-[0.46vw] md:text-[2.2vw] ' +
  'lg:-mx-[0.32vw] lg:text-[1.6vw]';

const COUNTDOWN_BOX =
  'flex items-center justify-center rounded-[2.22vw] bg-[rgba(255,255,255,0.92)] ' +
  'min-w-[13vw] min-h-[18vw] px-[1.8vw] ' +
  'md:min-w-[7.8vw] md:min-h-[10.8vw] md:px-[1.05vw] md:rounded-[1.1vw] ' +
  'lg:min-w-[4.7vw] lg:min-h-[6.5vw] lg:px-[0.52vw] lg:rounded-[0.52vw]';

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
      <p className={`m-0 mt-[6vw] md:mt-[4vw] lg:mt-[3vw] text-text-main ${TEXT_DATE}`}>
        3월 27일
      </p>
      <p className={`m-0 text-text-main ${TEXT_TITLE_CD}`}>오후 9시 30분 오픈</p>
      <div className={COUNTDOWN_ROW}>
        {TIME_UNITS.map(({ key, label }, index) => (
          <Fragment key={key}>
            {index > 0 && (
              <div className={SEPARATOR_WRAP}>
                <span className={SEPARATOR} aria-hidden="true">:</span>
              </div>
            )}
            <div className="flex flex-col items-center gap-[1.8vw] md:gap-[1.05vw] lg:gap-[0.62vw]">
              <div className={COUNTDOWN_BOX}>
                <span className={`text-text-main leading-none ${TEXT_COUNTDOWN}`}>
                  {pad(timeLeft[key])}
                </span>
              </div>
              <span className={`text-text-main leading-none opacity-80 ${TEXT_BASE}`}>{label}</span>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
