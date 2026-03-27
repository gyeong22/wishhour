import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import RealtimeWishes from './RealtimeWishes';
import KoalaBuilding from './KoalaCharacter';
import SpeechBubble, { SPEECH_BUBBLE_DURATION_MS } from '../../components/common/SpeechBubble';
import { useUIStore } from '../../stores/uiStore';
import Countdown from '../../components/common/Countdown';
import ScrollArrow, { SCROLL_ARROW_KEYFRAMES } from '../../components/common/ScrollArrow';
import HelpModal from './HelpModal';
import { FOREGROUND_DROP_TRANSLATE } from './homeMotion';

// ============================================
// 타이밍 상수
// ============================================

/** 창문 말풍선 — 퇴장 후 다음 등장까지 추가 공백 시간 (ms) */
const BUBBLE_PAUSE_MS = 1000;

/** 코알라 말풍선 — 애니메이션 duration (KoalaCharacter의 durationMs와 동일하게 유지) */
const KOALA_BUBBLE_DURATION_MS = 300;
/** 코알라 말풍선 — 퇴장 후 텍스트 교체까지 기다리는 시간 (ms) */
const KOALA_BUBBLE_TOGGLE_DELAY_MS = KOALA_BUBBLE_DURATION_MS + 50;

/** 소원 빌기 버튼에 연결할 이벤트 ID — lib/event.ts 참조 */

/** top-tr 창문의 순환 주기 (ms) */
const TOP_BL_BUBBLE_INTERVAL_MS = 5000;

/** 말풍선 퇴장 → 텍스트 교체까지 대기 (ms) */
const BUBBLE_TOGGLE_DELAY_MS = SPEECH_BUBBLE_DURATION_MS + BUBBLE_PAUSE_MS;

const HELP_MODAL_SEEN_KEY = 'wishhour_help_seen_v1';                                                                                             
const LIGHTS_OFF_DIM_MS = 500;
const LIGHTS_OFF_DROP_DELAY_MS = 400;
const LIGHTS_OFF_DROP_MS = 1000;
const LIGHTS_OFF_MODAL_DELAY_MS = 250;
// ============================================
// 색상 상수 (동적 스타일에서 참조)
// ============================================
const C = {
  darkBg: '#271b5a',
  windowBox: '#1a1a2e',
  purpleDark: '#322057',
  purpleLight: '#504c81',
  windowLit: '#cd9c68',
  windowLitPanel: '#ddbe98',
  person: '#3c3843',
  specialFrom: '#b6aea2',
  specialTo: '#545161',
  specialFrame: '#504436',
  glowInner: 'rgba(255,235,156,0.3)',
  glowOuter: 'rgba(255,237,212,0.2)',
} as const;

const SHADOW_WHITE =
  '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff';

const SHADOW_LIT =
  '0 0 0.4vw 0.15vw rgba(236,196,151,0.5), 0 0 2vw 0.7vw rgba(236,196,151,0.2)';

const MOBILE_HINT_TEXT = '밤하늘을 터치하면 홈화면으로 돌아갑니다';
const MOBILE_HINT_TEXT_SHADOW =
  '0 0 0.6vw rgba(255,255,255,0.95), 0 0 1.8vw rgba(239,197,152,0.75), 0 0 3vw rgba(239,197,152,0.45)';
const MOBILE_HINT_SHOW_MS = 2600;
const HELP_BUTTON_COLORS = {
  border: '#e4c28f',
  borderHover: '#f6e4ba',
  fill: 'rgb(40,30,70)',
  fillHover: 'rgb(82,62,126)',
  text: '#f7d9a7',
  textHover: '#fff4d6',
  shadow: 'drop-shadow(2px 2px 0 #7a5a20)',
  shadowHover: 'drop-shadow(2px 2px 0 #9c7a36)',
} as const;

// ============================================
// 반응형 CSS 변수
// --h        : 창문 등 내부 요소 vw 기반 배율
// --scene-s  : 원경 씬 스케일
// --scene-ty : 원경 씬 세로 오프셋 (건물 위치 조정)
// --koala-s  : 원경 코알라 스케일
// ============================================
const HERO_SCALE_CSS = `
  :root { --h: 2.25; --scene-s: 0.5; --scene-ty: 15vh; --koala-s: 0.9; }
  @media (min-width: 768px) { :root { --h: 1.9; --scene-s: 0.55; --scene-ty: 0vh; --koala-s: 0.75; } }
  @media (min-width: 1024px) { :root { --h: 1; --scene-s: 1; --scene-ty: 0vh; --koala-s: 1; } }
  @keyframes buildingGlowPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
  @keyframes windowFlicker {
    0%   { opacity: 0; }
    15%  { opacity: 0.5; }
    25%  { opacity: 0; }
    55%  { opacity: 0; }
    65%  { opacity: 0.3; }
    75%  { opacity: 0; }
    100% { opacity: 1; }
  }
  @keyframes mobileHintGlow {
    0%, 100% { text-shadow: 0 0 0.6vw rgba(255,255,255,0.95), 0 0 1.8vw rgba(239,197,152,0.75), 0 0 3vw rgba(239,197,152,0.45); }
    50% { text-shadow: 0 0 0.8vw rgba(255,255,255,1), 0 0 2.2vw rgba(239,197,152,0.9), 0 0 3.6vw rgba(239,197,152,0.55); }
  }
  @keyframes wishButtonFireworkPulse {
    0%, 100% {
      opacity: 0.38;
      transform: scale(0.98);
      filter: blur(0.42vw);
    }
    50% {
      opacity: 0.62;
      transform: scale(1.02);
      filter: blur(0.24vw);
    }
  }
  @keyframes wishButtonSparkleDriftA {
    0%, 100% { opacity: 0.22; transform: translateY(0) scale(0.98); filter: blur(0.06vw); }
    50% { opacity: 0.62; transform: translateY(-0.18vw) scale(1.08); filter: blur(0.04vw); }
  }
  @keyframes wishButtonSparkleDriftB {
    0%, 100% { opacity: 0.16; transform: translateY(0.08vw) scale(0.96); filter: blur(0.07vw); }
    45% { opacity: 0.52; transform: translateY(-0.12vw) scale(1.1); filter: blur(0.025vw); }
    70% { opacity: 0.24; transform: translateY(-0.04vw) scale(1); filter: blur(0.05vw); }
  }
  ${SCROLL_ARROW_KEYFRAMES}
`;

/** calc(vw값 * --h) 헬퍼 */
const s = (v: string) => `calc(${v} * var(--h))`;

// ============================================
// 배경·그라디언트 상수
// ============================================

/** 빌딩 배경 그라디언트 */
const BUILDING_BG = `linear-gradient(to bottom, ${C.purpleDark}, ${C.purpleLight})`;
/** 빌딩 뒤 글로우 그라디언트 */
const GLOW_BG = `radial-gradient(ellipse 60% 100% at 50% 100%, ${C.glowInner} 20%, ${C.glowOuter} 35%, transparent 100%)`;
/** 글로우 애니메이션 */
const GLOW_ANIMATION = 'buildingGlowPulse 3s ease-in-out infinite';

/** 소원 빌기 버튼 배경 그라디언트 */
const WISH_BTN_BG = 'linear-gradient(90deg, #7e68df, #b8faae, #ff7c7c, #fff2a1)';
/** 소원 빌기 버튼 텍스트 자간 */
const WISH_BTN_LETTER_SPACING = '-0.05vw';
const WISH_BTN_FIREWORK_GLOW =
  'radial-gradient(ellipse 54% 100% at 50% 50%, transparent 0 20%, rgba(255,244,170,0.16) 42%, rgba(255,244,170,0.07) 58%, rgba(255,244,170,0.025) 72%, transparent 94%)';
const WISH_BTN_FIREWORK_OUTER_SHADOW =
  '0 0 0.9vw rgba(255,236,171,0.18), 0 0 2vw rgba(255,153,125,0.12), 0 0 4.2vw rgba(126,104,223,0.08), 0 0 8vw rgba(255,236,171,0.05)';
const WISH_BTN_SPARKLE_LAYER_A =
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 34%, transparent 42%) 8% 46% / 0.48vw 0.48vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,245,176,0.92) 0 32%, transparent 40%) 18% 22% / 0.39vw 0.39vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,178,144,0.92) 0 32%, transparent 40%) 29% 74% / 0.43vw 0.43vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,255,255,0.92) 0 32%, transparent 40%) 51% 18% / 0.35vw 0.35vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,240,160,0.96) 0 40%, transparent 46%) 72% 28% / 0.5vw 0.5vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,166,126,0.99) 0 32%, transparent 40%) 82% 70% / 0.41vw 0.41vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 34%, transparent 42%) 92% 42% / 0.48vw 0.48vw no-repeat';
const WISH_BTN_SPARKLE_LAYER_B =
  'radial-gradient(circle, rgba(255,248,190,0.9) 0 30%, transparent 40%) 12% 55% / 0.37vw 0.37vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 30%, transparent 40%) 24% 64% / 0.46vw 0.46vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,170,135,0.88) 0 30%, transparent 40%) 39% 24% / 0.39vw 0.39vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,255,255,0.94) 0 30%, transparent 40%) 63% 78% / 0.35vw 0.35vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,240,168,0.9) 0 30%, transparent 40%) 76% 16% / 0.41vw 0.41vw no-repeat, ' +
  'radial-gradient(circle, rgba(255,180,148,0.88) 0 30%, transparent 40%) 88% 58% / 0.39vw 0.39vw no-repeat';

/** 슬라이드·씬 전환 애니메이션 */
const SLIDE_TRANSITION = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// ============================================

// --- 빌딩 ---
/** 빌딩 크기 (원경/데스크톱 씬용, 반응형) */
const BUILDING_SIZE = 'h-[70%] w-[60%] md:h-[75%] md:w-[48%] lg:h-[70%] lg:w-[25%]';
/** 빌딩 상단 돌출 블록 위치·크기 비율 */
const BUILDING_CAP = { top: '-4%', left: '10%', width: '80%', height: '5%' };
/** 빌딩 모서리 둥글기 (s() 헬퍼로 반응형 계산) */
const BUILDING_RADIUS = '0.2vw';

/** 빌딩 글로우 이펙트 크기 */
const GLOW_SIZE = 'h-[83%] w-[143%] md:h-[96%] md:w-[106%] lg:h-[90%] lg:w-[55%]';

// --- 창문 그리드 ---
/** 창문 1칸 너비 */
const WIN_W = '8vw';
/** 창문 1칸 높이 */
const WIN_H = '5.9vw';
/** 창문 행 간격 (세로) */
const WIN_ROW_GAP = '4.7vw';
/** 창문 열 간격 (가로) */
const WIN_COL_GAP = '3vw';

// --- 난간 ---
/** 난간 가로 바 & 세로 기둥 두께 */
const RAIL_THICK = '0.2vw';

// --- 창문 유리 ---
/** 유리 패널 사이 간격 & 난간 사이 간격 */
const WIN_GLASS_GAP = '0.35vw';
/** 유리 패널 모서리 둥글기 */
const WIN_GLASS_RADIUS = '0.15vw';

// --- 사람 실루엣 ---
/** 머리 크기 */
const PERSON_HEAD = '1.2vw';
/** 어깨 반너비 */
const PERSON_SHOULDER = '0.9vw';
/** 몸통 높이 */
const PERSON_BODY = '2.5vw';
/** 머리-몸통 겹침 (음수) */
const PERSON_OVERLAP = '-0.8vw';

// --- 소원 빌기 버튼 ---
/** 버튼 영역 높이 (창문 그리드 사이) */
const WISH_BTN_AREA_H = '4.7vw';
/** 버튼 영역 상하 패딩 */
const WISH_BTN_AREA_PAD = '0.9vw';
/** 버튼 내부 좌우 패딩 */
const WISH_BTN_PAD_X = '1vw';
/** 버튼 내부 상하 패딩 */
const WISH_BTN_PAD_Y = '0.5vw';
/** 버튼 아이콘·텍스트 사이 간격 */
const WISH_BTN_GAP = '0.8vw';
/** 버튼 border-radius */
const WISH_BTN_RADIUS = '0.3vw';
/** 버튼 테두리 두께 */
const WISH_BTN_BORDER = '0.2vw';
/** 버튼 글자·아이콘 크기 */
const WISH_BTN_FONT = '1.4vw';

// --- 캐러셀 슬라이드 ---
/** 캐러셀 슬라이드 0 — 코알라 확대 배율 */
const CAROUSEL_KOALA_SCALE = 2.3;
/** 캐러셀 슬라이드 2 — 카운트다운 확대 배율 */
const CAROUSEL_COUNTDOWN_SCALE = 1.3;
/** 캐러셀 슬라이드 1 — 빌딩 크기 (반응형) */
const CAROUSEL_BUILDING_SIZE = 'h-[55%] w-[60%] md:h-[75%] md:w-[48%]';

// ============================================
// ✏️ 말풍선 크기 설정 — 여기서 수정하세요
// ※ 말풍선은 --h 배율에서 분리됨: scale × 1vw 가 실제 폰트 크기
// ※ 코알라는 부모 scale을 자동 상쇄하므로 빌딩과 동일 값 사용 가능
// ============================================

// 【캐러셀 - 모바일 전용】코알라 + 빌딩 말풍선 크기 (1 = 1vw 기준)
const CAROUSEL_KOALA_BUBBLE_MOBILE = 3.5;
const CAROUSEL_BUILDING_BUBBLE_MOBILE = 3.5;

// 【원경 - 공통】화면 크기별 코알라 + 빌딩 말풍선 크기 (1 = 1vw 기준)
const SCENE_BUBBLE_MOBILE = 3.5;    // 원경 말풍선 비표시(showBubbleOnMobile=false)이므로 실사용 없음
const SCENE_BUBBLE_TABLET = 1.9;    // 태블릿 820px 기준 약 15.6px
const SCENE_BUBBLE_DESKTOP = 1.0;   // 데스크톱 1280px 기준 약 12.8px

// ============================================
// 타입
// ============================================
type WindowBoxProps = {
  isLit?: boolean;
  customBg?: string;
  customFrame?: string;
  customRail?: string;
  /** hover 시 불이 꺼졌다 켜지는 애니메이션 */
  flickerOnHover?: boolean;
  isDimmed?: boolean;
};

type WindowConfig = {
  id: string;
  windowBoxProps?: WindowBoxProps;
  bubble?: ReactNode;
  bubbleStyle?: CSSProperties;
  bubbleVisible?: boolean;
};

// ============================================
// 말풍선 데이터
// ============================================
const TOP_BL_BUBBLES: ReactNode[] = [
  <>불을 끄면 별에게<br />소원을 빌 수 있어 ...</>,
  <>오늘 밤엔 어떤<br />소원을 빌 거야 ...?</>,
  <>별이 들어줄 거야<br />분명히 ...</>,
  <>소원, 빌어봐<br />이루어질지도 몰라 ...</>,
];

const TOP_WINDOWS_BASE: WindowConfig[] = [
  { id: 'top-tl' },
  {
    id: 'top-tr',
    windowBoxProps: { isLit: true },
    bubbleStyle: {
      bottom: '130%',
      left: '25%',
      transform: 'translateX(-50%)',
      zIndex: 100,
    },
  },
  { id: 'top-bl' },
  { id: 'top-br' },
];

/** 특수 창문(좌하단) 배경 그라디언트 */
const SPECIAL_WINDOW_BG = `linear-gradient(to bottom, ${C.specialFrom}, ${C.specialTo})`;

const BOTTOM_WINDOWS: WindowConfig[] = [
  {
    id: 'bottom-tl',
    windowBoxProps: {
      customBg: SPECIAL_WINDOW_BG,
      customFrame: C.specialFrame,
      customRail: C.specialFrame,
      flickerOnHover: true,
    },
  },
  { id: 'bottom-tr' },
  { id: 'bottom-bl' },
  { id: 'bottom-br' },
];

// ============================================
// RailPanel — 창문 난간 패널 1개
// ============================================
function RailPanel({ id, railColor }: { id: string; railColor: string }) {
  return (
    <div className="relative flex-1">
      <div
        className="absolute top-0 right-0 left-0"
        style={{ height: s(RAIL_THICK), background: railColor, transition: `background ${LIGHTS_OFF_DIM_MS}ms ease-out` }}
      />
      <div className="flex h-full w-full justify-evenly">
        {[1, 2, 3].map((i) => (
          <div
            key={`${id}-${i}`}
            style={{ width: s(RAIL_THICK), height: '100%', background: railColor, transition: `background ${LIGHTS_OFF_DIM_MS}ms ease-out` }}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// PersonSilhouette — 켜진 창문 안 사람 실루엣
// ============================================
function PersonSilhouette() {
  return (
    <div className="absolute bottom-0 left-1/4 z-[1] flex -translate-x-1/2 flex-col items-center">
      <div
        className="rounded-full"
        style={{ width: s(PERSON_HEAD), height: s(PERSON_HEAD), background: C.person }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: `${s(PERSON_SHOULDER)} solid transparent`,
          borderRight: `${s(PERSON_SHOULDER)} solid transparent`,
          borderBottom: `${s(PERSON_BODY)} solid ${C.person}`,
          marginTop: s(PERSON_OVERLAP),
        }}
      />
    </div>
  );
}

// ============================================
// WindowBox — 창문 1칸
// ============================================
function WindowBox({ isLit = false, customBg, customFrame, customRail, flickerOnHover = false, isDimmed = false }: WindowBoxProps) {
  const [hovering, setHovering] = useState(false);
  const [off, setOff] = useState(false);

  // off 상태에서만 꺼진 색상 적용 (깜빡임 중에는 원래 색상 유지)
  const dimmedOrOff = isDimmed || off;
  const glassColor = dimmedOrOff ? C.windowBox : (customBg ?? (isLit ? C.windowLitPanel : C.windowBox));
  const railColor = dimmedOrOff ? C.darkBg : (customRail ?? (isLit ? C.windowLit : C.darkBg));
  const frameColor = dimmedOrOff ? C.darkBg : (customFrame ?? (isLit ? C.windowLit : C.darkBg));

  // 모바일/태블릿: 탭 → 깜빡이며 꺼짐, 다시 탭 → 켜짐
  const handleClick = () => {
    if (!flickerOnHover) return;
    if (off) {
      // 꺼진 상태에서 탭 → 즉시 켜짐
      setHovering(false);
      setOff(false);
    } else if (!hovering) {
      // 켜진 상태에서 탭 → 깜빡이며 꺼짐
      setHovering(true);
    }
  };

  return (
    <div
      className="relative box-border h-full w-full"
      style={{
        background: frameColor,
        paddingTop: s(BUILDING_RADIUS),
        ...(isLit && !dimmedOrOff && { boxShadow: SHADOW_LIT }),
        ...(flickerOnHover && { pointerEvents: 'auto', cursor: 'pointer' }),
        transition: `background ${LIGHTS_OFF_DIM_MS}ms ease-out, box-shadow ${LIGHTS_OFF_DIM_MS}ms ease-out`,
      }}
      onMouseEnter={() => { if (flickerOnHover) setHovering(true); }}
      onMouseLeave={() => { if (flickerOnHover) { setHovering(false); setOff(false); } }}
      onClick={handleClick}
    >
      {/* 유리 패널 */}
      <div
        className="absolute inset-0 flex"
        style={{ top: s(BUILDING_RADIUS), gap: s(WIN_GLASS_GAP) }}
      >
        <div className="flex-1" style={{ background: glassColor, borderRadius: s(WIN_GLASS_RADIUS), transition: `background ${LIGHTS_OFF_DIM_MS}ms ease-out` }} />
        <div className="flex-1" style={{ background: glassColor, borderRadius: s(WIN_GLASS_RADIUS), transition: `background ${LIGHTS_OFF_DIM_MS}ms ease-out` }} />
      </div>

      {/* 켜진 창문 사람 실루엣 */}
      {isLit && <PersonSilhouette />}

      {/* 난간 */}
      <div
        className="absolute right-0 bottom-0 left-0 z-[2] flex h-[18%]"
        style={{ gap: s(WIN_GLASS_GAP) }}
      >
        <RailPanel id="rail-left" railColor={railColor} />
        <RailPanel id="rail-right" railColor={railColor} />
      </div>

      {/* 부드러운 깜빡임 오버레이 → 애니메이션 종료 후 실제 꺼진 색상으로 전환 */}
      {flickerOnHover && hovering && !dimmedOrOff && (
        <div
          className="pointer-events-none absolute inset-0 z-[3] [animation:windowFlicker_1.2s_ease-in-out_forwards]"
          style={{ background: C.darkBg }}
          onAnimationEnd={() => setOff(true)}
        />
      )}
    </div>
  );
}

// ============================================
// WindowGrid — 창문 그리드 (2열 × 2행)
// ============================================
function WindowGrid({
  windows,
  showWishForm,
  showBubbleOnMobile = false,
  bubbleScale = 1,
  isDimmed = false,
}: {
  windows: WindowConfig[];
  showWishForm: boolean;
  showBubbleOnMobile?: boolean;
  bubbleScale?: number;
  isDimmed?: boolean;
}) {
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `repeat(2, ${s(WIN_W)})`,
        gridTemplateRows: `repeat(2, ${s(WIN_H)})`,
        gap: `${s(WIN_ROW_GAP)} ${s(WIN_COL_GAP)}`,
      }}
    >
      {windows.map(({ id, windowBoxProps, bubble, bubbleStyle, bubbleVisible }) => (
        <div
          key={id}
          className="relative"
          style={{ width: s(WIN_W), height: s(WIN_H) }}
        >
          <WindowBox {...(windowBoxProps ?? {})} isDimmed={isDimmed} />

          {bubble && (
            <div
              className={`absolute ${showBubbleOnMobile ? '' : 'hidden'} md:block`}
              style={{ ...bubbleStyle, transform: [bubbleStyle?.transform, `scale(${bubbleScale})`].filter(Boolean).join(' '), '--h': '1' } as CSSProperties}
            >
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
export function WishButton({ onClick, preview = false }: { onClick: () => void; preview?: boolean }) {
  const [btnState, setBtnState] = useState<'idle' | 'hover'>('idle');

  return (
    <div
      className="flex w-full items-center justify-center box-content"
      style={{ height: s(WISH_BTN_AREA_H), padding: `${s(WISH_BTN_AREA_PAD)} 0` }}
    >
      {/* rough-border SVG 필터 */}
      <svg className="absolute h-0 w-0">
        <defs>
          <filter id="rough-border">
            <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="5" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => !preview && setBtnState('hover')}
        onMouseLeave={() => !preview && setBtnState('idle')}
        className="relative flex w-full cursor-pointer items-center justify-center border-none transition-[filter] duration-200"
        style={{
          padding: `${s(WISH_BTN_PAD_Y)} ${s(WISH_BTN_PAD_X)}`,
          gap: s(WISH_BTN_GAP),
          background: WISH_BTN_BG,
          borderRadius: s(WISH_BTN_RADIUS),
          filter: btnState === 'hover' ? 'brightness(1.15)' : undefined,
          pointerEvents: 'auto',
        }}
      >
        {/* 스파클 효과 — preview 모드에서 숨김 */}
        {!preview && (
          <>
            <div
              className="pointer-events-none absolute"
              style={{
                top: '-54%', right: '-18%', bottom: '-54%', left: '-18%',
                background: WISH_BTN_FIREWORK_GLOW,
                opacity: btnState === 'hover' ? 0.62 : 0.38,
                animation: 'wishButtonFireworkPulse 4.2s ease-in-out infinite',
                mixBlendMode: 'screen',
                borderRadius: '999px',
                filter: 'blur(0.58vw)',
              }}
            />
            <div
              className="pointer-events-none absolute inset-[-20%]"
              style={{
                background: WISH_BTN_SPARKLE_LAYER_A,
                animation: 'wishButtonSparkleDriftA 2.2s ease-in-out infinite',
                opacity: btnState === 'hover' ? 0.78 : 0.58,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="pointer-events-none absolute inset-[-26%]"
              style={{
                background: WISH_BTN_SPARKLE_LAYER_B,
                animation: 'wishButtonSparkleDriftB 2.9s ease-in-out infinite',
                opacity: btnState === 'hover' ? 0.62 : 0.42,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: s(WISH_BTN_RADIUS),
                boxShadow: WISH_BTN_FIREWORK_OUTER_SHADOW,
                opacity: btnState === 'hover' ? 0.72 : 0.48,
              }}
            />
          </>
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            border: `${s(WISH_BTN_BORDER)} solid #fff`,
            borderRadius: s(WISH_BTN_RADIUS),
            filter: 'url(#rough-border)',
          }}
        />
        <span style={{ fontSize: s(WISH_BTN_FONT), textShadow: SHADOW_WHITE }}>⭐</span>
        <span
          className="whitespace-nowrap font-bold text-black"
          style={{ fontSize: s(WISH_BTN_FONT), letterSpacing: WISH_BTN_LETTER_SPACING, textShadow: SHADOW_WHITE }}
        >
          불 끄고 소원 빌기
        </span>
        <span style={{ fontSize: s(WISH_BTN_FONT), textShadow: SHADOW_WHITE }}>⭐</span>
      </button>
    </div>
  );
}

// ============================================
// HomeHero
// ============================================
export function HomeHero() {
  const navigate = useNavigate();
  const [showWishes, setShowWishes] = useState(false);
  const [koalaBubbleVisible, setKoalaBubbleVisible] = useState(true);
  const {
    isWishModalOpen,
    openWishModal,
    setHomeZoomed,
    isLightsOff,
    setLightsOff,
    isDroppingScene,
    setIsDroppingScene,
    pendingWishSequence,
    setPendingWishSequence,
  } = useUIStore();
  const showWishForm = isWishModalOpen;

  /**
   * 모바일/태블릿: false → 원경(far view), true → 근접(zoomed in)
   * 데스크톱: --scene-s: 1 이므로 zoomed 여부와 무관하게 동일한 시각 결과
   */
  const [zoomed, setZoomed] = useState(false);

  /**
   * 모바일 캐러셀 슬라이드 인덱스
   * 0: 코알라, 1: 빌딩(초기값), 2: 카운트다운
   */
  const [carouselIndex, setCarouselIndex] = useState(1);

  /**
   * 터치 스와이프 감지용
   */
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const [cycleIndex, setCycleIndex] = useState(0);
  const [cycleVisible, setCycleVisible] = useState(true);
  const [carouselBubbleScale, setCarouselBubbleScale] = useState(0.85);
  const [sceneBubbleScale, setSceneBubbleScale] = useState(1.0);
  const [mobileHintVisible, setMobileHintVisible] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isHelpButtonHovered, setIsHelpButtonHovered] = useState(false);

  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileHintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openModalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {                                                                                                                                
    const hasSeen = window.localStorage.getItem(HELP_MODAL_SEEN_KEY);                                                                              
    if (!hasSeen) {                                                                                                                                
      setIsHelpModalOpen(true);                                                                                                                    
    }
  }, []);

  const handleCloseHelpModal = useCallback(() => {                                                                                                 
    window.localStorage.setItem(HELP_MODAL_SEEN_KEY, '1');                                                                                         
    setIsHelpModalOpen(false);                                                                                                                     
  }, []);  
  
  // 캐러셀 슬라이드 이동 or 캐러셀 닫기(zoomed=false) 시 실시간보기 자동 닫기
  useEffect(() => {
    setShowWishes(false);
  }, [carouselIndex, zoomed]);

  // zoomed 상태를 store에 동기화 → 헤더 페이드아웃 제어
  useEffect(() => {
    setHomeZoomed(zoomed);
    return () => setHomeZoomed(false);
  }, [zoomed, setHomeZoomed]);

  const koalaBubbleText = showWishes
      ? '그만 볼래...?'
      : '실시간 소원이 궁금해...?';

  useEffect(() => {
    const updateBubbleScales = () => {
      const width = window.innerWidth;
      if (width >= 768) {
        setZoomed(false);
        setMobileHintVisible(false);
      }
      // 캐러셀은 모바일 전용이므로 고정값 사용
      setCarouselBubbleScale(CAROUSEL_KOALA_BUBBLE_MOBILE);
      // 원경 말풍선 scale — 화면 크기별로 다르게
      if (width < 768) {
        setSceneBubbleScale(SCENE_BUBBLE_MOBILE);
      } else if (width < 1024) {
        setSceneBubbleScale(SCENE_BUBBLE_TABLET);
      } else {
        setSceneBubbleScale(SCENE_BUBBLE_DESKTOP);
      }
    };

    updateBubbleScales();
    window.addEventListener('resize', updateBubbleScales);
    return () => window.removeEventListener('resize', updateBubbleScales);
  }, []);

  useEffect(() => {
    return () => {
      if (toggleTimerRef.current !== null) clearTimeout(toggleTimerRef.current);
      if (cycleTimerRef.current !== null) clearTimeout(cycleTimerRef.current);
      if (mobileHintTimerRef.current !== null) clearTimeout(mobileHintTimerRef.current);
      if (dropStartTimerRef.current !== null) clearTimeout(dropStartTimerRef.current);
      if (openModalTimerRef.current !== null) clearTimeout(openModalTimerRef.current);
    };
  }, []);

  // 외부에서 pendingWishSequence=true 세팅 후 홈으로 진입한 경우 (별 플로팅 버튼 등)
  // 마운트 시점에 예약이 걸려 있으면 불 끄기부터 전체 시퀀스를 처음부터 실행
  useEffect(() => {
    if (!pendingWishSequence) return;
    setPendingWishSequence(false);

    // 불 끄기를 다음 프레임으로 넘겨서 CSS transition이 보이도록 함
    requestAnimationFrame(() => {
      setLightsOff(true);

      dropStartTimerRef.current = setTimeout(() => {
        setIsDroppingScene(true);
      }, LIGHTS_OFF_DIM_MS + LIGHTS_OFF_DROP_DELAY_MS);

      openModalTimerRef.current = setTimeout(() => {
        openWishModal();
      }, LIGHTS_OFF_DIM_MS + LIGHTS_OFF_DROP_DELAY_MS + LIGHTS_OFF_DROP_MS + LIGHTS_OFF_MODAL_DELAY_MS);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLightsOff) {
      if (dropStartTimerRef.current !== null) {
        clearTimeout(dropStartTimerRef.current);
        dropStartTimerRef.current = null;
      }
      if (openModalTimerRef.current !== null) {
        clearTimeout(openModalTimerRef.current);
        openModalTimerRef.current = null;
      }
    }
  }, [isLightsOff]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCycleVisible(false);
      cycleTimerRef.current = setTimeout(() => {
        setCycleIndex((prev) => (prev + 1) % TOP_BL_BUBBLES.length);
        setCycleVisible(true);
      }, BUBBLE_TOGGLE_DELAY_MS);
    }, TOP_BL_BUBBLE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  const topWindows = useMemo<WindowConfig[]>(
      () =>
          TOP_WINDOWS_BASE.map((w) =>
              w.id === 'top-tr'
                  ? {...w, bubble: TOP_BL_BUBBLES[cycleIndex], bubbleVisible: cycleVisible}
                  : w,
          ),
      [cycleIndex, cycleVisible],
  );

  const handleKoalaClick = () => {
    setKoalaBubbleVisible(false);
    toggleTimerRef.current = setTimeout(() => {
      setShowWishes((prev) => !prev);
      setKoalaBubbleVisible(true);
    }, KOALA_BUBBLE_TOGGLE_DELAY_MS);
  };

  const handleWishClick = useCallback(() => {
    if (isLightsOff || isWishModalOpen) return;

    setLightsOff(true);

    dropStartTimerRef.current = setTimeout(() => {
      setIsDroppingScene(true);
    }, LIGHTS_OFF_DIM_MS + LIGHTS_OFF_DROP_DELAY_MS);

    openModalTimerRef.current = setTimeout(() => {
      openWishModal();
    }, LIGHTS_OFF_DIM_MS + LIGHTS_OFF_DROP_DELAY_MS + LIGHTS_OFF_DROP_MS + LIGHTS_OFF_MODAL_DELAY_MS);
  }, [
    isLightsOff,
    isWishModalOpen,
    openWishModal,
    setIsDroppingScene,
    setLightsOff,
  ]);

  /**
   * 원경 클릭 위치에 따라 해당 슬라이드로 이동
   * 좌측 1/3 → 코알라 (0), 중앙 1/3 → 빌딩 (1), 우측 1/3 → 카운트다운 (2)
   */
  const goToEarthHour = useCallback(() => {
    navigate('/earthhour');
  }, [navigate]);

  const handleEarthHourCarouselClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    goToEarthHour();
  }, [goToEarthHour]);

  const handleEarthHourBoardClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();

    if (window.innerWidth < 768) return;
    goToEarthHour();
  }, [goToEarthHour]);

  const handleSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const clickX = (e.clientX / window.innerWidth) * 100;
    let newIndex = 1;

    if (clickX < 33.33) newIndex = 0;
    else if (clickX < 66.66) newIndex = 1;
    else newIndex = 2;

    setCarouselIndex(newIndex);
    setZoomed(true);
    setMobileHintVisible(true);

    if (mobileHintTimerRef.current !== null) clearTimeout(mobileHintTimerRef.current);
    mobileHintTimerRef.current = setTimeout(() => {
      setMobileHintVisible(false);
    }, MOBILE_HINT_SHOW_MS);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStart === null) return;

    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;
    const threshold = 50;

    if (distance > threshold) setCarouselIndex((prev) => (prev + 1) % 3);
    else if (distance < -threshold) setCarouselIndex((prev) => (prev - 1 + 3) % 3);

    setTouchStart(null);
  };

  return (
      <div className="relative h-full w-full">
        <style>{HERO_SCALE_CSS}</style>
        <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100vw',
                  height: '100dvh',
                  zIndex: -1,
                  display: zoomed ? 'none' : 'block',
                  transform: zoomed ? 'scale(1)' : 'scale(var(--scene-s)) translateY(var(--scene-ty))',
                  transformOrigin: '50% 100%',
                  transition: zoomed ? SLIDE_TRANSITION : 'none',
                  pointerEvents: 'none',
                }}
            >
              {/* 빌딩 뒤 글로우 — 불 끄면 페이드아웃 */}
              <div
                  className={`pointer-events-none fixed bottom-0 left-1/2 z-0 will-change-[opacity,transform] ${GLOW_SIZE}`}
                  style={{
                    transform: 'translateX(-50%)',
                    background: GLOW_BG,
                    animation: GLOW_ANIMATION,
                    translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                    filter: isLightsOff ? 'brightness(0)' : 'brightness(1)',
                    transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in, filter ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                  }}
              />
              </div>

        {/* 씬 컨테이너 — Portal로 body 바로 아래 렌더링 */}
        {createPortal(
            <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100vw',
                  height: '100dvh',
                  zIndex: 2,
                  display: zoomed ? 'none' : 'block',
                  transform: zoomed ? 'scale(1)' : 'scale(var(--scene-s)) translateY(var(--scene-ty))',
                  transformOrigin: '50% 100%',
                  transition: zoomed ? SLIDE_TRANSITION : 'none',
                  pointerEvents: 'none',
                }}
            >
              {/* 원경 클릭 → 캐러셀 진입 (데스크톱 숨김) */}
              {!zoomed && (
                  <div
                      className="absolute inset-0 z-[100] cursor-zoom-in md:hidden"
                      onClick={handleSceneClick}
                      style={{pointerEvents: 'auto'}}
                  />
              )}

              {/* 중앙 빌딩 — pointerEvents: auto로 창문 hover/클릭 활성화 */}
              <div
                  className={`fixed bottom-0 left-1/2 ${BUILDING_SIZE}`}
                  style={{
                    transform: 'translateX(-50%)',
                    background: BUILDING_BG,
                    borderRadius: `${s(BUILDING_RADIUS)} ${s(BUILDING_RADIUS)} 0 0`,
                    pointerEvents: 'auto',
                    translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                    transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                  }}
              >
                {/* 빌딩 상단 돌출 블록 */}
                <div
                    className="absolute"
                    style={{
                      ...BUILDING_CAP,
                      borderRadius: `${s(BUILDING_RADIUS)} ${s(BUILDING_RADIUS)} 0 0`,
                      background: C.purpleDark,
                    }}
                />

                {/* 창문 컨테이너 */}
                <div className="absolute top-[10%] left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center">
                  {/* 상단 창문 그리드 */}
                  <WindowGrid
                    windows={topWindows}
                    showWishForm={showWishForm}
                    showBubbleOnMobile={false}
                    bubbleScale={sceneBubbleScale}
                    isDimmed={isLightsOff}
                  />

                  {/* 소원빌기 버튼 */}
                  <WishButton onClick={handleWishClick} />

                  {/* 하단 창문 그리드 */}
                  <WindowGrid
                    windows={BOTTOM_WINDOWS}
                    showWishForm={showWishForm}
                    showBubbleOnMobile={false}
                    bubbleScale={sceneBubbleScale}
                    isDimmed={isLightsOff}
                  />
                </div>
              </div>
            </div>,
            document.body
        )}

        {/* 모바일 캐러셀 (zoomed=true일 때만 표시) */}
        {zoomed && (
            <div
                className="fixed z-[2] md:hidden overflow-hidden"
                style={{
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onClick={() => setZoomed(false)}  // 하늘(빈 영역) 클릭 → 원경 복귀
            >
              {/* 왼쪽 클릭 영역 — 이전 슬라이드 (stopPropagation으로 zoom-out 차단) */}
              <div
                className="pointer-events-none absolute left-1/2 z-[40] text-center text-[3.4vw] font-semibold tracking-[-0.02em] text-white/70 transition-all duration-700 ease-out"
                style={{
                  top: '6vh',
                  textShadow: MOBILE_HINT_TEXT_SHADOW,
                  animation: mobileHintVisible ? 'mobileHintGlow 2.4s ease-in-out infinite' : 'none',
                  opacity: mobileHintVisible ? 1 : 0,
                  transform: `translateX(-50%) translateY(${mobileHintVisible ? '0' : '-0.8vw'})`,
                }}
              >
                {MOBILE_HINT_TEXT}
              </div>
              <div
                className="absolute inset-y-0 left-0 z-[30] w-1/4 cursor-pointer"
                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev - 1 + 3) % 3); }}
              />
              {/* 왼쪽 화살표 — 이동 가능 안내용 (장식) */}
              <ScrollArrow
                direction="left"
                className="pointer-events-none absolute left-[4vw] top-1/2 -translate-y-1/2 z-[29] border-none bg-transparent p-[1vw]"
              />

              {/* 슬라이드 래퍼 */}
              <div
                  className="flex h-full w-full"
                  style={{
                    transform: `translateX(calc(-${carouselIndex} * 100%))`,
                    transition: SLIDE_TRANSITION,
                  }}
              >
                {/* 슬라이드 0: 코알라 */}
                <div className="relative w-full h-full flex-shrink-0 flex items-end justify-start">
                  {/* stopPropagation: 코알라 클릭이 캐러셀 컨테이너(zoom-out)로 버블링되지 않도록 */}
                  <div
                    style={{
                      transform: `scale(${CAROUSEL_KOALA_SCALE})`,
                      transformOrigin: 'bottom left',
                      translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                      transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <KoalaBuilding
                        text={koalaBubbleText}
                        isBubbleVisible={koalaBubbleVisible && !showWishForm}
                        onClick={handleKoalaClick}
                        showBubbleOnMobile={true}
                        bubbleScale={carouselBubbleScale / CAROUSEL_KOALA_SCALE}
                    />
                  </div>
                </div>

                {/* 슬라이드 1: 빌딩 */}
                <div className="relative w-full h-full flex-shrink-0 flex items-end justify-center">
                  {/* 빌딩 글로우 — 불 끄면 페이드아웃 */}
                  <div
                      className={`pointer-events-none absolute bottom-0 left-1/2 z-0 ${GLOW_SIZE}`}
                      style={{
                        transform: 'translateX(-50%)',
                        background: GLOW_BG,
                        animation: GLOW_ANIMATION,
                        translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                        transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                      }}
                  />

                  {/* 빌딩 — stopPropagation: 빌딩 클릭이 zoom-out으로 버블링되지 않도록 */}
                  <div
                      className={`absolute bottom-0 left-1/2 ${CAROUSEL_BUILDING_SIZE}`}
                      style={{
                        transform: 'translateX(-50%)',
                        background: BUILDING_BG,
                        borderRadius: `${s(BUILDING_RADIUS)} ${s(BUILDING_RADIUS)} 0 0`,
                        translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                        transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                      }}
                      onClick={(e) => e.stopPropagation()}
                  >
                    <div
                        className="absolute"
                        style={{
                          ...BUILDING_CAP,
                          borderRadius: `${s(BUILDING_RADIUS)} ${s(BUILDING_RADIUS)} 0 0`,
                          background: C.purpleDark,
                        }}
                    />
                    <div className="absolute top-[10%] left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center">
                      {/* 상단 창문 — 모바일 확대 시 말풍선 크기 */}
                      <WindowGrid
                        windows={topWindows}
                        showWishForm={showWishForm}
                        showBubbleOnMobile={true}
                        bubbleScale={CAROUSEL_BUILDING_BUBBLE_MOBILE}
                        isDimmed={isLightsOff}
                      />

                      {/* 소원빌기 버튼 */}
                      <WishButton onClick={handleWishClick} />

                      {/* 하단 창문 — 모바일 확대 시 말풍선 크기 */}
                      <WindowGrid
                        windows={BOTTOM_WINDOWS}
                        showWishForm={showWishForm}
                        showBubbleOnMobile={true}
                        bubbleScale={CAROUSEL_BUILDING_BUBBLE_MOBILE}
                        isDimmed={isLightsOff}
                      />
                    </div>
                  </div>
                </div>

                {/* 슬라이드 2: 카운트다운 */}
                <div className="relative w-full h-full flex-shrink-0 flex items-end justify-end">
                  {/* stopPropagation: 카운트다운 클릭이 zoom-out으로 버블링되지 않도록 */}
                  <div
                    style={{
                      transform: `scale(${CAROUSEL_COUNTDOWN_SCALE})`,
                      transformOrigin: 'bottom right',
                      translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
                      transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
                    }}
                    onClick={handleEarthHourCarouselClick}
                  >
                    <Countdown mobileCarousel/>
                  </div>
                </div>
              </div>

              {/* 오른쪽 클릭 영역 — 다음 슬라이드 (stopPropagation으로 zoom-out 차단) */}
              <div
                className="absolute inset-y-0 right-0 z-[30] w-1/4 cursor-pointer"
                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev + 1) % 3); }}
              />
              {/* 오른쪽 화살표 — 이동 가능 안내용 (장식) */}
              <ScrollArrow
                direction="right"
                className="pointer-events-none absolute right-[4vw] top-1/2 -translate-y-1/2 z-[29] border-none bg-transparent p-[1vw]"
              />

              {/* Dots 인디케이터 — stopPropagation으로 zoom-out 차단 */}
              <div
                className="absolute bottom-[10vh] left-1/2 z-[50] flex -translate-x-1/2 gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                {[0, 1, 2].map((i) => (
                    <button
                        key={i}
                        type="button"
                        onClick={() => setCarouselIndex(i)}
                        className={`h-2 w-2 rounded-full transition-all ${
                            i === carouselIndex ? 'scale-125 bg-white' : 'bg-white/40'
                        }`}
                    />
                ))}
              </div>

            </div>
        )}

        {/* 원경 코알라 — 씬 외부, 우하단 고정 (모바일에서는 버튼 비활성화, 말풍선 숨김) */}
        {!zoomed && (
            <div className="pointer-events-none md:pointer-events-auto" style={{
              transform: 'scale(var(--koala-s))',
              transformOrigin: 'bottom left',
              position: 'fixed',
              bottom: 0,
              left: 0,
              translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
              transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
            }}>
              <KoalaBuilding
                  text={koalaBubbleText}
                  isBubbleVisible={koalaBubbleVisible && !showWishForm && !showWishes}
                  onClick={handleKoalaClick}
                  showBubbleOnMobile={false}
                  bubbleScale={sceneBubbleScale}
              />
            </div>
        )}

        {/* 카운트다운 — 씬 외부, 우하단 고정 (캐러셀 중 숨김) */}
        {!zoomed && (
          <div
            className="cursor-pointer"
            style={{
              position: 'fixed',
              right: 0,
              bottom: 0,
              translate: isDroppingScene ? FOREGROUND_DROP_TRANSLATE : undefined,
              transition: `translate ${LIGHTS_OFF_DROP_MS}ms ease-in`,
            }}
            onClick={handleEarthHourBoardClick}
          >
            <Countdown layoutMode="flow" />
          </div>
        )}

        {/* 실시간 소원 패널 */}
        {showWishes && (
          <RealtimeWishes
            isDropping={isDroppingScene}
            dropDurationMs={LIGHTS_OFF_DROP_MS}
            dropTranslate={FOREGROUND_DROP_TRANSLATE}
          />
        )}

        {/* 도움말 버튼 — 픽셀아트 원, 화면 우상단 고정 */}
        <button
          type="button"
          className={
            'fixed z-[55] flex aspect-square items-center justify-center cursor-pointer select-none border-none bg-transparent p-0 leading-none ' +
            'top-[4.5vw] right-[4.5vw] w-[11vw] h-[11vw] text-[5vw] ' +
            'md:top-[2.6vw] md:right-[2.6vw] md:w-[6.5vw] md:h-[6.5vw] md:text-[3vw] ' +
            'lg:top-[1.5vw] lg:right-[1.5vw] lg:w-[3.8vw] lg:h-[3.8vw] lg:text-[1.8vw]'
          }
          style={{
            filter: isHelpButtonHovered ? HELP_BUTTON_COLORS.shadowHover : HELP_BUTTON_COLORS.shadow,
          }}
          onMouseEnter={() => setIsHelpButtonHovered(true)}
          onMouseLeave={() => setIsHelpButtonHovered(false)}
          onClick={() => setIsHelpModalOpen(true)}
          aria-label="도움말"
          title="도움말"
        >
          {/* 픽셀아트 원 — 32×32 동심원 격자로 정원 비율과 균일한 외곽선 유지 */}
          <svg
            viewBox="0 0 32 32"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMid meet"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {/* 금색 테두리 */}
            <rect x="11" y="1" width="10" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="8" y="2" width="16" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="7" y="3" width="18" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="6" y="4" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="5" y="5" width="22" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="4" y="6" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="3" y="7" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="8" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="9" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="10" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="11" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="12" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="13" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="14" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="15" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="16" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="17" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="18" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="19" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="1" y="20" width="30" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="21" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="22" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="2" y="23" width="28" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="3" y="24" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="4" y="25" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="5" y="26" width="22" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="6" y="27" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="7" y="28" width="18" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="8" y="29" width="16" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />
            <rect x="11" y="30" width="10" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.borderHover : HELP_BUTTON_COLORS.border} />

            {/* 어두운 내부 채우기 */}
            <rect x="11" y="3" width="10" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="9" y="4" width="14" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="8" y="5" width="16" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="6" y="6" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="6" y="7" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="5" y="8" width="22" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="4" y="9" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="4" y="10" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="11" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="12" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="13" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="14" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="15" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="16" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="17" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="18" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="19" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="3" y="20" width="26" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="4" y="21" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="4" y="22" width="24" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="5" y="23" width="22" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="6" y="24" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="6" y="25" width="20" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="8" y="26" width="16" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="9" y="27" width="14" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
            <rect x="11" y="28" width="10" height="1" fill={isHelpButtonHovered ? HELP_BUTTON_COLORS.fillHover : HELP_BUTTON_COLORS.fill} />
          </svg>
          {/* ? 텍스트 */}
          <span
            className="relative z-10 font-bold font-ui"
            style={{ color: isHelpButtonHovered ? HELP_BUTTON_COLORS.textHover : HELP_BUTTON_COLORS.text }}
          >
            ?
          </span>
        </button>

        {/* ── 도움말 모달 ── */}
        <HelpModal open={isHelpModalOpen} onClose={handleCloseHelpModal} />
      </div>
  );
}
