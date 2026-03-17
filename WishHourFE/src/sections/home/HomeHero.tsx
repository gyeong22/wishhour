import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import RealtimeWishes from './RealtimeWishes';
import KoalaBuilding from './KoalaCharacter';
import SpeechBubble from '../../components/common/SpeechBubble';
import WishPage from '../../pages/WishPage';

// ============================================
// 색상 토큰
// ============================================
const COLOR_DARK_BG          = '#271963';
const COLOR_WINDOW_BOX       = '#1a1a2e';
const COLOR_PURPLE_DARK      = '#2f295c';
const COLOR_PURPLE_LIGHT     = '#4f4a93';
const COLOR_WINDOW_LIT       = '#bf9568';
const COLOR_WINDOW_LIT_PANEL = '#d1b593';
const COLOR_PERSON           = '#3c3843';

const COLOR_SPECIAL_WINDOW_FROM = '#b6aea2';
const COLOR_SPECIAL_WINDOW_TO   = '#545161';
const COLOR_SPECIAL_FRAME       = '#504436';

const COLOR_GRADIENT_1 = '#7e68df';
const COLOR_GRADIENT_2 = '#b8faae';
const COLOR_GRADIENT_3 = '#ff7c7c';
const COLOR_GRADIENT_4 = '#fff2a1';

// ============================================
// 치수 토큰
// ============================================
const SPACING_MEDIUM  = '0.35vw';
const BORDER_RADIUS   = '0.15vw';
const RAIL_THICKNESS  = '0.2vw';

const WINDOW_WIDTH     = '8vw';
const WINDOW_HEIGHT    = '9.5vh';
const WINDOW_COLS      = 2;
const WINDOW_GAP_X     = '3vw';
const WINDOW_GAP_Y     = '7.5vh';
const WINDOW_TOP_START = '10%';

// ============================================
// 기타 상수
// ============================================
/** 오늘까지 접수된 소원 총 개수 (추후 API로 교체) */
const TOTAL_WISH_COUNT = 0;

/** 말풍선 퇴장 애니메이션 시간 (SpeechBubble의 BUBBLE_APPEAR_DURATION과 동일) */
const BUBBLE_TOGGLE_DELAY_MS = 350;

const WHITE_OUTLINE_SHADOW = '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff';

// ============================================
// RailPanel — 창문 난간 패널 1개 (세로 선 3개 + 상단 가로 선)
// ============================================
const railPanelStyles = {
  root:   { flex: 1, position: 'relative' }                                                   as CSSProperties,
  topBar: (color: string) => ({ position: 'absolute', top: 0, left: 0, right: 0, height: RAIL_THICKNESS, background: color }) as CSSProperties,
  posts:  { width: '100%', height: '100%', display: 'flex', justifyContent: 'space-evenly' } as CSSProperties,
  post:   (color: string) => ({ width: RAIL_THICKNESS, height: '100%', background: color })  as CSSProperties,
};

function RailPanel({ id, railColor }: { id: string; railColor: string }) {
  return (
    <div style={railPanelStyles.root}>
      <div style={railPanelStyles.topBar(railColor)} />
      <div style={railPanelStyles.posts}>
        {[1, 2, 3].map((i) => (
          <div key={`${id}-${i}`} style={railPanelStyles.post(railColor)} />
        ))}
      </div>
    </div>
  );
}

// ============================================
// PersonSilhouette — 켜진 창문 안 사람 실루엣 (머리 + 몸통 삼각형)
// ============================================
const personStyles = {
  wrapper: {
    position: 'absolute', bottom: 0, left: '25%',
    transform: 'translateX(-50%)', zIndex: 1,
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  } as CSSProperties,
  head: {
    width: '1.2vw', height: '1.2vw',
    background: COLOR_PERSON, borderRadius: '50%',
  } as CSSProperties,
  body: {
    width: 0, height: 0,
    borderLeft: '0.9vw solid transparent',
    borderRight: '0.9vw solid transparent',
    borderBottom: `2.5vw solid ${COLOR_PERSON}`,
    marginTop: '-0.8vw',
  } as CSSProperties,
};

function PersonSilhouette() {
  return (
    <div style={personStyles.wrapper}>
      <div style={personStyles.head} />
      <div style={personStyles.body} />
    </div>
  );
}

// ============================================
// WindowBox — 창문 1칸 (유리 + 실루엣 + 난간 3레이어)
// ============================================
const windowBoxStyles = {
  root: (frameBg: string, isLit: boolean): CSSProperties => ({
    width: '100%', height: '100%',
    background: frameBg,
    position: 'relative',
    paddingTop: '1vh',
    boxSizing: 'border-box',
    ...(isLit && {
      boxShadow: '0 0 0.4vw 0.15vw rgba(236, 196, 151, 0.5), 0 0 2vw 0.7vw rgba(236, 196, 151, 0.2)',
    }),
  }),
  glassLayer: {
    position: 'absolute', inset: 0, top: '1vh',
    display: 'flex', gap: SPACING_MEDIUM,
  } as CSSProperties,
  glassPanel: (color: string): CSSProperties => ({
    flex: 1, background: color, borderRadius: BORDER_RADIUS,
  }),
  railLayer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: '18%', zIndex: 2,
    display: 'flex', gap: SPACING_MEDIUM,
  } as CSSProperties,
};

/**
 * 창문 박스 컴포넌트
 *
 * 3개 레이어로 구성 (아래에서 위로):
 * 1. 유리 레이어 — 좌/우 유리 패널 2개 (가장 뒤)
 * 2. 사람 레이어 — 실루엣 (isLit일 때만)
 * 3. 난간 레이어 — 좌/우 난간 바 3개씩 (가장 앞, 사람을 가림)
 *
 * @param isLit       - true면 켜진 창문 (앰버색 + 사람 실루엣)
 * @param customBg    - 내부 패널(유리) 색상/그라데이션 오버라이드
 * @param customFrame - 프레임(외곽) 배경색 오버라이드
 * @param customRail  - 난간 색상 오버라이드
 */
function WindowBox({ isLit = false, customBg, customFrame, customRail }: {
  isLit?: boolean;
  customBg?: string;
  customFrame?: string;
  customRail?: string;
}) {
  const glassColor = customBg    ?? (isLit ? COLOR_WINDOW_LIT_PANEL : COLOR_WINDOW_BOX);
  const railColor  = customRail  ?? (isLit ? COLOR_WINDOW_LIT       : COLOR_DARK_BG);
  const frameBg    = customFrame ?? (isLit ? COLOR_WINDOW_LIT       : COLOR_DARK_BG);

  return (
    <div style={windowBoxStyles.root(frameBg, isLit)}>
      <div style={windowBoxStyles.glassLayer}>
        <div style={windowBoxStyles.glassPanel(glassColor)} />
        <div style={windowBoxStyles.glassPanel(glassColor)} />
      </div>
      {isLit && <PersonSilhouette />}
      <div style={windowBoxStyles.railLayer}>
        <RailPanel id="rail-l" railColor={railColor} />
        <RailPanel id="rail-r" railColor={railColor} />
      </div>
    </div>
  );
}

// ============================================
// WindowGrid — 창문 그리드 (2열 × 2행)
// ============================================
type WindowConfig = {
  id: string;
  windowBoxProps?: {
    isLit?: boolean;
    customBg?: string;
    customFrame?: string;
    customRail?: string;
  };
  bubble?: ReactNode;
  bubbleStyle?: CSSProperties;
};

const windowGridStyles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: `repeat(${WINDOW_COLS}, ${WINDOW_WIDTH})`,
    gridTemplateRows: `repeat(2, ${WINDOW_HEIGHT})`,
    gap: `${WINDOW_GAP_Y} ${WINDOW_GAP_X}`,
  } as CSSProperties,
  cell:       { position: 'relative', width: WINDOW_WIDTH, height: WINDOW_HEIGHT } as CSSProperties,
  cellBottom: { width: WINDOW_WIDTH, height: WINDOW_HEIGHT }                       as CSSProperties,
};

function WindowGrid({ windows, showWishForm }: { windows: WindowConfig[]; showWishForm: boolean }) {
  const hasBubbles = windows.some(w => w.bubble);
  return (
    <div style={windowGridStyles.grid}>
      {windows.map(({ id, windowBoxProps, bubble, bubbleStyle }) => (
        <div key={id} style={hasBubbles ? windowGridStyles.cell : windowGridStyles.cellBottom}>
          <WindowBox {...(windowBoxProps ?? {})} />
          {bubble && (
            <div style={{ position: 'absolute', ...bubbleStyle }}>
              <SpeechBubble text={bubble} isVisible={!showWishForm} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============================================
// WishButton — "불 끄고 소원 빌기" 그라데이션 버튼
// ============================================
const wishButtonStyles = {
  wrapper: {
    width: '100%', height: WINDOW_GAP_Y,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1.5vh 0', boxSizing: 'content-box',
  } as CSSProperties,
  button: {
    position: 'relative', width: '100%',
    padding: '0.8vh 1vw', gap: '0.8vw',
    background: `linear-gradient(90deg, ${COLOR_GRADIENT_1}, ${COLOR_GRADIENT_2}, ${COLOR_GRADIENT_3}, ${COLOR_GRADIENT_4})`,
    border: 'none', borderRadius: '0.3vw',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  } as CSSProperties,
  roughBorder: {
    position: 'absolute', inset: 0,
    border: '0.2vw solid rgba(255, 255, 255)',
    borderRadius: '0.3vw',
    filter: 'url(#rough-border)',
    pointerEvents: 'none',
  } as CSSProperties,
  star: {
    fontSize: '1.4vw',
    textShadow: WHITE_OUTLINE_SHADOW,
  } as CSSProperties,
  label: {
    fontSize: '1.4vw', fontWeight: 700,
    color: '#000000',
    letterSpacing: '-0.05vw', whiteSpace: 'nowrap',
    textShadow: WHITE_OUTLINE_SHADOW,
  } as CSSProperties,
};

function WishButton({ onClick }: { onClick: () => void }) {
  return (
    <div style={wishButtonStyles.wrapper}>
      {/* 자글자글 테두리 SVG 필터 정의 */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="rough-border">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="5" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <button type="button" onClick={onClick} style={wishButtonStyles.button}>
        <div style={wishButtonStyles.roughBorder} />
        <span style={wishButtonStyles.star}>⭐</span>
        <span style={wishButtonStyles.label}>불 끄고 소원 빌기</span>
        <span style={wishButtonStyles.star}>⭐</span>
      </button>
    </div>
  );
}

// ============================================
// Building — 중앙 메인 빌딩
// ============================================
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

const buildingStyles = {
  root: (data: BuildingData): CSSProperties => ({
    position: 'fixed', left: '50%', bottom: 0,
    transform: 'translateX(-50%)',
    width: data.width, height: data.height,
    background: data.color,
    borderRadius: '0.2vw 0.2vw 0 0',
  }),
  topBlock: (block: NonNullable<BuildingData['topBlock']>): CSSProperties => ({
    position: 'absolute',
    top: `-${block.height}`, left: block.offsetX,
    width: block.width, height: block.height,
    borderRadius: '0.2vw 0.2vw 0 0',
    background: COLOR_PURPLE_DARK,
  }),
  windowContainer: {
    position: 'absolute', top: WINDOW_TOP_START,
    left: '50%', transform: 'translateX(-50%)',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    zIndex: 2,
  } as CSSProperties,
};

const singleBuilding: BuildingData = {
  width:  '25%',
  height: '70%',
  color:  `linear-gradient(to bottom, ${COLOR_PURPLE_DARK}, ${COLOR_PURPLE_LIGHT})`,
  topBlock: { width: '80%', height: '4%', offsetX: '10%' },
};

function Building({ data, children }: { data: BuildingData; children?: ReactNode }) {
  return (
    <div style={buildingStyles.root(data)}>
      {data.topBlock && <div style={buildingStyles.topBlock(data.topBlock)} />}
      {children}
    </div>
  );
}

// ============================================
// 창문 데이터
// ============================================
const TOP_WINDOWS: WindowConfig[] = [
  { id: 'top-tl' },
  {
    id: 'top-tr',
    windowBoxProps: { isLit: true },
    bubble: (
      <>
        오늘까지 빈 소원은<br />
        <span style={{ fontSize: '1.7vw', fontWeight: 900 }}>{TOTAL_WISH_COUNT}</span> 개야 ...
      </>
    ),
    bubbleStyle: { bottom: '130%', left: '25%', transform: 'translateX(-50%)' },
  },
  {
    id: 'top-bl',
    bubble: <>불을 끄면 별에게<br />소원을 빌 수 있어 ...</>,
    bubbleStyle: { bottom: '130%', left: '50%', transform: 'translateX(-50%)', zIndex: 100 },
  },
  { id: 'top-br' },
];

const BOTTOM_WINDOWS: WindowConfig[] = [
  {
    id: 'bot-tl',
    windowBoxProps: {
      customBg:    `linear-gradient(to bottom, ${COLOR_SPECIAL_WINDOW_FROM}, ${COLOR_SPECIAL_WINDOW_TO})`,
      customFrame: COLOR_SPECIAL_FRAME,
      customRail:  COLOR_SPECIAL_FRAME,
    },
  },
  { id: 'bot-tr' },
  { id: 'bot-bl' },
  { id: 'bot-br' },
];

// ============================================
// HomeHero
// ============================================
export default function HomeHero() {
  const [showWishes,      setShowWishes]      = useState(false);
  const [showWishForm,    setShowWishForm]    = useState(false);
  const [koalaBubbleVisible, setKoalaBubbleVisible] = useState(true);
  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const koalaBubbleText = showWishes ? '그만 볼래...?' : '실시간 소원이 궁금해...?';

  useEffect(() => {
    return () => {
      if (toggleTimerRef.current !== null) clearTimeout(toggleTimerRef.current);
    };
  }, []);

  const handleKoalaClick = () => {
    setKoalaBubbleVisible(false);
    toggleTimerRef.current = setTimeout(() => {
      setShowWishes(prev => !prev);
      setKoalaBubbleVisible(true);
    }, BUBBLE_TOGGLE_DELAY_MS);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Building data={singleBuilding}>
        <div style={buildingStyles.windowContainer}>
          <WindowGrid windows={TOP_WINDOWS}    showWishForm={showWishForm} />
          <WishButton onClick={() => setShowWishForm(true)} />
          <WindowGrid windows={BOTTOM_WINDOWS} showWishForm={showWishForm} />
        </div>
      </Building>

      <KoalaBuilding
        text={koalaBubbleText}
        isBubbleVisible={koalaBubbleVisible && !showWishForm}
        onClick={handleKoalaClick}
      />
      {showWishes  && <RealtimeWishes />}
      {showWishForm && <WishPage onClose={() => setShowWishForm(false)} />}
    </div>
  );
}