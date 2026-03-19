import { memo } from 'react';
import SpeechBubble from '../../components/common/SpeechBubble';
import koalaImage from '../../assets/images/koala.svg';

/** 건물 벽체 / 난간 색상 */
const COLOR_WALL = '#33303c';

/** 코알라 이미지 크기 */
const KOALA_WIDTH = '12vw';
/** 코알라가 난간 뒤로 겹치는 양 (클수록 더 많이 가려짐) */
const KOALA_BEHIND_RAILING = '5.3vw';

/**
 * 코알라 캐릭터 이미지
 */
const Koala = memo(function Koala() {
  return (
    <img
      src={koalaImage}
      alt="koala"
      style={{ width: KOALA_WIDTH, height: 'auto' }}
    />
  );
});

/**
 * 난간 컴포넌트
 * 부모 너비 기준 100% / 기둥 위치는 % 균등 분배
 */
const Railing = memo(function Railing() {
  const barWidth = 85;              // 가로 바 길이 (%, 0~100)
  const postCount = 30;             // 기둥 개수 (많을수록 촘촘)
  const postWidthRatio = 0.45;      // 기둥 너비 비율 (0~1, 클수록 기둥이 두꺼워지고 간격이 좁아짐)
const thickLineSize = '0.5vw';    // 가로 바 & 마지막 기둥의 굵기 (vw 기준, 화면 크기에 비례)

  return (
    <div style={{
      position: 'relative',
      zIndex: 1,
      width: '100%',
      height: '4vw',        // 난간 높이
    }}>
      {/* 상단 가로 바 */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: `${barWidth}%`, height: thickLineSize,
        background: COLOR_WALL,
      }} />

      {/* 세로 기둥들 - 가로 바(85%) 범위 안에 균등 분배 */}
      {Array.from({ length: postCount }).map((_, i) => {
        const isLast = i === postCount - 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            top: 0,
            left: `${(i / postCount) * barWidth + (barWidth / postCount) * postWidthRatio}%`,
            width: isLast ? thickLineSize : `${barWidth / postCount * postWidthRatio}%`,
            height: '100%',
            background: COLOR_WALL,
          }} />
        );
      })}


    </div>
  );
});

/**
 * 코알라 건물 컴포넌트
 *
 * 구조 (위에서 아래로):
 * 1. 코알라 + 말풍선
 * 2. 난간 (세로 기둥 + 가로 바)
 * 3. 건물 벽체 (단색 박스)
 */
const KoalaBuilding = memo(function KoalaBuilding({ text, onClick, isBubbleVisible }: { text?: string; onClick?: () => void; isBubbleVisible?: boolean }) {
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

      {/* 코알라 + 말풍선 — 클릭 시 onClick 호출 */}
      <div
        onClick={onClick}
        style={{
          position: 'relative',
          zIndex: 0,
          display: 'flex',
          alignItems: 'flex-end',
          paddingLeft: '45%',
          marginBottom: `-${KOALA_BEHIND_RAILING}`,
          cursor: onClick ? 'pointer' : 'default',
        }}
      >
        {/* 말풍선 — 코알라 중심 x에 정렬 */}
        {text && (
          <div style={{
            position: 'absolute',
            bottom: '115%',
            left: `calc(52% + ${KOALA_WIDTH} / 2)`,
            transform: 'translateX(-50%)',
          }}>
            <SpeechBubble text={text} isVisible={isBubbleVisible} durationMs={300} />
          </div>
        )}

        <Koala />
      </div>

      {/* 난간 - 세로 기둥 + 가로 바 */}
      <Railing />

      {/* 건물 벽체 - 단색 박스 */}
      <div style={{
        width: '100%',
        height: '8vw',
        background: COLOR_WALL,
      }} />

    </div>
  );
});

export default KoalaBuilding;
