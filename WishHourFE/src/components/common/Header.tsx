import { memo, type CSSProperties } from 'react';
import { useUIStore } from '../../stores/uiStore';

// ============================================
// 디자인 토큰
// ============================================
/**
 * 컴포넌트 전반에서 사용하는 디자인 값을 한곳에 모아둔 토큰 객체
 * 색상 / 간격 / 크기 / 타이포그래피 값을 구조적으로 관리한다.
 */
const TOKENS = {
    color: {
        icon: '#f7d9a7',
        title: 'inherit',
        transparent: 'transparent',
    },
    spacing: {
        headerPadding: '1.5vw 1.5vw',
    },
    typography: {
        titleFontSize: '6vw',
        titleLetterSpacing: '0.2vw',
        titleFontWeight: 300,
    },
    size: {
        hamburgerWidth: '2vw',
        hamburgerHeight: '2vw',
        lineThickness: '0.28vw',
        lineGap: '0.4vw',
        lineRadius: '1vw',
    },
    position: {
        titleTop: '2.5vh',
        menuTop: '1.5vw',
        menuLeft: '1.5vw',
    },
    zIndex: {
        header: 60,
    },
} as const;

// ============================================
// 햄버거 라인 배치값
// ============================================
/**
 * 각 라인의 길이와 좌측 시작 위치를 정의한다.
 * width와 left를 따로 관리해 라인 길이 차이를 자연스럽게 만든다.
 */
const HAMBURGER_LINE_LAYOUT = {
    top: {
        top: '0',
        left: '0%',
        width: '100%',
    },
    middle: {
        top: `calc(${TOKENS.size.lineThickness} + ${TOKENS.size.lineGap})`,
        left: '15%',
        width: '100%',
    },
    bottom: {
        top: `calc((${TOKENS.size.lineThickness} * 2) + (${TOKENS.size.lineGap} * 2))`,
        left: '5%',
        width: '100%',
    },
} as const;

// ============================================
// 정적 스타일
// ============================================
/**
 * 상태 변화와 관계없이 고정으로 사용되는 스타일들
 * JSX 내부 인라인 스타일 난립을 막기 위해 별도 객체로 분리한다.
 */
const styles = {
    header: {
        position: 'relative',
        zIndex: TOKENS.zIndex.header,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: TOKENS.spacing.headerPadding,
    } satisfies CSSProperties,

    menuButton: {
        background: TOKENS.color.transparent,
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        width: TOKENS.size.hamburgerWidth,
        height: TOKENS.size.hamburgerHeight,
        position: 'fixed',
        top: TOKENS.position.menuTop,
        left: TOKENS.position.menuLeft,
        zIndex: TOKENS.zIndex.header,
    } satisfies CSSProperties,

    title: {
        position: 'fixed',
        top: TOKENS.position.titleTop,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: TOKENS.typography.titleFontSize,
        letterSpacing: TOKENS.typography.titleLetterSpacing,
        fontWeight: TOKENS.typography.titleFontWeight,
        color: TOKENS.color.title,
    } satisfies CSSProperties,

    hamburgerLineBase: {
        position: 'absolute',
        height: TOKENS.size.lineThickness,
        background: TOKENS.color.icon,
        borderRadius: TOKENS.size.lineRadius,
    } satisfies CSSProperties,
} as const;

// ============================================
// 동적 스타일 생성 함수
// ============================================
/**
 * 햄버거 아이콘의 각 선 스타일을 생성한다.
 * 공통 스타일은 base에서 가져오고, 위치/길이만 개별적으로 주입한다.
 */
function getHamburgerLineStyle(
    top: string,
    left: string,
    width: string,
): CSSProperties {
    return {
        ...styles.hamburgerLineBase,
        top,
        left,
        width,
    };
}

function getTitleStyle(showTitle: boolean): CSSProperties {
    return {
        ...styles.title,
        opacity: showTitle ? 1 : 0,
        visibility: showTitle ? 'visible' : 'hidden',
        willChange: 'opacity',
    };
}

/**
 * 헤더 컴포넌트
 * 페이지 상단에 위치하며 좌측 메뉴 버튼과 중앙 프로젝트 타이틀을 표시한다.
 *
 * 구성:
 * 1. 좌측 햄버거 메뉴 버튼
 * 2. 화면 상단 중앙에 고정되는 프로젝트 제목
 */
type HeaderProps = {
    showTitle?: boolean;
    titleOpacity?: number;
};

// EarthHourPage가 1초마다 리렌더될 때 Header까지 따라 렌더되는 것을 막음
const Header = memo(function Header({
    showTitle = true,
    titleOpacity = 1,
}: HeaderProps) {
    /**
     * 전역 UI 스토어에서 메뉴 토글 함수를 가져온다.
     * 버튼 클릭 시 사이드 메뉴 열기/닫기를 전환한다.
     */
    const toggleMenu = useUIStore((state) => state.toggleMenu);

    return (
        <header style={styles.header}>
            {/* 메뉴 토글 버튼 */}
            <button
                type="button"
                onClick={toggleMenu}
                aria-label="메뉴 열기"
                style={styles.menuButton}
            >
                {/* 위 선 */}
                <div
                    style={getHamburgerLineStyle(
                        HAMBURGER_LINE_LAYOUT.top.top,
                        HAMBURGER_LINE_LAYOUT.top.left,
                        HAMBURGER_LINE_LAYOUT.top.width,
                    )}
                />

                {/* 가운데 선 */}
                <div
                    style={getHamburgerLineStyle(
                        HAMBURGER_LINE_LAYOUT.middle.top,
                        HAMBURGER_LINE_LAYOUT.middle.left,
                        HAMBURGER_LINE_LAYOUT.middle.width,
                    )}
                />

                {/* 아래 선 */}
                <div
                    style={getHamburgerLineStyle(
                        HAMBURGER_LINE_LAYOUT.bottom.top,
                        HAMBURGER_LINE_LAYOUT.bottom.left,
                        HAMBURGER_LINE_LAYOUT.bottom.width,
                    )}
                />
            </button>

            {/* 프로젝트 제목
          헤더 내부에 선언되어 있지만, 화면 중앙 고정을 위해 fixed 배치를 사용한다. */}
            <div
                id="project-title"
                style={{
                    ...getTitleStyle(showTitle),
                    opacity: titleOpacity,
                }}
            >
                WISH HOUR
            </div>
        </header>
    );
});

export default Header;
