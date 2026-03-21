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
import Countdown from '../../components/common/Countdown';

// ============================================
// 상수
// ============================================

/** 창문 말풍선 — 퇴장 후 다음 등장까지 추가 공백 시간 (ms) */
const BUBBLE_PAUSE_MS = 1000;

/** 코알라 말풍선 — 애니메이션 duration (KoalaCharacter의 durationMs와 동일하게 유지) */
const KOALA_BUBBLE_DURATION_MS = 300;
/** 코알라 말풍선 — 퇴장 후 텍스트 교체까지 기다리는 시간 (ms) */
const KOALA_BUBBLE_TOGGLE_DELAY_MS = KOALA_BUBBLE_DURATION_MS + 50;

/** 소원 빌기 버튼에 연결할 이벤트 ID */
const WISH_EVENT_ID = 1;

/** top-tr 창문의 순환 주기 (ms) */
const TOP_BL_BUBBLE_INTERVAL_MS = 5000;

/** 말풍선 퇴장 → 텍스트 교체까지 대기 (ms) */
const BUBBLE_TOGGLE_DELAY_MS = SPEECH_BUBBLE_DURATION_MS + BUBBLE_PAUSE_MS;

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

// ============================================
// 반응형 스케일 — 모바일 퍼스트
// --h : 창문 등 내부 요소 vw 기반 배율
//       모바일 60%/25%=2.4 / 태블릿 38%/25%=1.52 / 데스크톱 1
// --scene-s : 원경(far view) 씬 스케일 (zoomed=false 일 때만 사용)
// ============================================
const HERO_SCALE_CSS = `
  :root { --h: 3.2; --scene-s: 0.5; }
  @media (min-width: 768px) { :root { --h: 1.9; --scene-s: 0.55; } }
  @media (min-width: 1024px) { :root { --h: 1; --scene-s: 1; } }
  @keyframes buildingGlowPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }
`;

/** calc(vw값 * --h) 헬퍼 */
const s = (v: string) => `calc(${v} * var(--h))`;

// ============================================
// 타입
// ============================================
type WindowBoxProps = {
  isLit?: boolean;
  customBg?: string;
  customFrame?: string;
  customRail?: string;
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

const BOTTOM_WINDOWS: WindowConfig[] = [
  {
    id: 'bottom-tl',
    windowBoxProps: {
      customBg: `linear-gradient(to bottom, ${C.specialFrom}, ${C.specialTo})`,
      customFrame: C.specialFrame,
      customRail: C.specialFrame,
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
        style={{ height: s('0.2vw'), background: railColor }}
      />
      <div className="flex h-full w-full justify-evenly">
        {[1, 2, 3].map((i) => (
          <div
            key={`${id}-${i}`}
            style={{ width: s('0.2vw'), height: '100%', background: railColor }}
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
        style={{ width: s('1.2vw'), height: s('1.2vw'), background: C.person }}
      />
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: `${s('0.9vw')} solid transparent`,
          borderRight: `${s('0.9vw')} solid transparent`,
          borderBottom: `${s('2.5vw')} solid ${C.person}`,
          marginTop: s('-0.8vw'),
        }}
      />
    </div>
  );
}

// ============================================
// WindowBox — 창문 1칸
// ============================================
function WindowBox({ isLit = false, customBg, customFrame, customRail }: WindowBoxProps) {
  const glassColor = customBg ?? (isLit ? C.windowLitPanel : C.windowBox);
  const railColor = customRail ?? (isLit ? C.windowLit : C.darkBg);
  const frameColor = customFrame ?? (isLit ? C.windowLit : C.darkBg);

  return (
    <div
      className="relative box-border h-full w-full"
      style={{
        background: frameColor,
        paddingTop: s('0.6vw'),
        ...(isLit && { boxShadow: SHADOW_LIT }),
      }}
    >
      {/* 유리 패널 */}
      <div
        className="absolute inset-0 flex"
        style={{ top: s('0.6vw'), gap: s('0.35vw') }}
      >
        <div className="flex-1" style={{ background: glassColor, borderRadius: s('0.15vw') }} />
        <div className="flex-1" style={{ background: glassColor, borderRadius: s('0.15vw') }} />
      </div>

      {/* 켜진 창문 사람 실루엣 */}
      {isLit && <PersonSilhouette />}

      {/* 난간 */}
      <div
        className="absolute right-0 bottom-0 left-0 z-[2] flex h-[18%]"
        style={{ gap: s('0.35vw') }}
      >
        <RailPanel id="rail-left" railColor={railColor} />
        <RailPanel id="rail-right" railColor={railColor} />
      </div>
    </div>
  );
}

// ============================================
// WindowGrid — 창문 그리드 (2열 × 2행)
// ============================================
function WindowGrid({ windows, showWishForm }: { windows: WindowConfig[]; showWishForm: boolean }) {
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `repeat(2, ${s('8vw')})`,
        gridTemplateRows: `repeat(2, ${s('5.9vw')})`,
        gap: `${s('4.7vw')} ${s('3vw')}`,
      }}
    >
      {windows.map(({ id, windowBoxProps, bubble, bubbleStyle, bubbleVisible }) => (
        <div
          key={id}
          className="relative"
          style={{ width: s('8vw'), height: s('5.9vw') }}
        >
          <WindowBox {...(windowBoxProps ?? {})} />

          {bubble && (
            <div className="absolute" style={bubbleStyle}>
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
function WishButton({ onClick }: { onClick: () => void }) {
  const [btnState, setBtnState] = useState<'idle' | 'hover'>('idle');

  return (
    <div
      className="flex w-full items-center justify-center box-content"
      style={{ height: s('4.7vw'), padding: `${s('0.9vw')} 0` }}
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
        onMouseEnter={() => setBtnState('hover')}
        onMouseLeave={() => setBtnState('idle')}
        className="relative flex w-full cursor-pointer items-center justify-center border-none transition-[filter] duration-200"
        style={{
          padding: `${s('0.5vw')} ${s('1vw')}`,
          gap: s('0.8vw'),
          background: 'linear-gradient(90deg, #7e68df, #b8faae, #ff7c7c, #fff2a1)',
          borderRadius: s('0.3vw'),
          filter: btnState === 'hover' ? 'brightness(1.15)' : undefined,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            border: `${s('0.2vw')} solid #fff`,
            borderRadius: s('0.3vw'),
            filter: 'url(#rough-border)',
          }}
        />
        <span style={{ fontSize: s('1.4vw'), textShadow: SHADOW_WHITE }}>⭐</span>
        <span
          className="whitespace-nowrap font-bold text-black"
          style={{ fontSize: s('1.4vw'), letterSpacing: '-0.05vw', textShadow: SHADOW_WHITE }}
        >
          불 끄고 소원 빌기
        </span>
        <span style={{ fontSize: s('1.4vw'), textShadow: SHADOW_WHITE }}>⭐</span>
      </button>
    </div>
  );
}

// ============================================
// HomeHero
// ============================================
export default function HomeHero() {
  const [showWishes, setShowWishes] = useState(false);
  const [koalaBubbleVisible, setKoalaBubbleVisible] = useState(true);
  const { isWishModalOpen, openWishModal } = useUIStore();
  const showWishForm = isWishModalOpen;

  /**
   * 모바일/태블릿: false → 원경(far view), true → 근접(zoomed in)
   * 데스크톱: --scene-s: 1 이므로 zoomed 여부와 무관하게 동일한 시각 결과
   */
  const [zoomed, setZoomed] = useState(false);

  const [cycleIndex, setCycleIndex] = useState(0);
  const [cycleVisible, setCycleVisible] = useState(true);

  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const koalaBubbleText = showWishes
    ? '그만 볼래...?'
    : '실시간 소원이 궁금해...?';

  useEffect(() => {
    return () => {
      if (toggleTimerRef.current !== null) clearTimeout(toggleTimerRef.current);
      if (cycleTimerRef.current !== null) clearTimeout(cycleTimerRef.current);
    };
  }, []);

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
          ? { ...w, bubble: TOP_BL_BUBBLES[cycleIndex], bubbleVisible: cycleVisible }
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

  return (
    <div className="relative h-full w-full">
      <style>{HERO_SCALE_CSS}</style>

      {/* 씬 컨테이너 — 건물 + 글로우 + 코알라
          uniform scale로 원경/근접 전환. 건물 비율(가로세로)은 항상 동일.
          transform-origin: 50% 100% → 하단 중앙 기준으로 축소/확대
          → 건물이 하단에 유지되고, 원경 시 상단에 밤하늘 공간 확보 */}
      <div
        className="fixed inset-0 z-[2]"
        style={{
          transform: zoomed ? 'scale(1)' : 'scale(var(--scene-s))',
          transformOrigin: '50% 100%',
          transition: zoomed ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
        }}
      >
        {/* 원경 상태일 때 씬 클릭 → 확대 (데스크톱에서는 숨김) */}
        {!zoomed && (
          <div
            className="absolute inset-0 z-[100] cursor-zoom-in lg:hidden"
            onClick={() => setZoomed(true)}
          />
        )}

        {/* 빌딩 뒤 은은한 빛 */}
        <div
          className="pointer-events-none fixed bottom-0 left-1/2 z-0 h-[90%] w-[55%] will-change-[opacity,transform]"
          style={{
            transform: 'translateX(-50%)',
            background: `radial-gradient(ellipse 60% 100% at 50% 100%, ${C.glowInner} 20%, ${C.glowOuter} 35%, transparent 100%)`,
            animation: 'buildingGlowPulse 3s ease-in-out infinite',
          }}
        />

        {/* 중앙 빌딩 — 비율은 항상 동일, 원경/근접은 씬 scale로만 처리 */}
        <div
          className="fixed bottom-0 left-1/2 h-[80%] w-[80%] md:h-[75%] md:w-[48%] lg:h-[70%] lg:w-[25%]"
          style={{
            transform: 'translateX(-50%)',
            background: `linear-gradient(to bottom, ${C.purpleDark}, ${C.purpleLight})`,
            borderRadius: `${s('0.2vw')} ${s('0.2vw')} 0 0`,
          }}
        >
          {/* 빌딩 상단 돌출 블록 */}
          <div
            className="absolute"
            style={{
              top: '-4%',
              left: '10%',
              width: '80%',
              height: '4%',
              borderRadius: `${s('0.2vw')} ${s('0.2vw')} 0 0`,
              background: C.purpleDark,
            }}
          />

          {/* 창문 컨테이너 */}
          <div className="absolute top-[10%] left-1/2 z-[2] flex -translate-x-1/2 flex-col items-center">
            <WindowGrid windows={topWindows} showWishForm={showWishForm} />
            <WishButton onClick={() => openWishModal(WISH_EVENT_ID)} />
            <WindowGrid windows={BOTTOM_WINDOWS} showWishForm={showWishForm} />
          </div>
        </div>

        {/* 코알라 캐릭터 — 씬 내부에서 함께 축소 */}
        <KoalaBuilding
          text={koalaBubbleText}
          isBubbleVisible={koalaBubbleVisible && !showWishForm}
          onClick={handleKoalaClick}
        />
      </div>

      {/* 카운트다운 — 씬 외부, 항상 원래 크기로 우하단 고정 */}
      <Countdown />

      {/* 실시간 소원 패널 */}
      {showWishes && <RealtimeWishes />}
    </div>
  );
}
