import { useState, useEffect } from 'react';

// ============================================
// Earth Hour 목표 시간 설정
// ============================================
/** Earth Hour 이벤트 목표 시간: 2026년 3월 28일 오후 8:30 */
const TARGET_DATE = new Date('2026-03-28T20:30:00');

/**
 * 현재 시간과 목표 시간의 차이를 계산하여
 * 남은 일/시/분/초를 반환하는 함수
 */
function getTimeLeft() {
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
function pad(n: number) {
  return String(n).padStart(2, '0');
}

// ============================================
// TimeBox 컴포넌트
// ============================================
/**
 * 카운트다운 숫자 박스 하나를 렌더링하는 컴포넌트
 * @param value - 표시할 숫자 (일/시/분/초)
 * @param label - 숫자 아래에 표시할 라벨 (day, hours, minutes, seconds)
 */
function TimeBox({ value, label }: { value: number; label: string }) {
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
          background: 'rgba(255,255,255,0.9)',             // 흰 배경
          border: '1px solid rgba(255, 255, 255, 0.15)',   // 은은한 흰색 테두리
          borderRadius: '0.4vw',                            // 모서리 둥글기
          padding: '0.5vw 0.8vw',                           // 내부 여백
          minWidth: '3.9vw',                                // 최소 너비
          textAlign: 'center',                              // 텍스트 가운데 정렬
          fontSize: '3.3vw',                                // 카운트다운 폰트 크기
          fontWeight: 700,                                  // 굵은 글씨
          color: '#3a334c',                                 // 어두운 보라색 텍스트
          lineHeight: 1,                                    // 줄 높이 (숫자 밀착)
        }}
      >
        {pad(value)}
      </div>

      {/* 라벨 (day, hours, minutes, seconds) */}
      <span
        style={{
          fontSize: '0.8vw',                                // 작은 글씨
          color: 'rgba(255, 255, 255, 0.6)',               // 반투명 흰색
          letterSpacing: '0.07vw',                          // 자간
        }}
      >
        {label}
      </span>
    </div>
  );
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
export default function Countdown() {
  // 남은 시간 상태 관리
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  // 1초마다 남은 시간 갱신하는 타이머 설정
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer); // 컴포넌트 언마운트 시 타이머 정리
  }, []);

  return (
    // 전체 컨테이너: 화면 우하단 고정
    <div
      style={{
        position: 'fixed',            // 뷰포트 기준 고정
        bottom: '0px',                // 하단에 밀착
        right: '0px',                 // 우측에 밀착
        zIndex: 10,                   // 다른 요소 위에 표시
        display: 'flex',
        flexDirection: 'column',      // 세로 배치 (배지 → 카운트다운)
        alignItems: 'flex-end',       // 우측 정렬
        gap: '0px',                   // 간격 없음 (기둥으로 연결)
      }}
    >
      {/* ========== EARTH HOUR 배지 박스 ========== */}
      <div
        style={{
          background: '#3a334c',                             // 배경 박스
          padding: '1.1vw 1vw',                            // 내부 여백
        paddingRight: '0vw',
          display: 'flex',
          flexDirection: 'column',                           // 세로 배치
          alignItems: 'center',                              // 가운데 정렬
        }}
      >
        {/* EARTH HOUR 배지 (네온 테두리) */}
        <div
          style={{
            border: '2px solid #8D2DFF',                     // 보라색 네온 테두리
              borderRight: '0px',
            padding: '0.8vw 1.4vw',                           // 내부 여백
            background: 'rgba(25, 18, 45, 0.88)',            // 어두운 반투명 배경
            display: 'flex',
            flexDirection: 'column',                          // 세로 배치
            alignItems: 'center',                             // 가운데 정렬
            gap: '0.3vw',                                     // 텍스트 사이 간격
            minWidth: '14vw',                                 // 최소 너비
          }}
        >
          {/* 이벤트 타이틀 (아이콘 + 텍스트) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',                           // 수직 가운데 정렬
              gap: '0.5vw',                                   // 아이콘과 텍스트 사이 간격
            }}
          >
            {/* TODO: 왼쪽 SVG 아이콘 자리 */}
            <span
              style={{
                fontSize: '1.4vw',
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '0.3vw',                       // 넓은 자간
              }}
            >
              더 많은 소원을 원해?
            </span>
          </div>

          {/* SEARCH 버튼 */}
          <button
            type="button"
            style={{
              border: '2px solid #ff40ff',                    // 핑크/마젠타 테두리
              borderRadius: '0.3vw',                          // 모서리 둥글기
              background: 'transparent',                      // 투명 배경
              color: '#ffffff',                               // 흰색 텍스트
              fontSize: '1.1vw',
              fontWeight: 700,
              padding: '0.3vw 1.2vw',                         // 내부 여백
              letterSpacing: '0.15vw',                        // 자간
              cursor: 'pointer',                              // 마우스 커서 포인터
            }}
          >
            SEARCH
          </button>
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
            background: '#3a334c',                           // 배경색 (박스와 동일)
          }}
        />
        {/* 오른쪽 기둥 — right 값을 조절하여 좌우 위치 변경 가능 */}
        <div
          style={{
            position: 'absolute',                            // 절대 위치로 자유 배치
            right: '15%',                                    // ← 이 값을 바꾸면 좌우 이동
            width: '1.5vw',                                  // 기둥 너비
            height: '100%',                                  // 기둥 높이 (영역 전체)
            background: '#3a334c',                           // 배경색 (박스와 동일)
          }}
        />
      </div>

      {/* ========== 카운트다운 박스 ========== */}
      <div
        style={{
          background: '#3a334c',                             // 배경 박스
          padding: '1.1vw 1.4vw',                            // 내부 여백
          display: 'flex',
          flexDirection: 'column',                           // 세로 배치 (라벨 → 타이머)
          alignItems: 'center',                              // 가운데 정렬
          gap: '0.8vw',                                      // 라벨과 타이머 사이 간격
        }}
      >
        {/* 카운트다운 라벨 */}
        <div
          style={{
            fontSize: '1.1vw',
            color: '#ffffff',
          }}
        >
          3월 28일 (토) 오후 8:30 까지
        </div>

        {/* 카운트다운 타이머 (4개 박스 가로 배치) */}
        <div
          style={{
            display: 'flex',
            gap: '0.55vw',                                   // 박스 사이 간격
          }}
        >
          <TimeBox value={timeLeft.days} label="day" />
          <TimeBox value={timeLeft.hours} label="hours" />
          <TimeBox value={timeLeft.minutes} label="minutes" />
          <TimeBox value={timeLeft.seconds} label="seconds" />
        </div>
      </div>
    </div>
  );
}