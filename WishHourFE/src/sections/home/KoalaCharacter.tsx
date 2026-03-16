/** 건물 벽체 / 난간 색상 */
const COLOR_WALL = '#33303c';

// ============================================
// 말풍선 필터 설정
// ============================================
/** 노이즈 주파수 — 클수록 잔잔하고 작을수록 굵게 자글거림 */
const BUBBLE_FILTER_BASE_FREQUENCY = '0.06';
/** 노이즈 레이어 수 — 클수록 복잡한 질감 */
const BUBBLE_FILTER_OCTAVES = 2;
/** 애니메이션 seed 범위 — 이 값이 변하면서 노이즈 패턴이 바뀜 */
const BUBBLE_FILTER_SEED_VALUES = '1;20;1';
/** 한 사이클 시간 — 짧을수록 빠르게 꿈틀거림 */
const BUBBLE_FILTER_DURATION = '8s';
/** 변위 강도 — 클수록 테두리가 크게 흔들림 */
const BUBBLE_FILTER_SCALE = 6;

/** 코알라 이미지 크기 */
const KOALA_WIDTH = '12vw';
/** 코알라가 난간 뒤로 겹치는 양 (클수록 더 많이 가려짐) */
const KOALA_BEHIND_RAILING = '9.4vh';

/**
 * 코알라 캐릭터 이미지
 */
function Koala() {
  return (
    <img
      src="/src/assets/images/koala.svg"
      alt="koala"
      style={{ width: KOALA_WIDTH, height: 'auto' }}
    />
  );
}

/**
 * 난간 컴포넌트
 * 부모 너비 기준 100% / 기둥 위치는 % 균등 분배
 */
function Railing() {
  const barWidth = 85;              // 가로 바 길이 (%, 0~100)
  const postCount = 30;             // 기둥 개수 (많을수록 촘촘)
  const postWidthRatio = 0.45;      // 기둥 너비 비율 (0~1, 클수록 기둥이 두꺼워지고 간격이 좁아짐)
const thickLineSize = '0.5vw';    // 가로 바 & 마지막 기둥의 굵기 (vw 기준, 화면 크기에 비례)

  return (
    <div style={{
      position: 'relative',
      zIndex: 1,
      width: '100%',
      height: '7vh',       // 난간 높이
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
}

/**
 * 코알라 건물 컴포넌트
 *
 * 구조 (위에서 아래로):
 * 1. 코알라 + 말풍선
 * 2. 난간 (세로 기둥 + 가로 바)
 * 3. 건물 벽체 (단색 박스)
 */
export default function KoalaBuilding({ text }: { text?: string }) {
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

      {/* 말풍선 자글자글 애니메이션 필터 */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="koala-rough-border">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={BUBBLE_FILTER_BASE_FREQUENCY}  // 노이즈 주파수 — 클수록 잔잔하고 작을수록 굵게 자글거림
              numOctaves={BUBBLE_FILTER_OCTAVES}            // 노이즈 레이어 수 — 클수록 복잡한 질감
              result="noise"
            >
              <animate
                attributeName="seed"
                values={BUBBLE_FILTER_SEED_VALUES}          // 애니메이션 seed 범위 — 이 값이 변하면서 노이즈 패턴이 바뀜
                dur={BUBBLE_FILTER_DURATION}                // 한 사이클 시간 — 짧을수록 빠르게 꿈틀거림
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={BUBBLE_FILTER_SCALE}                   // 변위 강도 — 클수록 테두리가 크게 흔들림
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 코알라 + 말풍선 */}
      <div style={{
        position: 'relative',
        zIndex: 0,
        display: 'flex',
        alignItems: 'flex-end',
        paddingLeft: '45%',
        marginBottom: `-${KOALA_BEHIND_RAILING}`,
      }}>
        {/* 말풍선 */}
        <div style={{
          position: 'absolute',
          bottom: '115%',
          left: `calc(52% + ${KOALA_WIDTH} / 2)`,
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
        }}>
          {/* 자글자글한 배경 레이어 (filter는 여기에만 적용) */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'white',
            borderRadius: '2vw',
            filter: 'url(#koala-rough-border)',
          }} />
          {/* 텍스트 레이어 (filter 없음) */}
          <div style={{
            position: 'relative',
            color: '#2a2535',
            fontSize: '0.8vw',
            fontWeight: 800,
            padding: '1vw 1.3vw',
            lineHeight: 1.4,
          }}>
            {text ?? '실시간 소원이 궁금해...?'}
          </div>
          {/* 말풍선 꼬리 (SVG — filter 적용 가능) */}
          <svg style={{
            position: 'absolute',
            bottom: '-0.9vw', left: '50%', transform: 'translateX(-50%)',
            width: '1vw', height: '1.4vw',
            overflow: 'visible',
            filter: 'url(#koala-rough-border)',
          }} viewBox="0 0 10 9">
            <polygon points="0,0 10,0 5,9" fill="white" />
          </svg>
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
