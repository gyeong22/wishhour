import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import billboardRabbitImage from '../../assets/images/billboard_rabbit.svg';
import { fetchEventMeta, fetchStatsOverview } from '../../features/stats/api';
import type { EventMeta } from '../../features/stats/types';
import SpeechBubble from './SpeechBubble';

// ============================================
// Earth Hour 목표 시간 설정
// ============================================
/** Earth Hour 이벤트 목표 시간: 2026년 3월 28일 오후 8:30 */
const TARGET_DATE = new Date('2026-03-28T20:30:00');

/**
 * 현재 시간과 목표 시간의 차이를 계산하여
 * 남은 일/시/분/초를 반환하는 함수
 */
export function getTimeLeft() {
  const now = new Date();
  const diff = TARGET_DATE.getTime() - now.getTime(); // 밀리초 단위 차이

  // 목표 시간이 지났으면 모두 0 반환
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),       // 남은 일수
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),    // 남은 시간 (24시간 기준)
    minutes: Math.floor((diff / (1000 * 60)) % 60),        // 남은 분 (60분 기준)
    seconds: Math.floor((diff / 1000) % 60),               // 남은 초 (60초 기준)
  };
}

/**
 * 숫자를 2자리 문자열로 변환 (ex: 2 → "02")
 */
export function pad(n: number) {
  return String(n).padStart(2, '0');
}

// ============================================
// 색상 정의
// ============================================
/** 배경 박스 / 기둥 색상 */
const COLOR_BG = '#33303c';
/** 숫자 박스 배경 */
const COLOR_TIMEBOX_BG = 'rgba(255,255,255,0.9)';
/** 숫자 박스 테두리 */
const COLOR_TIMEBOX_BORDER = 'rgba(255, 255, 255, 0.15)';
/** 숫자 텍스트 색상 */
const COLOR_TIMEBOX_TEXT = '#3a334c';
/** 라벨 텍스트 색상 */
const COLOR_LABEL = 'rgba(255, 255, 255, 0.8)';
/** 일반 흰색 텍스트 */
const COLOR_WHITE = '#ffffff';
/** 배지 타이틀 텍스트 색상 */
const COLOR_BADGE_TITLE = '#1dffed';
/** 배지 내부 배경 */
const COLOR_BADGE_BG = 'rgba(49,35,90,0.88)';
/** 배지 네온 테두리 색상 */
const COLOR_BADGE_BORDER = '#7139ff';
/** SEARCH 버튼 테두리 색상 */
const COLOR_SEARCH_BORDER = '#d36fd3';
/** SEARCH 버튼 텍스트 색상 */
const COLOR_SEARCH_TEXT = '#ffffff';
/** SEARCH 버튼 배경색 */
const COLOR_SEARCH_BG = '#782478';

// ============================================
// 네온 펄스 애니메이션 설정
// ============================================
/** 애니메이션 한 사이클 시간 — 짧을수록 빠르게 깜빡임 */
const NEON_DURATION = '2s';
/** 네온 빛 — 밝은 상태 (box-shadow / text-shadow용) */
const neonBright = (color: string) => `0 0 0.8vw ${color}, 0 0 1vw ${color}, 0 0 0.1vw ${color}`;
/** 네온 빛 — 어두운 상태 (box-shadow / text-shadow용) */
const neonDim = (color: string) => `0 0 0.3vw ${color}, 0 0 0.5vw ${color}`;
/** 네온 빛 — 밝은 상태 (filter: drop-shadow용 — 이미지 윤곽선에 번짐 적용) */
const neonDropBright = (color: string) => `drop-shadow(0 0 0.2vw ${color}) drop-shadow(0 0 0.4vw ${color})`;
/** 네온 빛 — 어두운 상태 (filter: drop-shadow용) */
const neonDropDim = (color: string) => `drop-shadow(0 0 0.3vw ${color})`;

// ============================================
// 바깥 카운트다운 박스 크기 설정
// ============================================
/** 카운트다운 바깥 박스 높이 (숫자 박스와 독립적으로 제어) */
const COUNTDOWN_BOX_HEIGHT = '17vw';
/** 카운트다운 박스 좌우 여백 */
const COUNTDOWN_BOX_PADDING = '0 3vw';
/** 카운트다운 박스 내부 요소 간격 (라벨 ↔ 타이머) */
const COUNTDOWN_BOX_GAP = '0.8vw';
/** 카운트다운 타이머 박스들 사이 간격 */
const COUNTDOWN_TIMER_GAP = '0.67vw';

/** 숫자 박스 최소 너비 */
const TIMEBOX_MIN_WIDTH = '4.3vw';
/** 숫자 박스 높이 */
const TIMEBOX_HEIGHT = '5.5vw';
/** 숫자 박스 좌우 여백 (상하는 TIMEBOX_HEIGHT로 제어) */
const TIMEBOX_PADDING = '0.4vw';
/** 숫자 폰트 크기 */
const TIMEBOX_FONT_SIZE = '3vw';
/** 숫자 박스 모서리 둥글기 */
const TIMEBOX_BORDER_RADIUS = '0.4vw';

// ============================================
// 네온 펄스 CSS — 렌더마다 재생성되지 않도록 모듈 레벨 상수로 선언
// ============================================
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
`;

// ============================================
// TimeBox 컴포넌트
// ============================================
/**
 * 카운트다운 숫자 박스 하나를 렌더링하는 컴포넌트
 * @param value - 표시할 숫자 (일/시/분/초)
 * @param label - 숫자 아래에 표시할 라벨 (day, hours, minutes, seconds)
 */
export function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div
      style={{
        display: 'flex',              // 세로 정렬 (숫자 + 라벨)
        flexDirection: 'column',
        alignItems: 'center',         // 가운데 정렬
        gap: '0.3vw',                 // 숫자와 라벨 사이 간격
      }}
    >
      {/* 숫자 박스 */}
      <div
        style={{
          background: COLOR_TIMEBOX_BG,                    // 흰 배경
          border: `0.07vw solid ${COLOR_TIMEBOX_BORDER}`,  // 은은한 흰색 테두리
          borderRadius: TIMEBOX_BORDER_RADIUS,              // 모서리 둥글기
          padding: TIMEBOX_PADDING,                         // 좌우 여백 (상하는 height로 제어)
          height: TIMEBOX_HEIGHT,                           // 박스 높이 (독립 제어)
          minWidth: TIMEBOX_MIN_WIDTH,                      // 최소 너비
          display: 'flex',                                  // flex로 수직 중앙 정렬
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: TIMEBOX_FONT_SIZE,                      // 카운트다운 폰트 크기
          fontWeight: 700,                                  // 굵은 글씨
          color: COLOR_TIMEBOX_TEXT,                        // 어두운 보라색 텍스트
        }}
      >
        {pad(value)}
      </div>

      {/* 라벨 (day, hours, minutes, seconds) */}
      <span
        style={{
          fontSize: '1vw',                                // day, hours, minutes, seconds
          color: COLOR_LABEL,                               // 반투명 흰색
          letterSpacing: '0.07vw',                          // 자간
        }}
      >
        {label}
      </span>
    </div>
  );
}

/** 오늘까지 접수된 소원 총 개수 기본값 */
const DEFAULT_TOTAL_WISH_COUNT = 0;
/** 숫자 애니메이션 지속 시간 */
const WISH_COUNT_ANIMATION_MS = 900;
/** Earth Hour 기본 이벤트 ID. 이벤트 메타가 비어 있어도 홈 숫자를 확인할 수 있게 둔다. */
const DEFAULT_COUNTDOWN_EVENT_ID = 1;
/** 홈 Countdown은 가벼운 보조 수치이므로 짧은 polling으로 total만 갱신한다. */
const OVERVIEW_REFRESH_MS = 10000;

/**
 * Countdown이 어느 이벤트를 기준으로 총 소원 수를 읽어와야 하는지 정하는 함수.
 *
 * 우선순위:
 * 1. active=true 인 이벤트
 * 2. 아직 종료되지 않은 이벤트 중 가장 빨리 끝나는 이벤트
 * 3. 그래도 없으면 목록의 첫 번째 이벤트
 *
 * 현재 홈 화면은 Earth Hour용 카운트다운을 보여주기 때문에,
 * "지금 서비스에서 보여줘야 할 대표 이벤트"를 자동으로 고르는 쪽이
 * 별도 하드코딩보다 유지보수에 유리하다.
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
/**
 * 홈페이지 우하단에 고정되는 카운트다운 컴포넌트
 * - EARTH HOUR 배지 (이벤트 정보)
 * - 카운트다운 타이머 (day / hours / minutes / seconds)
 * - 1초마다 자동 갱신
 * - 모든 사이즈는 vw 단위로 화면 비율에 따라 반응형 조절
 */
type CountdownProps = {
  /**
   * 외부에서 총 소원 수를 이미 계산해둔 경우 직접 넘겨받는다.
   * 이 값이 있으면 Countdown 내부에서 overview API를 다시 호출하지 않는다.
   */
  totalWishCount?: number;
  /**
   * 특정 이벤트를 강제로 기준 이벤트로 쓰고 싶을 때 사용하는 옵션이다.
   * 값을 넘기지 않으면 Countdown이 이벤트 목록을 조회해서 active 이벤트를 고른다.
   */
  eventId?: number | null;
};

export default function Countdown({ totalWishCount, eventId = null }: CountdownProps) {
  const navigate = useNavigate();
  // 남은 시간 상태 관리
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  /**
   * 말풍선에 보여줄 총 소원 수 상태.
   *
   * 기본값은 0이지만,
   * - 외부 prop이 있으면 그 값을 그대로 쓰고
   * - prop이 없으면 overview API를 읽어 실제 값을 채운다.
   */
  const [resolvedWishCount, setResolvedWishCount] = useState(totalWishCount ?? DEFAULT_TOTAL_WISH_COUNT);
  /**
   * 실제 말풍선에 렌더링되는 숫자 상태.
   *
   * resolvedWishCount가 실제 서버 기준 값이고,
   * displayedWishCount는 사용자에게 부드럽게 보여주기 위한 애니메이션 값이다.
   */
  const [displayedWishCount, setDisplayedWishCount] = useState(totalWishCount ?? DEFAULT_TOTAL_WISH_COUNT);
  /** 숫자가 갱신될 때 말풍선 텍스트에 짧게 강조 효과를 준다. */
  const [isWishCountAnimating, setIsWishCountAnimating] = useState(false);
  /** 이전에 렌더된 숫자를 기억해 count-up 시작값으로 사용한다. */
  const previousWishCountRef = useRef(displayedWishCount);

  // 1초마다 남은 시간 갱신하는 타이머 설정
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer); // 컴포넌트 언마운트 시 타이머 정리
  }, []);

  useEffect(() => {
    // 부모가 숫자를 직접 넘겨준 경우에는 Countdown이 별도 API 호출을 하지 않는다.
    if (totalWishCount !== undefined) {
      setResolvedWishCount(totalWishCount);
      return;
    }

    let cancelled = false;

    async function loadOverviewTotal() {
      try {
        // eventId가 명시되면 그 값을 우선 사용하고,
        // 없으면 이벤트 목록에서 현재 대표 이벤트를 자동 선택한다.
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
        // Countdown은 홈의 보조 UI라서, 통계 요청 실패가 전체 화면 오류로 번지지 않게 한다.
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
    // 서버에서 읽어온 최종 숫자가 바뀌면, 바로 점프하지 않고 짧게 count-up 애니메이션을 준다.
    const startValue = previousWishCountRef.current;
    const endValue = resolvedWishCount;

    if (startValue === endValue) {
      previousWishCountRef.current = endValue;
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
    {/* 네온 펄스 애니메이션 — 모듈 레벨 상수 사용 (매 렌더마다 재생성 방지) */}
    <style>{NEON_PULSE_CSS}</style>
    {/* 전체 컨테이너: 화면 우하단 고정 */}
    <div
      style={{
        position: 'fixed',            // 뷰포트 기준 고정
        bottom: 0,                    // 하단에 밀착
        right: 0,                     // 우측에 밀착
        zIndex: 10,                   // 다른 요소 위에 표시
        display: 'flex',
        flexDirection: 'column',      // 세로 배치 (말풍선 → 배지 → 카운트다운)
        alignItems: 'flex-end',       // 우측 정렬
        gap: 0,                       // 간격 없음 (기둥으로 연결)
      }}
    >
      {/* 오늘까지 빈 소원 수 말풍선 */}
      <div style={{ paddingRight: '5vw', paddingBottom: '2vw' }}>
        <SpeechBubble
          text={
            <>
              오늘까지 빈 소원은
              <br />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: '1.2vw',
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
      <div
        style={{
          background: COLOR_BG,                               // 배경 박스
          padding: '0.8vw 0.7vw',                            // 내부 여백
          paddingRight: '0vw',
          display: 'flex',
          flexDirection: 'column',                           // 세로 배치
          alignItems: 'center',                              // 가운데 정렬
          borderRadius: '0.4vw 0 0 0.4vw',                   // 왼쪽 모서리만 둥글기
        }}
      >
        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div
          style={{
            border: `0.3vw solid ${COLOR_BADGE_BORDER}`,        // 보라색 네온 테두리
              borderRight: 0,
            padding: '1.7vw 1.4vw',                           // 내부 여백
            background: COLOR_BADGE_BG,                       // 어두운 반투명 배경
            display: 'flex',
            flexDirection: 'column',                          // 세로 배치
            alignItems: 'center',                             // 가운데 정렬
            gap: '0.3vw',                                     // 텍스트 사이 간격
            minWidth: '14vw',                                 // 최소 너비
            animation: `neonPulse ${NEON_DURATION} ease-in-out infinite`, // 네온 테두리 펄스
          }}
        >
          {/* 가로 배치: 토끼 아이콘(왼쪽) + 텍스트·버튼(오른쪽) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2vw' }}>
            {/* 토끼 아이콘 */}
            <img
              src={billboardRabbitImage}
              style={{ width: '3.7vw', height: 'auto', animation: `neonImagePulse ${NEON_DURATION} ease-in-out infinite` }}
              alt="rabbit"
            />

            {/* 텍스트 + SEARCH 버튼 세로 배치 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3vw' }}>
              <span
                style={{
                  fontSize: '1.4vw',
                  fontWeight: 700,
                  color: COLOR_BADGE_TITLE,
                  letterSpacing: '0.1vw',
                  animation: `neonTextPulse ${NEON_DURATION} ease-in-out infinite`,

                }}
              >
                더 많은 소원을 원해?
              </span>

              {/* SEARCH 버튼 — 클릭 시 검색 결과 페이지로 이동 */}
              <button
                type="button"
                onClick={() => navigate('/search')}
                style={{
                  border: `0.17vw solid ${COLOR_SEARCH_BORDER}`,
                  borderRadius: '0.4vw',
                  background: COLOR_SEARCH_BG,
                  color: COLOR_SEARCH_TEXT,
                  fontSize: '1vw',
                  fontWeight: 700,
                  marginTop: '0.3vw',
                  padding: '0vw 1.5vw',
                  letterSpacing: '0.1vw',
                  cursor: 'pointer',
                }}
              >
                SEARCH
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========== 기둥 (배지 박스와 카운트다운 박스를 잇는 두 개의 세로 기둥) ========== */}
      <div
        style={{
          position: 'relative',                              // 자식 기둥의 절대 위치 기준점
          width: '100%',                                     // 부모 너비 전체 사용
          height: '1.3vw',                                     // 기둥 영역 높이
        }}
      >
        {/* 왼쪽 기둥 — left 값을 조절하여 좌우 위치 변경 가능 */}
        <div
          style={{
            position: 'absolute',                            // 절대 위치로 자유 배치
            left: '35%',                                     // ← 이 값을 바꾸면 좌우 이동
            width: '1.5vw',                                  // 기둥 너비
            height: '100%',                                  // 기둥 높이 (영역 전체)
            background: COLOR_BG,                            // 배경색 (박스와 동일)
          }}
        />
        {/* 오른쪽 기둥 — right 값을 조절하여 좌우 위치 변경 가능 */}
        <div
          style={{
            position: 'absolute',                            // 절대 위치로 자유 배치
            right: '15%',                                    // ← 이 값을 바꾸면 좌우 이동
            width: '1.5vw',                                  // 기둥 너비
            height: '100%',                                  // 기둥 높이 (영역 전체)
            background: COLOR_BG,                            // 배경색 (박스와 동일)
          }}
        />
      </div>

      {/* ========== 카운트다운 박스 ========== */}
      <div
        style={{
          background: COLOR_BG,                              // 배경 박스
          height: COUNTDOWN_BOX_HEIGHT,                      // 바깥 박스 높이 (독립 제어)
          padding: COUNTDOWN_BOX_PADDING,                    // 좌우 여백
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',                           // 세로 배치 (라벨 → 타이머)
          alignItems: 'center',                              // 가운데 정렬
          justifyContent: 'center',                          // 세로 중앙 정렬
          gap: COUNTDOWN_BOX_GAP,                            // 라벨과 타이머 사이 간격
          borderRadius: '0.4vw 0.4vw 0 0',                  // 위쪽 모서리만 둥글기
        }}
      >
        {/* 카운트다운 라벨 */}
        <div
          style={{
            fontSize: '1.6vw',
            color: COLOR_WHITE,
          }}
        >
          3월 28일 (토) 오후 8:30 까지
        </div>

        {/* 카운트다운 타이머 (4개 박스 가로 배치) */}
        <div
          style={{
            display: 'flex',
            gap: COUNTDOWN_TIMER_GAP,                        // 박스 사이 간격
          }}
        >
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
