import { memo, useState } from 'react';
import SpeechBubble from '../../components/common/SpeechBubble';

/** 건물 벽체 / 난간 색상 */
const COLOR_WALL = '#33303c';

/** 동물 이미지 높이 — 높이를 고정해야 종횡비가 달라도 동물 크기가 일정함 */
const KOALA_HEIGHT = '12vw';
/** 동물이 난간 뒤로 겹치는 양 (클수록 더 많이 가려짐) */
const KOALA_BEHIND_RAILING = '4vw';
/** 말풍선 아래쪽 기준 위치 — 동물 바닥에서 얼마나 위에 띄울지 (KOALA_HEIGHT와 독립) */
const BUBBLE_BOTTOM = '14vw';
/** 동물 래퍼 고정 너비 — 동물 너비와 무관하게 말풍선 left:50% 기준점을 통일 */
const ANIMAL_SLOT_WIDTH = '14vw';

/** 난간 설정 */
const RAILING_BAR_WIDTH = 85;       // 가로 바 길이 (%, 0~100)
const RAILING_POST_COUNT = 30;      // 기둥 개수 (많을수록 촘촘)
const RAILING_POST_WIDTH_RATIO = 0.45; // 기둥 너비 비율 (0~1, 클수록 두꺼워짐)
const RAILING_THICK_LINE = '0.5vw'; // 가로 바 & 마지막 기둥 굵기 (vw 기준)

/** animals 폴더의 SVG 파일을 모두 불러옴 */
const animalModules = import.meta.glob<string>(
  '../../assets/images/animals/*.svg',
  { eager: true, import: 'default' },
);
const ANIMAL_IMAGES = Object.values(animalModules);

/**
 * 랜덤 동물 캐릭터 이미지
 */
const Koala = memo(function Koala() {
  const [src] = useState(() => ANIMAL_IMAGES[Math.floor(Math.random() * ANIMAL_IMAGES.length)]);

  return (
    <img
      src={src}
      alt="animal"
      style={{ height: KOALA_HEIGHT, width: 'auto' }}
    />
  );
});

/**
 * 난간 컴포넌트
 * 부모 너비 기준 100% / 기둥 위치는 % 균등 분배
 */
const Railing = memo(function Railing() {
  return (
    <div style={{
      position: 'relative',
      zIndex: 3,
      width: '100%',
      height: '4vw',        // 난간 높이
    }}>
      {/* 상단 가로 바 */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: `${RAILING_BAR_WIDTH}%`, height: RAILING_THICK_LINE,
        background: COLOR_WALL,
      }} />

      {/* 세로 기둥들 - 가로 바 범위 안에 균등 분배 */}
      {Array.from({ length: RAILING_POST_COUNT }).map((_, i) => {
        const isLast = i === RAILING_POST_COUNT - 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            top: 0,
            left: `${(i / RAILING_POST_COUNT) * RAILING_BAR_WIDTH + (RAILING_BAR_WIDTH / RAILING_POST_COUNT) * RAILING_POST_WIDTH_RATIO}%`,
            width: isLast ? RAILING_THICK_LINE : `${RAILING_BAR_WIDTH / RAILING_POST_COUNT * RAILING_POST_WIDTH_RATIO}%`,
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
    }}>

      {/* 동물 + 말풍선 — 고정 너비 슬롯 안에서 가운데 정렬, 말풍선 left:50% 기준 통일 */}
      <div
        onClick={onClick}
        style={{
          position: 'absolute',
          bottom: `calc(8vw + 4vw - ${KOALA_BEHIND_RAILING})`,
          left: '45%',
          width: ANIMAL_SLOT_WIDTH,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 0,
          cursor: onClick ? 'pointer' : 'default',
        }}
      >
        {text && (
          <div className="hidden lg:block" style={{
            position: 'absolute',
            bottom: BUBBLE_BOTTOM,
            left: '50%',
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
        borderRadius: '0 0.4vw 0 0',  // 우상단 모서리만 둥글기
      }} />

    </div>
  );
});

export default KoalaBuilding;
