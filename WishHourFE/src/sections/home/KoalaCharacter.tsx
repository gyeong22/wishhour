// ============================================
// 색상 상수 정의
// ============================================
/** 건물 벽체 색상 */
const COLOR_WALL = '#312c42';

/** 난간 기둥/바 색상 */
const COLOR_RAILING = '#4a4460';

/** 코알라 몸통/귀 색상 */
const COLOR_KOALA_BODY = '#8e8b96';

/** 코알라 귀 안쪽 / 배 색상 */
const COLOR_KOALA_LIGHT = '#c0b8c8';

/** 코알라 코 색상 */
const COLOR_KOALA_NOSE = '#3d3448';

/**
 * 코알라 캐릭터
 * 외부 크기: vw 기반 / 내부 요소: 부모 기준 %
 */
function Koala() {
  return (
    // 코알라 전체 컨테이너 - 원본 비율 120:100 유지
    <div style={{ position: 'relative', width: '8vw', height: '6.7vw' }}>

      {/* 왼쪽 귀 바깥 - 32% × 38% */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '32%', height: '38%',
        borderRadius: '50%',
        background: COLOR_KOALA_BODY,
      }} />
      {/* 왼쪽 귀 안쪽 */}
      <div style={{
        position: 'absolute', top: '7%', left: '6%',
        width: '18%', height: '22%',
        borderRadius: '50%',
        background: COLOR_KOALA_LIGHT,
      }} />

      {/* 오른쪽 귀 바깥 */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '32%', height: '38%',
        borderRadius: '50%',
        background: COLOR_KOALA_BODY,
      }} />
      {/* 오른쪽 귀 안쪽 */}
      <div style={{
        position: 'absolute', top: '7%', right: '6%',
        width: '18%', height: '22%',
        borderRadius: '50%',
        background: COLOR_KOALA_LIGHT,
      }} />

      {/* 머리/몸통 - 75% × 80% */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%',
        transform: 'translateX(-50%)',
        width: '75%', height: '80%',
        borderRadius: '46% 46% 42% 42%',
        background: COLOR_KOALA_BODY,
      }}>
        {/* 배 */}
        <div style={{
          position: 'absolute', bottom: '12%', left: '50%',
          transform: 'translateX(-50%)',
          width: '53%', height: '43%',
          borderRadius: '50%',
          background: COLOR_KOALA_LIGHT,
        }} />

        {/* 왼쪽 눈 */}
        <div style={{
          position: 'absolute', top: '22%', left: '20%',
          width: '11%', height: '13%',
          borderRadius: '50%', background: '#1e1a28',
        }} />
        {/* 왼쪽 눈 하이라이트 */}
        <div style={{
          position: 'absolute', top: '24%', left: '27%',
          width: '3%', height: '4%',
          borderRadius: '50%', background: 'rgba(255,255,255,0.8)',
        }} />

        {/* 오른쪽 눈 */}
        <div style={{
          position: 'absolute', top: '22%', right: '20%',
          width: '11%', height: '13%',
          borderRadius: '50%', background: '#1e1a28',
        }} />
        {/* 오른쪽 눈 하이라이트 */}
        <div style={{
          position: 'absolute', top: '24%', right: '23%',
          width: '3%', height: '4%',
          borderRadius: '50%', background: 'rgba(255,255,255,0.8)',
        }} />

        {/* 코 */}
        <div style={{
          position: 'absolute', top: '40%', left: '50%',
          transform: 'translateX(-50%)',
          width: '20%', height: '15%',
          borderRadius: '50%', background: COLOR_KOALA_NOSE,
        }} />
      </div>
    </div>
  );
}

/**
 * 난간 컴포넌트
 * 부모 너비 기준 100% / 기둥 위치는 % 균등 분배
 */
function Railing() {
  const barWidth = 85;            // 가로 바 길이 (%, 0~100)
  const postCount = 30;           // 기둥 개수 (많을수록 촘촘)
  const postWidthRatio = 0.45;    // 기둥 너비 비율 (0~1, 클수록 기둥이 두꺼워지고 간격이 좁아짐)
  const lastPostWidthRatio = 1;   // 마지막 기둥 너비 비율 (일반 기둥보다 굵게)
  const thickLineSize = 10;        // 가로 바 & 마지막 기둥의 굵기 (px)

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '7vh',       // 난간 높이
    }}>
      {/* 상단 가로 바 */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: `${barWidth}%`, height: `${thickLineSize}px`,
        background: COLOR_RAILING,
      }} />

      {/* 세로 기둥들 - 가로 바(85%) 범위 안에 균등 분배 */}
      {Array.from({ length: postCount }).map((_, i) => {
        const isLast = i === postCount - 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            top: 0,
            left: `${(i / postCount) * barWidth + (barWidth / postCount) * postWidthRatio}%`,
            width: isLast ? `${thickLineSize}px` : `${barWidth / postCount * postWidthRatio}%`,
            height: '100%',
            background: COLOR_RAILING,
          }} />
        );
      })}


    </div>
  );
}

/**
 * 코알라 건물 컴포넌트
 *
 * 구조 (위에서 아래로):
 * 1. 코알라 + 말풍선
 * 2. 난간 (세로 기둥 + 가로 바)
 * 3. 건물 벽체 (단색 박스)
 */
export default function KoalaBuilding() {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '0%',
      zIndex: 2,
      width: '30vw',           // 건물 전체 너비 기준
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    }}>

      {/* 코알라 + 말풍선 */}
      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        paddingLeft: '6%',
      }}>
        {/* 말풍선 */}
        <div style={{
          position: 'absolute',
          bottom: '105%',
          left: '65%',
          whiteSpace: 'nowrap',
        }}>
          {/* 자글자글한 배경 레이어 (filter는 여기에만 적용) */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'white',
            borderRadius: '0.5vw',
            boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
            filter: 'url(#rough-border)',
          }} />
          {/* 텍스트 레이어 (filter 없음) */}
          <div style={{
            position: 'relative',
            color: '#2a2535',
            fontSize: '0.8vw',
            fontWeight: 600,
            padding: '0.4vw 0.7vw',
            lineHeight: 1.4,
          }}>
            실시간 소원이 궁금해...?
          </div>
          {/* 말풍선 꼬리 */}
          <div style={{
            position: 'absolute',
            bottom: '-0.4vw', left: '1vw',
            width: 0, height: 0,
            borderLeft: '0.4vw solid transparent',
            borderRight: '0.4vw solid transparent',
            borderTop: '0.4vw solid white',
          }} />
        </div>

        <Koala />
      </div>

      {/* 난간 - 세로 기둥 + 가로 바 */}
      <Railing />

      {/* 건물 벽체 - 단색 박스 */}
      <div style={{
        width: '100%',
        height: '14vh',
        background: COLOR_WALL,
      }} />

    </div>
  );
}
