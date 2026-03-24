import { type CSSProperties } from 'react';

const GOLD_COLOR = '#efc598';
const GOLD_COLOR_HOVER = '#e8b882';
const GOLD_TEXT_COLOR = '#4c2d1f';
const GOLD_BUTTON_BASE_CLASS =
  'h-[9.2vw] w-[19vw] rounded-[1.2vw] text-[3vw] ' +
  'md:h-[5.2vw] md:w-[10vw] md:rounded-[0.75vw] md:text-[1.6vw] ' +
  'lg:h-[2.4vw] lg:w-[5.4vw] lg:rounded-[0.3vw] lg:text-[0.9vw]';

type GoldButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  style?: CSSProperties;
  className?: string;
  type?: 'button' | 'submit';
  color?: string;
  hoverColor?: string;
  textColor?: string;
};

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
  const applyColor = (bg: string) => (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      event.currentTarget.style.background = bg;
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={applyColor(hoverColor)}
      onMouseLeave={applyColor(color)}
      className={`font-bold ${GOLD_BUTTON_BASE_CLASS} ${className}`}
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
