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
// 색상 — 네온 keyframe에서 참조
// ============================================
const COLOR_BADGE_BORDER = '#7139ff';
const COLOR_BADGE_TITLE = '#1dffed';
const COLOR_SEARCH_BORDER = '#d36fd3';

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
const BADGE_PADDING = 'px-[2.1vw] py-[2.6vw] md:px-[1.7vw] md:py-[2vw] lg:px-[1.4vw] lg:py-[1.7vw]';
/** 배지 내부 테두리 두께 (네온 보더) */
const BADGE_BORDER = 'border-[0.45vw] md:border-[0.36vw] lg:border-[0.3vw]';
/** 배지 내부 아이템 간격 */
const BADGE_INNER_GAP = 'gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]';

/** 토끼 이미지 너비 */
const RABBIT_WIDTH = 'w-[5.6vw] md:w-[4.4vw] lg:w-[3.7vw]';
/** 토끼 ↔ 텍스트 사이 간격 */
const RABBIT_TEXT_GAP = 'gap-[1.8vw] md:gap-[1.4vw] lg:gap-[1.2vw]';

/** 배지 문구 텍스트 크기 ("더 많은 소원을 원해?") */
const BADGE_TEXT = 'text-[3.5vw] tracking-[0.15vw] md:text-[1.8vw] md:tracking-[0.12vw] lg:text-[1.4vw] lg:tracking-[0.1vw]';
/** SEARCH 버튼 크기/패딩/라운드 */
const SEARCH_BTN = 'mt-[0.45vw] rounded-[0.6vw] border-[0.26vw] px-[2.3vw] text-[3.2vw] tracking-[0.15vw] md:mt-[0.36vw] md:rounded-[0.48vw] md:border-[0.2vw] md:px-[1.8vw] md:text-[1.6vw] md:tracking-[0.12vw] lg:mt-[0.3vw] lg:rounded-[0.4vw] lg:border-[0.17vw] lg:px-[1.5vw] lg:text-[1vw] lg:tracking-[0.1vw]';

/** 기둥 높이 — 배지와 카운트다운 박스를 잇는 기둥 */
const PILLAR_HEIGHT = 'h-[2vw] md:h-[1.6vw] lg:h-[1.3vw]';
/** 기둥 너비 */
const PILLAR_WIDTH = 'w-[2.3vw] md:w-[1.8vw] lg:w-[1.5vw]';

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
const TOTAL_WISH_COUNT = 0;

// ============================================
// Countdown 메인 컴포넌트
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
              <span className={`font-bold ${BUBBLE_COUNT_TEXT}`}>{TOTAL_WISH_COUNT}</span> 개야 ...
            </>
          }
        />
      </div>

      {/* ========== EARTH HOUR 배지 박스 ========== */}
      <div className={`flex flex-col items-center bg-[#33303c] pr-0 ${BADGE_OUTER}`}>

        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div className={`flex flex-col items-center border-r-0 border-solid border-[#7139ff] bg-[rgba(49,35,90,0.88)] [animation:neonPulse_2s_ease-in-out_infinite] ${BADGE_MIN_WIDTH} ${BADGE_PADDING} ${BADGE_BORDER} ${BADGE_INNER_GAP}`}>

          {/* 가로 배치: 토끼 아이콘 + 텍스트·버튼 */}
          <div className={`flex items-center ${RABBIT_TEXT_GAP}`}>
            <img
              src={billboardRabbitImage}
              className={`h-auto [animation:neonImagePulse_2s_ease-in-out_infinite] ${RABBIT_WIDTH}`}
              alt="rabbit"
            />

            {/* 텍스트 + SEARCH 버튼 세로 배치 */}
            <div className={`flex flex-col items-center ${BADGE_INNER_GAP}`}>
              <span className={`font-bold text-[#1dffed] [animation:neonTextPulse_2s_ease-in-out_infinite] ${BADGE_TEXT}`}>
                더 많은 소원을 원해?
              </span>

              <button
                type="button"
                className={`countdown-search-btn cursor-pointer border-solid border-[#d36fd3] bg-[#782478] py-0 font-bold text-white ${SEARCH_BTN}`}
                onClick={() => navigate('/search')}
              >
                SEARCH
              </button>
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
