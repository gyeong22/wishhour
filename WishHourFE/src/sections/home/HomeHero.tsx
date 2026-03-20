import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import RealtimeWishes from './RealtimeWishes';
import KoalaBuilding from './KoalaCharacter';
import SpeechBubble, { SPEECH_BUBBLE_DURATION_MS } from '../../components/common/SpeechBubble';
import { useUIStore } from '../../stores/uiStore';

/** 창문 말풍선 — 퇴장 후 다음 등장까지 추가 공백 시간 (ms) */
const BUBBLE_PAUSE_MS = 1000;

/** 코알라 말풍선 — 애니메이션 duration (KoalaCharacter의 durationMs와 동일하게 유지) */
const KOALA_BUBBLE_DURATION_MS = 300;
/** 코알라 말풍선 — 퇴장 후 텍스트 교체까지 기다리는 시간 (ms) */
const KOALA_BUBBLE_TOGGLE_DELAY_MS = KOALA_BUBBLE_DURATION_MS + 50;

// ============================================
// 타입 정의
// ============================================

/** 창문 난간 패널 1개에 필요한 props */
type RailPanelProps = {
  id: string;
  railColor: string;
};

/** 창문 1칸(WindowBox)에 필요한 옵션 */
type WindowBoxProps = {
  isLit?: boolean;        // 켜진 창문 여부
  customBg?: string;      // 유리 패널 색상/그라데이션 override
  customFrame?: string;   // 창틀 색상 override
  customRail?: string;    // 난간 색상 override
};

/** 창문 그리드에 들어가는 창문 1개의 설정 정보 */
type WindowConfig = {
  id: string;
  windowBoxProps?: WindowBoxProps;
  bubble?: ReactNode;           // 창문 위 말풍선 내용
  bubbleStyle?: CSSProperties;  // 말풍선 위치 스타일
  bubbleVisible?: boolean;      // 명시적 visibility 제어 (undefined이면 기본값 사용)
};

/** WindowGrid 컴포넌트 props */
type WindowGridProps = {
  windows: WindowConfig[];
  showWishForm: boolean;
};

/** 소원 버튼 props */
type WishButtonProps = {
  onClick: () => void;
};

/** 메인 빌딩 데이터 */
type BuildingData = {
  width: string;
  height: string;
  color: string;
  topBlock?: {
    width: string;
    height: string;
    offsetX: string;
  };
};

/** Building 컴포넌트 props */
type BuildingProps = {
  data: BuildingData;
  children?: ReactNode;
};

// ============================================
// 디자인 토큰
// ============================================
// 색상, 크기, 간격, 그림자 같은 값들을 여기로 모아두면
// 나중에 UI 수정할 때 여기만 바꾸면 돼서 유지보수가 편하다.
// ============================================
const TOKENS = {
  color: {
    darkBackground: '#271b5a',   // 어두운 배경 / 기본 창틀 색상
    windowBox: '#1a1a2e',        // 꺼진 창문 유리 색상
    purpleDark: '#322057',       // 빌딩 상단 진한 보라
    purpleLight: '#504c81',      // 빌딩 하단 밝은 보라
    windowLit: '#cd9c68',        // 켜진 창틀 / 난간 색상
    windowLitPanel: '#ddbe98',   // 켜진 유리 패널 색상
    person: '#3c3843',           // 실루엣 색상

    specialWindowFrom: '#b6aea2', // 특수 창문 그라데이션 시작색
    specialWindowTo: '#545161',   // 특수 창문 그라데이션 끝색
    specialFrame: '#504436',      // 특수 창문 프레임 색상

    gradient1: '#7e68df',
    gradient2: '#b8faae',
    gradient3: '#ff7c7c',
    gradient4: '#fff2a1',

    white: '#ffffff',
    black: '#000000',

    buildingGlowInner: 'rgba(255,235,156,0.3)',   // 빌딩 뒤 glow 중심색
    buildingGlowOuter: 'rgba(255,237,212,0.2)',   // 빌딩 뒤 glow 외곽색
  },

  size: {
    spacingMedium: '0.35vw',          // 유리/난간 사이 간격
    borderRadius: '0.15vw',           // 창문 유리 둥글기
    railThickness: '0.2vw',           // 난간 선 두께

    windowWidth: '8vw',               // 창문 1칸 너비
    windowHeight: '9.5vh',            // 창문 1칸 높이
    windowGapX: '3vw',                // 창문 가로 간격
    windowGapY: '7.5vh',              // 창문 세로 간격
    windowCols: 2,                    // 창문 열 개수
    windowTopStart: '10%',            // 빌딩 안에서 창문 시작 위치

    buildingBorderRadius: '0.2vw 0.2vw 0 0', // 빌딩 상단 둥글기
    wishButtonBorderRadius: '0.3vw',         // 버튼 둥글기

    silhouetteHeadSize: '1.2vw',      // 사람 머리 크기
    silhouetteBodyWidth: '0.9vw',     // 사람 몸통 삼각형 좌우 폭
    silhouetteBodyHeight: '2.5vw',    // 사람 몸통 삼각형 높이
    silhouetteBodyOffset: '-0.8vw',   // 머리와 몸통 겹침 정도

    wishButtonPadding: '0.8vh 1vw',   // 버튼 내부 패딩
    wishButtonInnerGap: '0.8vw',      // 버튼 내부 요소 간격
    wishButtonVerticalPadding: '1.5vh 0', // 버튼 wrapper 패딩

    wishButtonStarFontSize: '1.4vw',
    wishButtonLabelFontSize: '1.4vw',
    bubbleCountFontSize: '1.7vw',

    roughBorderWidth: '0.2vw',

    buildingGlowWidth: '60%',    // 빌딩 뒤 glow 가로 반경
    buildingGlowHeight: '100%',  // 빌딩 뒤 glow 세로 반경
    buildingGlowPosX: '50%',     // 빌딩 뒤 glow 중심 X
    buildingGlowPosY: '100%',    // 빌딩 뒤 glow 중심 Y (바닥 기준)
  },

  typo: {
    wishButtonLabelWeight: 700,
    bubbleCountWeight: 900,
    wishButtonLetterSpacing: '-0.05vw',
  },

  zIndex: {
    person: 1,                   // 사람 실루엣
    rail: 2,                     // 난간이 사람보다 앞에 보이게
    buildingWindowContainer: 2,  // 빌딩 내부 창문 컨테이너
    bubbleFront: 100,            // 말풍선을 최상단으로
  },

  shadow: {
    // 별/텍스트 주변 흰색 외곽선 느낌
    whiteOutline:
        '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff',

    // 켜진 창문 glow 효과
    litWindowGlow:
        '0 0 0.4vw 0.15vw rgba(236, 196, 151, 0.5), 0 0 2vw 0.7vw rgba(236, 196, 151, 0.2)',
  },

  duration: {
    bubbleToggleDelayMs: SPEECH_BUBBLE_DURATION_MS + BUBBLE_PAUSE_MS, // 퇴장 애니메이션 + 공백
    buildingGlowPulse: '3s ease-in-out infinite', // 빌딩 뒤 glow 펄스 주기
  },
} as const;

// ============================================
// 기타 상수
// ============================================

/** 오늘까지 접수된 소원 총 개수 (추후 API 연동 예정) */
const TOTAL_WISH_COUNT = 0;

/** 소원 빌기 버튼에 연결할 이벤트 ID (변경 시 이 값만 수정) */
const WISH_EVENT_ID = 1;

// ============================================
// 정적 스타일
// ============================================
// 상태와 상관없이 항상 같은 스타일은 styles 객체에 모아둔다.
// JSX 안에서 style={{ ... }}를 남발하지 않기 위한 구조.
// ============================================
const styles = {
  root: {
    position: 'relative',
    width: '100%',
    height: '100%',
  } satisfies CSSProperties,

  hiddenSvg: {
    position: 'absolute',
    width: 0,
    height: 0,
  } satisfies CSSProperties,

  // ------------------------------------------
  // RailPanel
  // ------------------------------------------
  railPanelRoot: {
    flex: 1,
    position: 'relative',
  } satisfies CSSProperties,

  railPanelPosts: {
    width: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'space-evenly',
  } satisfies CSSProperties,

  // ------------------------------------------
  // PersonSilhouette
  // ------------------------------------------
  personWrapper: {
    position: 'absolute',
    bottom: 0,
    left: '25%',
    transform: 'translateX(-50%)',
    zIndex: TOKENS.zIndex.person,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  } satisfies CSSProperties,

  personHead: {
    width: TOKENS.size.silhouetteHeadSize,
    height: TOKENS.size.silhouetteHeadSize,
    background: TOKENS.color.person,
    borderRadius: '50%',
  } satisfies CSSProperties,

  personBody: {
    width: 0,
    height: 0,
    borderLeft: `${TOKENS.size.silhouetteBodyWidth} solid transparent`,
    borderRight: `${TOKENS.size.silhouetteBodyWidth} solid transparent`,
    borderBottom: `${TOKENS.size.silhouetteBodyHeight} solid ${TOKENS.color.person}`,
    marginTop: TOKENS.size.silhouetteBodyOffset,
  } satisfies CSSProperties,

  // ------------------------------------------
  // WindowBox
  // ------------------------------------------
  windowGlassLayer: {
    position: 'absolute',
    inset: 0,
    top: '1vh',
    display: 'flex',
    gap: TOKENS.size.spacingMedium,
  } satisfies CSSProperties,

  windowRailLayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '18%',
    zIndex: TOKENS.zIndex.rail,
    display: 'flex',
    gap: TOKENS.size.spacingMedium,
  } satisfies CSSProperties,

  // ------------------------------------------
  // WindowGrid
  // ------------------------------------------
  windowGrid: {
    display: 'grid',
    gridTemplateColumns: `repeat(${TOKENS.size.windowCols}, ${TOKENS.size.windowWidth})`,
    gridTemplateRows: `repeat(2, ${TOKENS.size.windowHeight})`,
    gap: `${TOKENS.size.windowGapY} ${TOKENS.size.windowGapX}`,
  } satisfies CSSProperties,

  windowCell: {
    position: 'relative',
    width: TOKENS.size.windowWidth,
    height: TOKENS.size.windowHeight,
  } satisfies CSSProperties,

  // 말풍선이 없는 행에서는 굳이 relative가 필요 없어서 분리
  windowCellPlain: {
    width: TOKENS.size.windowWidth,
    height: TOKENS.size.windowHeight,
  } satisfies CSSProperties,

  bubbleCountText: {
    fontSize: TOKENS.size.bubbleCountFontSize,
    fontWeight: TOKENS.typo.bubbleCountWeight,
  } satisfies CSSProperties,

  // ------------------------------------------
  // WishButton
  // ------------------------------------------
  wishButtonWrapper: {
    width: '100%',
    height: TOKENS.size.windowGapY,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: TOKENS.size.wishButtonVerticalPadding,
    boxSizing: 'content-box',
  } satisfies CSSProperties,

  wishButton: {
    position: 'relative',
    width: '100%',
    padding: TOKENS.size.wishButtonPadding,
    gap: TOKENS.size.wishButtonInnerGap,
    background: `linear-gradient(90deg, ${TOKENS.color.gradient1}, ${TOKENS.color.gradient2}, ${TOKENS.color.gradient3}, ${TOKENS.color.gradient4})`,
    border: 'none',
    borderRadius: TOKENS.size.wishButtonBorderRadius,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } satisfies CSSProperties,

  wishButtonRoughBorder: {
    position: 'absolute',
    inset: 0,
    border: `${TOKENS.size.roughBorderWidth} solid ${TOKENS.color.white}`,
    borderRadius: TOKENS.size.wishButtonBorderRadius,
    filter: 'url(#rough-border)',
    pointerEvents: 'none',
  } satisfies CSSProperties,

  wishButtonStar: {
    fontSize: TOKENS.size.wishButtonStarFontSize,
    textShadow: TOKENS.shadow.whiteOutline,
  } satisfies CSSProperties,

  wishButtonLabel: {
    fontSize: TOKENS.size.wishButtonLabelFontSize,
    fontWeight: TOKENS.typo.wishButtonLabelWeight,
    color: TOKENS.color.black,
    letterSpacing: TOKENS.typo.wishButtonLetterSpacing,
    whiteSpace: 'nowrap',
    textShadow: TOKENS.shadow.whiteOutline,
  } satisfies CSSProperties,

  // ------------------------------------------
  // Building glow
  // ------------------------------------------
  buildingGlow: {
    position: 'fixed',
    left: '50%',
    bottom: 0,
    transform: 'translateX(-50%)',
    width: '55%',
    height: '90%',
    background:
      `radial-gradient(
      ellipse ${TOKENS.size.buildingGlowWidth} ${TOKENS.size.buildingGlowHeight} at ${TOKENS.size.buildingGlowPosX} ${TOKENS.size.buildingGlowPosY},
      ${TOKENS.color.buildingGlowInner} 20%,
      ${TOKENS.color.buildingGlowOuter} 35%,
      transparent 100%)`,
    pointerEvents: 'none',
    zIndex: 0,
    animation: `buildingGlowPulse ${TOKENS.duration.buildingGlowPulse}`,
    willChange: 'opacity, transform',
  } satisfies CSSProperties,

  // ------------------------------------------
  // Building
  // ------------------------------------------
  buildingWindowContainer: {
    position: 'absolute',
    top: TOKENS.size.windowTopStart,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: TOKENS.zIndex.buildingWindowContainer,
  } satisfies CSSProperties,
} as const;

// ============================================
// 동적 스타일
// ============================================
// props나 상태에 따라 바뀌는 스타일은 함수로 분리한다.
// 이렇게 하면 정적 스타일과 역할이 분명히 나뉘어서 읽기 쉬워진다.
// ============================================

/** 난간 상단 가로선 스타일 */
const getRailTopBarStyle = (color: string): CSSProperties => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: TOKENS.size.railThickness,
  background: color,
});

/** 난간 세로 기둥 1개 스타일 */
const getRailPostStyle = (color: string): CSSProperties => ({
  width: TOKENS.size.railThickness,
  height: '100%',
  background: color,
});

/** 창문 박스 바깥 프레임 스타일 */
const getWindowBoxRootStyle = (
    frameBackground: string,
    isLit: boolean,
): CSSProperties => ({
  width: '100%',
  height: '100%',
  background: frameBackground,
  position: 'relative',
  paddingTop: '1vh',
  boxSizing: 'border-box',
  ...(isLit && {
    boxShadow: TOKENS.shadow.litWindowGlow,
  }),
});

/** 창문 유리 패널 1개 스타일 */
const getGlassPanelStyle = (color: string): CSSProperties => ({
  flex: 1,
  background: color,
  borderRadius: TOKENS.size.borderRadius,
});

/** 말풍선 wrapper 스타일 */
const getBubbleWrapperStyle = (
    bubbleStyle?: CSSProperties,
): CSSProperties => ({
  position: 'absolute',
  ...bubbleStyle,
});

/** 빌딩 본체 스타일 */
const getBuildingRootStyle = (data: BuildingData): CSSProperties => ({
  position: 'fixed',
  left: '50%',
  bottom: 0,
  transform: 'translateX(-50%)',
  width: data.width,
  height: data.height,
  background: data.color,
  borderRadius: TOKENS.size.buildingBorderRadius,
});

/** 빌딩 위쪽 돌출 블록 스타일 */
const getBuildingTopBlockStyle = (
    topBlock: NonNullable<BuildingData['topBlock']>,
): CSSProperties => ({
  position: 'absolute',
  top: `-${topBlock.height}`,
  left: topBlock.offsetX,
  width: topBlock.width,
  height: topBlock.height,
  borderRadius: TOKENS.size.buildingBorderRadius,
  background: TOKENS.color.purpleDark,
});

// ============================================
// RailPanel — 창문 난간 패널 1개
// ============================================
// 좌우 창문마다 들어가는 난간 패널.
// 상단 가로 바 + 세로 바 3개로 구성된다.
// ============================================
function RailPanel({ id, railColor }: RailPanelProps) {
  return (
      <div style={styles.railPanelRoot}>
        <div style={getRailTopBarStyle(railColor)} />

        <div style={styles.railPanelPosts}>
          {[1, 2, 3].map((index) => (
              <div key={`${id}-${index}`} style={getRailPostStyle(railColor)} />
          ))}
        </div>
      </div>
  );
}

// ============================================
// PersonSilhouette — 켜진 창문 안 사람 실루엣
// ============================================
// 머리(원) + 몸통(삼각형) 조합으로 단순한 사람 실루엣을 표현.
// 켜진 창문일 때만 렌더링된다.
// ============================================
function PersonSilhouette() {
  return (
      <div style={styles.personWrapper}>
        <div style={styles.personHead} />
        <div style={styles.personBody} />
      </div>
  );
}

// ============================================
// WindowBox — 창문 1칸
// ============================================
// 1. 유리 레이어
// 2. 사람 실루엣 레이어 (isLit일 때만)
// 3. 난간 레이어
//
// 이 순서로 쌓여서 창문 하나를 구성한다.
// ============================================
function WindowBox({
                     isLit = false,
                     customBg,
                     customFrame,
                     customRail,
                   }: WindowBoxProps) {
  // 켜진 창문인지, 커스텀 색상을 받았는지에 따라
  // 유리 / 난간 / 프레임 색상을 결정한다.
  const glassColor =
      customBg ?? (isLit ? TOKENS.color.windowLitPanel : TOKENS.color.windowBox);

  const railColor =
      customRail ?? (isLit ? TOKENS.color.windowLit : TOKENS.color.darkBackground);

  const frameBackground =
      customFrame ?? (isLit ? TOKENS.color.windowLit : TOKENS.color.darkBackground);

  return (
      <div style={getWindowBoxRootStyle(frameBackground, isLit)}>
        {/* 유리 레이어 */}
        <div style={styles.windowGlassLayer}>
          <div style={getGlassPanelStyle(glassColor)} />
          <div style={getGlassPanelStyle(glassColor)} />
        </div>

        {/* 켜진 창문일 때만 사람 실루엣 표시 */}
        {isLit && <PersonSilhouette />}

        {/* 난간 레이어 */}
        <div style={styles.windowRailLayer}>
          <RailPanel id="rail-left" railColor={railColor} />
          <RailPanel id="rail-right" railColor={railColor} />
        </div>
      </div>
  );
}

// ============================================
// WindowGrid — 창문 그리드 (2열 × 2행)
// ============================================
// 창문 배열 데이터를 받아서 그리드 형태로 렌더링한다.
// 말풍선이 하나라도 있으면 relative 셀 스타일을 써서
// bubble absolute positioning이 가능하도록 한다.
// ============================================
function WindowGrid({ windows, showWishForm }: WindowGridProps) {
  const hasBubbles = windows.some((windowItem) => windowItem.bubble);

  return (
      <div style={styles.windowGrid}>
        {windows.map(({ id, windowBoxProps, bubble, bubbleStyle, bubbleVisible }) => (
            <div
                key={id}
                style={hasBubbles ? styles.windowCell : styles.windowCellPlain}
            >
              <WindowBox {...(windowBoxProps ?? {})} />

              {bubble && (
                  <div style={getBubbleWrapperStyle(bubbleStyle)}>
                    {/* bubbleVisible이 명시된 창문은 그 값을 우선 사용, 소원 폼이 열리면 항상 숨김 */}
                    <SpeechBubble
                        text={bubble}
                        isVisible={(bubbleVisible ?? true) && !showWishForm}
                    />
                  </div>
              )}
            </div>
        ))}
      </div>
  );
}

// ============================================
// WishButton — "불 끄고 소원 빌기" 버튼
// ============================================
// 내부 SVG filter로 테두리를 자글자글하게 표현한 커스텀 버튼.
// 클릭하면 소원 입력 폼을 연다.
// ============================================
function WishButton({ onClick }: WishButtonProps) {
  return (
      <div style={styles.wishButtonWrapper}>
        {/* rough-border 필터 정의 */}
        <svg style={styles.hiddenSvg}>
          <defs>
            <filter id="rough-border">
              <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.065"
                  numOctaves="3"
                  seed="5"
                  result="noise"
              />
              <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="3"
                  xChannelSelector="R"
                  yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <button type="button" onClick={onClick} style={styles.wishButton}>
          <div style={styles.wishButtonRoughBorder} />
          <span style={styles.wishButtonStar}>⭐</span>
          <span style={styles.wishButtonLabel}>불 끄고 소원 빌기</span>
          <span style={styles.wishButtonStar}>⭐</span>
        </button>
      </div>
  );
}

// ============================================
// Building — 중앙 메인 빌딩
// ============================================

/** 현재 페이지에서 사용하는 메인 빌딩 데이터 */
const MAIN_BUILDING: BuildingData = {
  width: '25%',
  height: '70%',
  color: `linear-gradient(to bottom, ${TOKENS.color.purpleDark}, ${TOKENS.color.purpleLight})`,
  topBlock: {
    width: '80%',
    height: '4%',
    offsetX: '10%',
  },
};

/**
 * 빌딩 본체 컴포넌트
 * 외형만 담당하고, 내부에 들어갈 창문/버튼은 children으로 받는다.
 */
function Building({ data, children }: BuildingProps) {
  return (
      <div style={getBuildingRootStyle(data)}>
        {data.topBlock && <div style={getBuildingTopBlockStyle(data.topBlock)} />}
        {children}
      </div>
  );
}

// ============================================
// 창문 데이터
// ============================================
// 실제 렌더링 로직과 창문 배치/내용 데이터를 분리해두면
// 구조가 훨씬 읽기 편하고 수정도 쉬워진다.
// ============================================

/** top-bl 창문에서 주기적으로 순환할 말풍선 문구 목록 */
const TOP_BL_BUBBLES: ReactNode[] = [
  <>불을 끄면 별에게<br />소원을 빌 수 있어 ...</>,
  <>오늘 밤엔 어떤<br />소원을 빌 거야 ...?</>,
  <>별이 들어줄 거야<br />분명히 ...</>,
  <>소원, 빌어봐<br />이루어질지도 몰라 ...</>,
];

/** top-bl 창문의 순환 주기 (ms) */
const TOP_BL_BUBBLE_INTERVAL_MS = 5000;

const TOP_WINDOWS_BASE: WindowConfig[] = [
  { id: 'top-tl' },
  {
    // bubble과 bubbleVisible은 HomeHero에서 동적으로 주입된다 (순환 말풍선)
    id: 'top-tr',
    windowBoxProps: {
      isLit: true,
    },
    bubbleStyle: {
      bottom: '130%',
      left: '25%',
      transform: 'translateX(-50%)',
      zIndex: TOKENS.zIndex.bubbleFront,
    },
  },
  {
    id: 'top-bl',
  },
  { id: 'top-br' },
];

const BOTTOM_WINDOWS: WindowConfig[] = [
  {
    id: 'bottom-tl',
    windowBoxProps: {
      customBg: `linear-gradient(to bottom, ${TOKENS.color.specialWindowFrom}, ${TOKENS.color.specialWindowTo})`,
      customFrame: TOKENS.color.specialFrame,
      customRail: TOKENS.color.specialFrame,
    },
  },
  { id: 'bottom-tr' },
  { id: 'bottom-bl' },
  { id: 'bottom-br' },
];

// ============================================
// HomeHero
// ============================================
// 이 파일의 메인 컴포넌트.
// - 빌딩 렌더링
// - 실시간 소원 패널 표시 여부
// - 소원 작성 폼 표시 여부
// - 코알라 말풍선 토글 흐름
// 을 관리한다.
// ============================================
export default function HomeHero() {
  // ===== 상태 관리 =====
  const [showWishes, setShowWishes] = useState(false); // 실시간 소원 패널 표시 여부
  const [koalaBubbleVisible, setKoalaBubbleVisible] = useState(true); // 코알라 말풍선 표시 여부
  const { isWishModalOpen, openWishModal } = useUIStore();
  const showWishForm = isWishModalOpen;

  // top-bl 창문 말풍선 순환 상태
  const [cycleIndex, setCycleIndex] = useState(0);
  const [cycleVisible, setCycleVisible] = useState(true);

  // setTimeout 정리를 위해 ref로 timer id 보관
  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 현재 실시간 소원 패널 상태에 따라 코알라 문구 변경
  const koalaBubbleText = showWishes
      ? '그만 볼래...?'
      : '실시간 소원이 궁금해...?';

  // 컴포넌트 unmount 시 남아 있는 타이머 정리
  useEffect(() => {
    return () => {
      if (toggleTimerRef.current !== null) clearTimeout(toggleTimerRef.current);
      if (cycleTimerRef.current  !== null) clearTimeout(cycleTimerRef.current);
    };
  }, []);

  // top-bl 말풍선 순환: 일정 간격마다 disappear → 텍스트 교체 → appear
  useEffect(() => {
    const interval = setInterval(() => {
      // Step 1: 말풍선 퇴장
      setCycleVisible(false);

      // Step 2: 퇴장 애니메이션이 끝난 뒤 텍스트 교체 후 등장
      cycleTimerRef.current = setTimeout(() => {
        setCycleIndex((prev) => (prev + 1) % TOP_BL_BUBBLES.length);
        setCycleVisible(true);
      }, TOKENS.duration.bubbleToggleDelayMs);
    }, TOP_BL_BUBBLE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // top-tr 창문에 현재 cycling 상태를 주입한 창문 배열
  // bubble은 항상 유지하고 bubbleVisible로 등장/퇴장 애니메이션을 제어한다
  const topWindows = useMemo<WindowConfig[]>(
      () =>
          TOP_WINDOWS_BASE.map((w) =>
              w.id === 'top-tr'
                  ? { ...w, bubble: TOP_BL_BUBBLES[cycleIndex], bubbleVisible: cycleVisible }
                  : w,
          ),
      [cycleIndex, cycleVisible],
  );

  // 코알라 클릭 시 말풍선을 잠깐 숨겼다가
  // 일정 시간 후 실시간 소원 패널 상태를 반전시키고 다시 말풍선을 보여줌
  const handleKoalaClick = () => {
    setKoalaBubbleVisible(false);

    toggleTimerRef.current = setTimeout(() => {
      setShowWishes((prev) => !prev);
      setKoalaBubbleVisible(true);
    }, KOALA_BUBBLE_TOGGLE_DELAY_MS);
  };

  return (
      <div style={styles.root}>
        {/* 빌딩 뒤 은은한 빛 */}
        <div style={styles.buildingGlow} />

        {/* 중앙 빌딩 */}
        <Building data={MAIN_BUILDING}>
          <div style={styles.buildingWindowContainer}>
            {/* 상단 창문 영역 */}
            <WindowGrid windows={topWindows} showWishForm={showWishForm} />

            {/* 오늘까지 빈 소원 수 말풍선 */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              <SpeechBubble
                text={
                  <>
                    오늘까지 빈 소원은
                    <br />
                    <span style={styles.bubbleCountText}>{TOTAL_WISH_COUNT}</span> 개야 ...
                  </>
                }
                isVisible={!showWishForm}
              />
            </div>

            {/* 소원 작성 버튼 */}
            <WishButton onClick={() => openWishModal(WISH_EVENT_ID)} />

            {/* 하단 창문 영역 */}
            <WindowGrid windows={BOTTOM_WINDOWS} showWishForm={showWishForm} />
          </div>
        </Building>

        {/* 코알라 캐릭터 */}
        <KoalaBuilding
            text={koalaBubbleText}
            isBubbleVisible={koalaBubbleVisible && !showWishForm}
            onClick={handleKoalaClick}
        />

        {/* 실시간 소원 패널 */}
        {showWishes && <RealtimeWishes />}
      </div>
  );
}
