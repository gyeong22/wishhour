import { type CSSProperties } from 'react';

// ============================================
// 골드 버튼 디자인 토큰
// ============================================
const GOLD_COLOR         = '#efc598'; // 기본 배경 (위하여! 버튼 색상)
const GOLD_COLOR_HOVER   = '#e8b882'; // 호버 배경
const GOLD_TEXT_COLOR    = '#4c2d1f'; // 텍스트

// ============================================
// Props 타입
// ============================================
type GoldButtonProps = {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    /** 크기·여백 등 페이지별 커스텀 스타일 */
    style?: CSSProperties;
    /** 추가 Tailwind 클래스 */
    className?: string;
    type?: 'button' | 'submit';
    /** 배경색 오버라이드 (기본: 골드) */
    color?: string;
    /** 호버 배경색 오버라이드 */
    hoverColor?: string;
    /** 텍스트색 오버라이드 */
    textColor?: string;
};

// ============================================
// GoldButton — 공유 버튼 (색상 커스텀 가능)
// hover 상태는 컴포넌트 내부에서 관리
// ============================================
export default function GoldButton({
    children,
    onClick,
    disabled = false,
    style,
    className = '',
    type = 'button',
    color = GOLD_COLOR,
    hoverColor = GOLD_COLOR_HOVER,
    textColor = GOLD_TEXT_COLOR,
}: GoldButtonProps) {
    const applyColor = (bg: string) => (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!disabled) e.currentTarget.style.background = bg;
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            onMouseEnter={applyColor(hoverColor)}
            onMouseLeave={applyColor(color)}
            className={`font-bold ${className}`}
            style={{
                background: color,
                color: textColor,
                border: 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.7 : 1,
                transition: 'background 0.15s ease, opacity 0.3s ease',
                ...style,
            }}
        >
            {children}
        </button>
    );
}