import { useState, type CSSProperties, type ReactNode } from 'react';
import RealtimeWishes from './RealtimeWishes';
import KoalaBuilding from './KoalaCharacter';
import SpeechBubble from '../../components/common/SpeechBubble';
import WishPage from '../../pages/WishPage';

// ============================================
// 색상 상수 정의
// ============================================
/** 메인 배경색 - 어두운 회색 */
const COLOR_DARK_BG = '#271963';

/** 창/박스 색상 - 더 어두운 색 */
const COLOR_WINDOW_BOX = '#1a1a2e';

/** 보라색 그라데이션 시작색 */
const COLOR_PURPLE_DARK = '#2f295c';

/** 보라색 그라데이션 끝색 */
const COLOR_PURPLE_LIGHT = '#4f4a93';

/** 창 색상 - 밝은 보라색 */
const COLOR_WINDOW_LIGHT = '#9C8FAF';

/** 켜진 창문 배경색 - 따뜻한 앰버색 */
const COLOR_WINDOW_LIT = '#bf9568';

/** 켜진 창문 내부 패널 색상 */
const COLOR_WINDOW_LIT_PANEL = '#d1b593';

/** 사람 실루엣 색상 - 어두운 색 */
const COLOR_PERSON = '#3c3843';

// ============================================
// 간격 상수 정의
// ============================================

/** 중간 간격 */
const SPACING_MEDIUM = '0.35vw';


/** 모서리 둥글기 */
const BORDER_RADIUS = '0.15vw';

/** 난간 선 굵기 */
const RAIL_THICKNESS = '0.2vw';

// ============================================
// 버튼 텍스트 그라데이션 색상 (4색)
// ============================================
const COLOR_GRADIENT_1 = '#7e68df';   // 빨강
const COLOR_GRADIENT_2 = '#b8faae';   // 노랑
const COLOR_GRADIENT_3 = '#ff7c7c';   // 초록
const COLOR_GRADIENT_4 = '#fff2a1';   // 파랑

// ============================================
// 특수 창문 (1열 3행) 그라데이션 색상
// ============================================
const COLOR_SPECIAL_WINDOW_FROM = '#b6aea2';  // 패널 그라데이션 시작색
const COLOR_SPECIAL_WINDOW_TO = '#545161';    // 패널 그라데이션 끝색
const COLOR_SPECIAL_FRAME = '#504436';        // 프레임(외곽) 배경색

// ============================================
// RailPanel 컴포넌트 (WindowBox 내부 난간 패널 1개)
// ============================================
function RailPanel({ id, railColor }: { id: string; railColor: string }) {
  return (
    <div style={{ flex: 1, position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: RAIL_THICKNESS, background: railColor }} />
      <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'space-evenly' }}>
        {[1, 2, 3].map((i) => (
          <div
            key={`${id}-${i}`}
            style={{ width: RAIL_THICKNESS, height: '100%', background: railColor }}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// WindowBox 컴포넌트
// ============================================
/**
 * 창문 박스 컴포넌트
 *
 * 3개 레이어로 구성 (아래에서 위로):
 * 1. 유리 레이어 — 좌/우 유리 패널 2개 (가장 뒤)
 * 2. 사람 레이어 — 실루엣 (isLit일 때만)
 * 3. 난간 레이어 — 좌/우 난간 바 3개씩 (가장 앞, 사람을 가림)
 *
 *
 * @param isLit       - true면 켜진 창문 (앰버색 + 사람 실루엣)
 * @param customBg    - 내부 패널(유리) 색상/그라데이션 오버라이드
 * @param customFrame - 프레임(외곽) 배경색 오버라이드
 * @param customRail  - 난간 색상 오버라이드
 */
function WindowBox({ isLit = false, customBg, customFrame, customRail }: {
  isLit?: boolean;
  customBg?: string;      // 내부 패널(유리) 색상/그라데이션
  customFrame?: string;   // 프레임(외곽) 배경색
  customRail?: string;    // 난간 색상
}) {
  // custom 값이 있으면 우선 적용
  const glassColor = customBg ?? (isLit ? COLOR_WINDOW_LIT_PANEL : COLOR_WINDOW_BOX);
  const railColor = customRail ?? (isLit ? COLOR_WINDOW_LIT : COLOR_DARK_BG);
  const frameBg = customFrame ?? (isLit ? COLOR_WINDOW_LIT : COLOR_DARK_BG);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: frameBg,
        position: 'relative',          // 모든 레이어의 기준점
        paddingTop: '1vh',
        boxSizing: 'border-box',
        ...(isLit && {
          boxShadow: '0 0 0.4vw 0.15vw rgba(236, 196, 151, 0.5), 0 0 2vw 0.7vw rgba(236, 196, 151, 0.2)',  // 노란 빛 glow
        }),
      }}
    >
      {/* ===== 레이어 1: 유리 영역 (좌/우 패널) ===== */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          top: '1vh',                    // paddingTop과 동일
          display: 'flex',
          gap: SPACING_MEDIUM,
        }}
      >
        {/* 왼쪽 유리 */}
        <div style={{ flex: 1, background: glassColor, borderRadius: BORDER_RADIUS }} />
        {/* 오른쪽 유리 */}
        <div style={{ flex: 1, background: glassColor, borderRadius: BORDER_RADIUS }} />
      </div>

      {/* ===== 레이어 2: 사람 실루엣 (isLit일 때만) ===== */}
      {isLit && (
        <div
          style={{
            position: 'absolute',
            bottom: '0%',               // 난간(18%) 영역과 일부만 겹침 → 난간이 하반신 일부만 가림
            left: '25%',                 // 왼쪽 유리 패널의 중앙 부근
            transform: 'translateX(-50%)',
            zIndex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* 머리 */}
          <div
            style={{
              width: '1.2vw',
              height: '1.2vw',
              background: COLOR_PERSON,
              borderRadius: '50%',
            }}
          />
          {/* 몸통 (삼각형) */}
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: '0.9vw solid transparent',
              borderRight: '0.9vw solid transparent',
              borderBottom: `2.5vw solid ${COLOR_PERSON}`,
              marginTop: '-0.8vw',
            }}
          />
        </div>
      )}

      {/* ===== 레이어 3: 난간 — 좌/우 패널 각 3개 세로 선 (사람 앞에 겹쳐서 비침) ===== */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '18%',
          zIndex: 2,
          display: 'flex',
          gap: SPACING_MEDIUM,
        }}
      >
        <RailPanel id="rail-l" railColor={railColor} />
        <RailPanel id="rail-r" railColor={railColor} />
      </div>
    </div>
  );
}

/**
 * 야경 배경에 표시될 빌딩의 속성을 정의하는 타입
 */
type BuildingData = {
    left?: string;          // 빌딩의 좌측 위치 (percentage)
    right?: string;         // 빌딩의 우측 위치 (percentage)
    width: string;          // 빌딩의 너비
    height: string;         // 빌딩의 높이
    color: string;          // 빌딩의 색상 (hex color 또는 gradient)

    windows?: {             // 빌딩의 창(윈도우) 설정
        cols: number;       // 열 개수 (가로)
        rows: number;       // 행 개수 (세로)
        size: number;       // 각 창의 크기 (px)
        gap: number;        // 창들 사이의 간격 (px)
        color: string;      // 창의 색상
        top: number;        // 창 그룹의 상단 위치 (px)
        left: number;       // 창 그룹의 좌측 위치 (px)
    };
    topBlock?: {            // 빌딩 위의 추가 블록 (지붕 같은 추가 구조)
        width: string;      // 상단 블록의 너비
        height: string;     // 상단 블록의 높이
        offsetX: string;    // 상단 블록의 좌측 오프셋
    };
};

/**
 * 홈페이지 정중앙에 표시될 메인 빌딩 데이터 (반응형)
 * 보라색 그라데이션과 조명 창들로 표현된 야경 빌딩
 */
const singleBuilding: BuildingData = {
    width: '25%',           // 화면 너비의 25%
    height: '70%',          // 화면 높이의 n%
    color: `linear-gradient(to bottom, ${COLOR_PURPLE_DARK}, ${COLOR_PURPLE_LIGHT})`, // 상하 그라데이션
    windows: {
        cols: 4,            // 가로 4개 열
        rows: 6,            // 세로 6개 행
        size: 20,           // 각 창의 크기 20px
        gap: 12,            // 창 사이 간격 12px (SPACING_WINDOW)
        color: COLOR_WINDOW_LIGHT, // 창 색상: 밝은 보라색
        top: 30,            // 창 시작 위치 (상단에서 30px)
        left: 30,           // 창 시작 위치 (좌측에서 30px)
    },
    topBlock: {
        width: '80%',       // 상단 블록 너비 80%
        height: '4%',       // 상단 블록 높이 3% (백분율 사용)
        offsetX: '10%',     // 중앙 정렬을 위한 10% 오프셋
    },
};

function Building({ data, children }: { data: BuildingData; children?: ReactNode }) {
    return (
        <div
            style={{
                position: 'fixed',            // viewport를 기준으로 배치 (배경과 정렬)
                left: '50%',                  // 화면 중앙 (가로)
                bottom: 0,                    // 바닥에 닿음
                transform: 'translateX(-50%)', // 수평 중앙 정렬만
                width: data.width,            // 빌딩 너비
                height: data.height,          // 빌딩 높이 (singleBuilding에서 설정)
                background: data.color,       // 빌딩 색상
                borderRadius: '0.2vw 0.2vw 0 0', // 상단 모서리 둥글게
            }}
        >
            {/* 빌딩 상단 블록 렌더링 (있을 경우만) */}
            {data.topBlock && (
                <div
                    style={{
                        position: 'absolute',
                        top: `-${data.topBlock.height}`,  // 빌딩 위쪽에 배치
                        left: data.topBlock.offsetX,
                        width: data.topBlock.width,
                        height: data.topBlock.height,
                        borderRadius: '0.2vw 0.2vw 0 0',
                        background: COLOR_PURPLE_DARK,
                    }}
                />
            )}
            {children}
        </div>
    );
}

// ============================================
// 창문 배치 설정
// ============================================
/** 창문 하나의 크기 (vw 기준) */
const WINDOW_WIDTH = '8vw';
const WINDOW_HEIGHT = '9.5vh';

const WINDOW_COLS = 2;           // 열 개수
const WINDOW_GAP_X = '3vw';     // 열 사이 가로 간격
const WINDOW_GAP_Y = '7.5vh';   // 행 사이 세로 간격
const WINDOW_TOP_START = '10%';  // 첫 번째 행의 상단 시작 위치

/** 오늘까지 접수된 소원 총 개수 (추후 API로 교체) */
const TOTAL_WISH_COUNT = 0;

// ============================================
// 창문 데이터 타입 & 정의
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
            customBg: `linear-gradient(to bottom, ${COLOR_SPECIAL_WINDOW_FROM}, ${COLOR_SPECIAL_WINDOW_TO})`,
            customFrame: COLOR_SPECIAL_FRAME,
            customRail: COLOR_SPECIAL_FRAME,
        },
    },
    { id: 'bot-tr' },
    { id: 'bot-bl' },
    { id: 'bot-br' },
];

/**
 * 홈페이지의 히어로 섹션
 * 화면 정중앙에 건물과 8개의 창문(2열 × 4행), 중간 버튼을 렌더링
 * 구조: 상단 창문 4개 → "불 끄고 소원 빌기" 버튼 → 하단 창문 4개
 */
/** 말풍선 퇴장 애니메이션 시간 (SpeechBubble의 BUBBLE_APPEAR_DURATION과 동일) */
const BUBBLE_TOGGLE_DELAY_MS = 350;

export default function HomeHero() {
    const [showWishes, setShowWishes] = useState(false);
    const [showWishForm, setShowWishForm] = useState(false);
    const [koalaBubbleVisible, setKoalaBubbleVisible] = useState(true);
    const [koalaBubbleText, setKoalaBubbleText] = useState('실시간 소원이 궁금해...?');

    const handleKoalaClick = () => {
        setKoalaBubbleVisible(false);
        setTimeout(() => {
            setShowWishes(prev => {
                const next = !prev;
                setKoalaBubbleText(next ? '그만 볼래...?' : '실시간 소원이 궁금해...?');
                setKoalaBubbleVisible(true);
                return next;
            });
        }, BUBBLE_TOGGLE_DELAY_MS);
    };

    return (
        <div
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
            }}
        >
            <Building data={singleBuilding}>
                {/* 자글자글 테두리 효과를 위한 SVG 필터 정의 (화면에 표시되지 않음) */}
                <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                    <defs>
                        <filter id="rough-border">
                            {/* 노이즈 생성 */}
                            <feTurbulence
                                type="fractalNoise"
                                baseFrequency="0.065"
                                numOctaves="3"
                                seed="5"
                                result="noise"
                            />
                            {/* 노이즈로 외곽선을 비틀어 자글자글하게 */}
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

                {/* ========== 창문 + 버튼 전체 컨테이너 ========== */}
                <div
                    style={{
                        position: 'absolute',              // 빌딩 내부 기준 배치
                        top: WINDOW_TOP_START,             // 빌딩 상단에서 30% 위치
                        left: '50%',                       // 빌딩 중앙 기준
                        transform: 'translateX(-50%)',     // 수평 중앙 정렬
                        display: 'flex',
                        flexDirection: 'column',           // 세로 배치: 상단창문 → 버튼 → 하단창문
                        alignItems: 'center',
                        gap: '0',                          // 간격 없음 - 버튼이 gap 자리를 차지
                        zIndex: 2,
                    }}
                >
                    {/* 상단 창문 4개 (2열 × 2행) */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${WINDOW_COLS}, ${WINDOW_WIDTH})`,
                            gridTemplateRows: `repeat(2, ${WINDOW_HEIGHT})`,
                            gap: `${WINDOW_GAP_Y} ${WINDOW_GAP_X}`,
                        }}
                    >
                        {TOP_WINDOWS.map(({ id, windowBoxProps, bubble, bubbleStyle }) => (
                            <div
                                key={id}
                                style={{ position: 'relative', width: WINDOW_WIDTH, height: WINDOW_HEIGHT }}
                            >
                                <WindowBox {...(windowBoxProps ?? {})} />
                                {bubble && (
                                    <div style={{ position: 'absolute', ...bubbleStyle }}>
                                        <SpeechBubble text={bubble} isVisible={!showWishForm} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* ========== "불 끄고 소원 빌기" 버튼 래퍼 (WINDOW_GAP_Y 높이 유지) ========== */}
                    <div
                        style={{
                            width: '100%',
                            height: WINDOW_GAP_Y,                      // 행 간격과 동일한 높이 확보
                            display: 'flex',
                            alignItems: 'center',                      // 버튼을 세로 중앙 정렬
                            justifyContent: 'center',
                            padding: '1.5vh 0',                        // 버튼 위아래 여백
                            boxSizing: 'content-box',                  // padding이 height에 추가되도록
                        }}
                    >
                    <button
                        type="button"
                        onClick={() => setShowWishForm(true)}
                        style={{
                            position: 'relative',                      // 테두리 레이어 기준점
                            width: '100%',                             // 창문 그리드 전체 너비
                            padding: '0.8vh 1vw',                      // 내부 여백 (버튼 자연스러운 높이)
                            background: `linear-gradient(90deg, ${COLOR_GRADIENT_1}, ${COLOR_GRADIENT_2}, ${COLOR_GRADIENT_3}, ${COLOR_GRADIENT_4})`, // 4색 그라데이션 배경
                            border: 'none',                            // 버튼 자체 테두리 제거
                            borderRadius: '0.3vw',                     // 모서리 둥글기
                            cursor: 'pointer',                         // 포인터 커서
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.8vw',                              // 별 아이콘과 텍스트 사이 간격
                        }}
                    >
                        {/* 자글자글 테두리 전용 레이어 - 내용물과 분리하여 필터만 적용 */}
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,                              // 버튼 전체를 덮음
                                border: '0.2vw solid rgba(255, 255, 255)',
                                borderRadius: '0.3vw',
                                filter: 'url(#rough-border)',          // 테두리에만 자글자글 필터
                                pointerEvents: 'none',                 // 클릭 이벤트 통과
                            }}
                        />

                        {/* 왼쪽 별 (나중에 SVG로 교체 예정) */}
                        <span style={{
                            fontSize: '1.4vw',
                            textShadow: '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff',
                        }}>⭐</span>

                        {/* 버튼 텍스트 */}
                        <span
                            style={{
                                fontSize: '1.4vw',
                                fontWeight: 700,
                                color: '#000000',                      // 블랙 텍스트
                                letterSpacing: '-0.05vw',
                                whiteSpace: 'nowrap',                  // 줄바꿈 방지
                                textShadow: '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff', // 하얀 테두리
                            }}
                        >
                            불 끄고 소원 빌기
                        </span>

                        {/* 오른쪽 별 (나중에 SVG로 교체 예정) */}
                        <span style={{
                            fontSize: '1.4vw',
                            textShadow: '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff',
                        }}>⭐</span>
                    </button>
                    </div>

                    {/* 하단 창문 4개 (2열 × 2행) */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${WINDOW_COLS}, ${WINDOW_WIDTH})`,
                            gridTemplateRows: `repeat(2, ${WINDOW_HEIGHT})`,
                            gap: `${WINDOW_GAP_Y} ${WINDOW_GAP_X}`,
                        }}
                    >
                        {BOTTOM_WINDOWS.map(({ id, windowBoxProps }) => (
                            <div
                                key={id}
                                style={{ width: WINDOW_WIDTH, height: WINDOW_HEIGHT }}
                            >
                                <WindowBox {...(windowBoxProps ?? {})} />
                            </div>
                        ))}
                    </div>
                </div>
            </Building>
            <KoalaBuilding text={koalaBubbleText} isBubbleVisible={koalaBubbleVisible && !showWishForm} onClick={handleKoalaClick} />
            {showWishes && <RealtimeWishes />}
            {showWishForm && <WishPage onClose={() => setShowWishForm(false)} />}
        </div>
    );
}
