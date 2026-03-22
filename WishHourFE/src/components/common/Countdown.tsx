import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import billboardRabbitImage from '../../assets/images/billboard_rabbit.svg';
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
// 네온 펄스 애니메이션 — keyframe에서 색상값 참조 필요
// ============================================
const COLOR_BADGE_BORDER = '#7139ff';
const COLOR_BADGE_TITLE = '#1dffed';
const COLOR_SEARCH_BORDER = '#d36fd3';

const neonBright = (color: string) => `0 0 0.8vw ${color}, 0 0 1vw ${color}, 0 0 0.1vw ${color}`;
const neonDim = (color: string) => `0 0 0.3vw ${color}, 0 0 0.5vw ${color}`;
const neonDropBright = (color: string) => `drop-shadow(0 0 0.2vw ${color}) drop-shadow(0 0 0.4vw ${color})`;
const neonDropDim = (color: string) => `drop-shadow(0 0 0.3vw ${color})`;

const NEON_PULSE_CSS = `
  @keyframes neonPulse {
    0%, 100% { box-shadow: ${neonBright(COLOR_BADGE_BORDER)}; }
    50%       { box-shadow: ${neonDim(COLOR_BADGE_BORDER)}; }
  }
  @keyframes neonTextPulse {
    0%, 100% { text-shadow: ${neonBright(COLOR_BADGE_TITLE)}; }
    50%       { text-shadow: ${neonDim(COLOR_BADGE_TITLE)}; }
  }
  @keyframes neonImagePulse {
    0%, 100% { filter: ${neonDropBright(COLOR_SEARCH_BORDER)}; }
    50%       { filter: ${neonDropDim(COLOR_SEARCH_BORDER)}; }
  }
  .countdown-search-btn {
    transition: background 0.2s ease, border-color 0.2s ease;
  }
  .countdown-search-btn:hover {
    background: ${COLOR_SEARCH_BORDER} !important;
    border-color: #e080e0 !important;
  }
  .countdown-search-btn:active {
    background: #5a1a5a !important;
    border-color: ${COLOR_SEARCH_BORDER} !important;
  }
`;

// ============================================
// TimeBox — 반응형 카운트다운 숫자 박스
// 비율 기준: 데스크톱 → 태블릿(×1.2) → 모바일(×1.5)
// ============================================
const SHORT_LABELS: Record<string, string> = {
  hours: 'hrs',
  minutes: 'min',
  seconds: 'sec',
};

export function TimeBox({ value, label }: { value: number; label: string }) {
  const shortLabel = SHORT_LABELS[label] ?? label;

  return (
    <div className="flex flex-col items-center gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]">
      <div className="flex h-[8.3vw] min-w-[6.5vw] items-center justify-center rounded-[0.6vw] border-[0.11vw] border-solid border-white/15 bg-white/90 p-[0.6vw] text-[4.5vw] font-bold text-[#3a334c] md:h-[6.6vw] md:min-w-[5.2vw] md:rounded-[0.48vw] md:border-[0.08vw] md:p-[0.48vw] md:text-[3.6vw] lg:h-[5.5vw] lg:min-w-[4.3vw] lg:rounded-[0.4vw] lg:border-[0.07vw] lg:p-[0.4vw] lg:text-[3vw]">
        {pad(value)}
      </div>
      <span className="text-[3.2vw] tracking-[0.11vw] text-white/80 md:text-[1.6vw] md:tracking-[0.08vw] lg:text-[1vw] lg:tracking-[0.07vw]">
        <span className="lg:hidden">{shortLabel}</span>
        <span className="hidden lg:inline">{label}</span>
      </span>
    </div>
  );
}

/** 오늘까지 접수된 소원 총 개수 (추후 API 연동 예정) */
const TOTAL_WISH_COUNT = 0;

// ============================================
// Countdown 메인 컴포넌트
// 비율 기준: 데스크톱 → 태블릿(×1.2) → 모바일(텍스트 ×2, 크기 ×1.5)
// ============================================
type CountdownProps = {
  mobileCarousel?: boolean;
};

export default function Countdown({ mobileCarousel = false }: CountdownProps) {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
    <style>{NEON_PULSE_CSS}</style>

    {/* 전체 컨테이너: 화면 우하단 고정 (캐러셀 모드: relative 위치) */}
    <div
      className={`fixed bottom-0 right-0 z-10 flex flex-col items-end gap-0${!mobileCarousel ? ' scale-[0.55] origin-bottom-right lg:scale-100' : ''}`}
      style={mobileCarousel ? { position: 'relative', bottom: 'auto', right: 'auto' } : {}}
    >

      {/* 오늘까지 빈 소원 수 말풍선 */}
      <div
        className="hidden pb-[3vw] pr-[7.5vw] md:pb-[2.4vw] md:pr-[6vw] lg:block lg:pb-[2vw] lg:pr-[5vw]"
        style={mobileCarousel ? { paddingBottom: '1vh', paddingRight: 0 } : {}}
      >
        <SpeechBubble
          text={
            <>
              오늘까지 빈 소원은
              <br />
              <span className="text-[3.5vw] font-bold md:text-[1.8vw] lg:text-[1.2vw]">{TOTAL_WISH_COUNT}</span> 개야 ...
            </>
          }
        />
      </div>

      {/* ========== EARTH HOUR 배지 박스 ========== */}
      <div className="flex flex-col items-center rounded-l-[0.6vw] bg-[#33303c] py-[1.2vw] pl-[1.1vw] pr-0 md:rounded-l-[0.48vw] md:py-[1vw] md:pl-[0.84vw] md:pr-0 lg:rounded-l-[0.4vw] lg:py-[0.8vw] lg:pl-[0.7vw] lg:pr-0">

        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div className="flex min-w-[21vw] flex-col items-center gap-[0.45vw] border-[0.45vw] border-r-0 border-solid border-[#7139ff] bg-[rgba(49,35,90,0.88)] px-[2.1vw] py-[2.6vw] md:min-w-[16.8vw] md:gap-[0.36vw] md:border-[0.36vw] md:border-r-0 md:px-[1.7vw] md:py-[2vw] lg:min-w-[14vw] lg:gap-[0.3vw] lg:border-[0.3vw] lg:border-r-0 lg:px-[1.4vw] lg:py-[1.7vw] [animation:neonPulse_2s_ease-in-out_infinite]">

          {/* 가로 배치: 토끼 아이콘 + 텍스트·버튼 */}
          <div className="flex items-center gap-[1.8vw] md:gap-[1.4vw] lg:gap-[1.2vw]">
            <img
              src={billboardRabbitImage}
              className="h-auto w-[5.6vw] md:w-[4.4vw] lg:w-[3.7vw] [animation:neonImagePulse_2s_ease-in-out_infinite]"
              alt="rabbit"
            />

            {/* 텍스트 + SEARCH 버튼 세로 배치 */}
            <div className="flex flex-col items-center gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]">
              <span className="text-[3.5vw] font-bold tracking-[0.15vw] text-[#1dffed] md:text-[1.8vw] md:tracking-[0.12vw] lg:text-[1.4vw] lg:tracking-[0.1vw] [animation:neonTextPulse_2s_ease-in-out_infinite]">
                더 많은 소원을 원해?
              </span>

              <button
                type="button"
                className="countdown-search-btn mt-[0.45vw] cursor-pointer rounded-[0.6vw] border-[0.26vw] border-solid border-[#d36fd3] bg-[#782478] px-[2.3vw] py-0 text-[3.2vw] font-bold tracking-[0.15vw] text-white md:mt-[0.36vw] md:rounded-[0.48vw] md:border-[0.2vw] md:px-[1.8vw] md:text-[1.6vw] md:tracking-[0.12vw] lg:mt-[0.3vw] lg:rounded-[0.4vw] lg:border-[0.17vw] lg:px-[1.5vw] lg:text-[1vw] lg:tracking-[0.1vw]"
                onClick={() => navigate('/search')}
              >
                SEARCH
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========== 기둥 (배지 ↔ 카운트다운 연결) ========== */}
      <div className="relative h-[2vw] w-full md:h-[1.6vw] lg:h-[1.3vw]">
        <div className="absolute left-[35%] h-full w-[2.3vw] bg-[#33303c] md:w-[1.8vw] lg:w-[1.5vw]" />
        <div className="absolute right-[15%] h-full w-[2.3vw] bg-[#33303c] md:w-[1.8vw] lg:w-[1.5vw]" />
      </div>

      {/* ========== 카운트다운 박스 ========== */}
      <div className="box-border flex h-[25.5vw] flex-col items-center justify-center gap-[1.2vw] rounded-t-[0.6vw] bg-[#33303c] px-[4.5vw] md:h-[20.4vw] md:gap-[1vw] md:rounded-t-[0.48vw] md:px-[3.6vw] lg:h-[17vw] lg:gap-[0.8vw] lg:rounded-t-[0.4vw] lg:px-[3vw]">
        <div className="text-[3.2vw] text-white md:text-[2.1vw] lg:text-[1.6vw]">
          3월 28일 (토) 오후 8:30 까지
        </div>

        <div className="flex gap-[1vw] md:gap-[0.8vw] lg:gap-[0.67vw]">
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