import { memo, useState, type CSSProperties } from 'react';
import SpeechBubble from '../../components/common/SpeechBubble';

// ============================================
// 색상
// ============================================

/** 건물 벽체 / 난간 색상 */
const COLOR_WALL = '#33303c';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// ============================================

/** 코알라 이미지 높이 — 높이 고정으로 종횡비 유지 */
const KOALA_HEIGHT = '12vw';
/** 코알라가 난간 뒤로 겹치는 양 (클수록 더 많이 가려짐) */
const KOALA_BEHIND_RAILING = '4vw';
/** 말풍선 아래쪽 기준 위치 — 코알라 바닥에서 얼마나 위에 띄울지 */
const BUBBLE_BOTTOM = '14vw';
/** 코알라 슬롯 너비 — 말풍선 left:50% 기준점을 통일하기 위한 고정 너비 */
const ANIMAL_SLOT_WIDTH = '14vw';
/** 코알라 슬롯 가로 위치 — 건물 너비 기준 left % */
const ANIMAL_SLOT_LEFT = '45%';

/** 건물 전체 너비 */
const BUILDING_WIDTH = '30vw';
/** 건물 벽체 높이 */
const BUILDING_WALL_HEIGHT = '8vw';
/** 건물 벽체 우상단 모서리 둥글기 */
const BUILDING_WALL_RADIUS = '0 0.4vw 0 0';

/** 난간 높이 */
const RAILING_HEIGHT = '4vw';
/** 난간 가로 바 길이 (%, 0~100) */
const RAILING_BAR_WIDTH = 85;
/** 난간 세로 기둥 개수 (많을수록 촘촘) */
const RAILING_POST_COUNT = 30;
/** 난간 세로 기둥 너비 비율 (0~1, 클수록 두꺼워짐) */
const RAILING_POST_WIDTH_RATIO = 0.45;
/** 난간 가로 바 & 마지막 기둥 굵기 */
const RAILING_THICK_LINE = '0.5vw';

// ============================================
// 동물 이미지 목록
// ============================================

/** animals 폴더의 SVG 파일을 모두 불러옴 */
const animalModules = import.meta.glob<string>(
  '../../assets/images/animals/*.svg',
  { eager: true, import: 'default' },
);
const ANIMAL_IMAGES = Object.values(animalModules);

// ============================================
// Koala — 랜덤 동물 이미지
// ============================================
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

// ============================================
// Railing — 난간 (세로 기둥 + 가로 바)
// ============================================
const Railing = memo(function Railing() {
  return (
    <div style={{
      position: 'relative',
      zIndex: 3,
      width: '100%',
      height: RAILING_HEIGHT,
    }}>
      {/* 상단 가로 바 */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: `${RAILING_BAR_WIDTH}%`,
        height: RAILING_THICK_LINE,
        background: COLOR_WALL,
      }} />

      {/* 세로 기둥들 — 가로 바 범위 안에 균등 분배 */}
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

// ============================================
// KoalaBuilding — 코알라 건물 전체
// 구조 (위 → 아래): 코알라+말풍선 / 난간 / 건물 벽체
// ============================================
const KoalaBuilding = memo(function KoalaBuilding({ text, onClick, isBubbleVisible, showBubbleOnMobile = false, bubbleScale = 1 }: { text?: string; onClick?: () => void; isBubbleVisible?: boolean; showBubbleOnMobile?: boolean; bubbleScale?: number }) {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '0%',
      zIndex: 10,
      width: BUILDING_WIDTH,
    }}>

      {/* 코알라 + 말풍선 슬롯 */}
      <div
        onClick={onClick}
        style={{
          position: 'absolute',
          bottom: `calc(${BUILDING_WALL_HEIGHT} + ${RAILING_HEIGHT} - ${KOALA_BEHIND_RAILING})`,
          left: ANIMAL_SLOT_LEFT,
          width: ANIMAL_SLOT_WIDTH,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 2,   // 난간(3)보다 낮아야 하반신이 난간 뒤로 가려짐
          cursor: onClick ? 'pointer' : 'default',
        }}
      >
        {text && (
          <div className={`${showBubbleOnMobile ? '' : 'hidden'} md:block`} style={{
            position: 'absolute',
            bottom: BUBBLE_BOTTOM,
            left: '50%',
            transform: `translateX(-50%) scale(${bubbleScale})`,
            '--h': '1',
          } as CSSProperties}>
            <SpeechBubble text={text} isVisible={isBubbleVisible} durationMs={300} />
          </div>
        )}
        <Koala />
      </div>

      {/* 난간 */}
      <Railing />

      {/* 건물 벽체 */}
      <div style={{
        width: '100%',
        height: BUILDING_WALL_HEIGHT,
        background: COLOR_WALL,
        borderRadius: BUILDING_WALL_RADIUS,
      }} />

    </div>
  );
});

export default KoalaBuilding;
