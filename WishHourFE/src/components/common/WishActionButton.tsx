import { useState } from 'react';

type WishActionButtonProps = {
  label: string;
  onClick: () => void;
  preview?: boolean;
  className?: string;
};

export const WISH_ACTION_BUTTON_CSS = `
  .wish-action-button-scale { --wish-btn-scale: 2.25; }
  @media (min-width: 768px) { .wish-action-button-scale { --wish-btn-scale: 1.9; } }
  @media (min-width: 1024px) { .wish-action-button-scale { --wish-btn-scale: 1; } }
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
`;

const SHADOW_WHITE =
  '-0.07vw -0.07vw 0 #fff, 0.07vw -0.07vw 0 #fff, -0.07vw 0.07vw 0 #fff, 0.07vw 0.07vw 0 #fff';

const WISH_BTN_BG = 'linear-gradient(90deg, #7e68df, #b8faae, #ff7c7c, #fff2a1)';
const WISH_BTN_LETTER_SPACING = '-0.05vw';
const WISH_BTN_FIREWORK_GLOW =
  'radial-gradient(54% 100% at 50% 50%, transparent 0 20%, rgba(255, 244, 170, 0.16) 42%, rgba(255, 244, 170, 0.07) 58%, rgba(255, 244, 170, 0.024) 72%, transparent 94%)';
const WISH_BTN_FIREWORK_OUTER_SHADOW =
  '0 0 0.9vw rgba(255,236,171,0.18), 0 0 2vw rgba(255,153,125,0.12), 0 0 4.2vw rgba(126,104,223,0.08), 0 0 8vw rgba(255,236,171,0.05)';
const WISH_BTN_SPARKLE_LAYER_A =
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 34%, transparent 42%) 8% 46% / 0.48vw 0.48vw no-repeat,' +
  'radial-gradient(circle, rgba(255,245,176,0.92) 0 32%, transparent 40%) 18% 22% / 0.39vw 0.39vw no-repeat,' +
  'radial-gradient(circle, rgba(255,178,144,0.92) 0 32%, transparent 40%) 29% 74% / 0.43vw 0.43vw no-repeat,' +
  'radial-gradient(circle, rgba(255,255,255,0.92) 0 32%, transparent 40%) 51% 18% / 0.35vw 0.35vw no-repeat,' +
  'radial-gradient(circle, rgba(255,240,160,0.96) 0 40%, transparent 46%) 72% 28% / 0.5vw 0.5vw no-repeat,' +
  'radial-gradient(circle, rgba(255,166,126,0.99) 0 32%, transparent 40%) 82% 70% / 0.41vw 0.41vw no-repeat,' +
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 34%, transparent 42%) 92% 42% / 0.48vw 0.48vw no-repeat';
const WISH_BTN_SPARKLE_LAYER_B =
  'radial-gradient(circle, rgba(255,248,190,0.9) 0 30%, transparent 40%) 12% 55% / 0.37vw 0.37vw no-repeat,' +
  'radial-gradient(circle, rgba(255,255,255,0.96) 0 30%, transparent 40%) 24% 64% / 0.46vw 0.46vw no-repeat,' +
  'radial-gradient(circle, rgba(255,170,135,0.88) 0 30%, transparent 40%) 39% 24% / 0.39vw 0.39vw no-repeat,' +
  'radial-gradient(circle, rgba(255,255,255,0.94) 0 30%, transparent 40%) 63% 78% / 0.35vw 0.35vw no-repeat,' +
  'radial-gradient(circle, rgba(255,240,168,0.9) 0 30%, transparent 40%) 76% 16% / 0.41vw 0.41vw no-repeat,' +
  'radial-gradient(circle, rgba(255,180,148,0.88) 0 30%, transparent 40%) 88% 58% / 0.39vw 0.39vw no-repeat';

const WISH_BTN_AREA_H = '4.7vw';
const WISH_BTN_AREA_PAD = '0.9vw';
const WISH_BTN_PAD_X = '1vw';
const WISH_BTN_PAD_Y = '0.5vw';
const WISH_BTN_GAP = '0.8vw';
const WISH_BTN_RADIUS = '0.3vw';
const WISH_BTN_BORDER = '0.2vw';
const WISH_BTN_FONT = '1.4vw';

const s = (value: string) => `calc(${value} * var(--wish-btn-scale))`;

export function WishActionButton({
  label,
  onClick,
  preview = false,
  className = '',
}: WishActionButtonProps) {
  const [buttonState, setButtonState] = useState<'idle' | 'hover'>('idle');

  return (
    <div
      className={`wish-action-button-scale relative flex w-full items-center justify-center overflow-x-hidden box-content ${className}`.trim()}
      style={{ height: s(WISH_BTN_AREA_H), padding: `${s(WISH_BTN_AREA_PAD)} 0` }}
    >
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
        onMouseEnter={() => !preview && setButtonState('hover')}
        onMouseLeave={() => !preview && setButtonState('idle')}
        className="relative flex w-full cursor-pointer items-center justify-center border-none transition-[filter] duration-200"
        style={{
          padding: `${s(WISH_BTN_PAD_Y)} ${s(WISH_BTN_PAD_X)}`,
          gap: s(WISH_BTN_GAP),
          background: WISH_BTN_BG,
          borderRadius: s(WISH_BTN_RADIUS),
          filter: buttonState === 'hover' ? 'brightness(1.15)' : undefined,
          pointerEvents: 'auto',
        }}
      >
        {!preview && (
          <>
            <div
              className="pointer-events-none absolute"
              style={{
                top: '-54%',
                right: '-18%',
                bottom: '-54%',
                left: '-18%',
                background: WISH_BTN_FIREWORK_GLOW,
                opacity: buttonState === 'hover' ? 0.62 : 0.38,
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
                opacity: buttonState === 'hover' ? 0.78 : 0.58,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="pointer-events-none absolute inset-[-26%]"
              style={{
                background: WISH_BTN_SPARKLE_LAYER_B,
                animation: 'wishButtonSparkleDriftB 2.9s ease-in-out infinite',
                opacity: buttonState === 'hover' ? 0.62 : 0.42,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: s(WISH_BTN_RADIUS),
                boxShadow: WISH_BTN_FIREWORK_OUTER_SHADOW,
                opacity: buttonState === 'hover' ? 0.72 : 0.48,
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
          {label}
        </span>
        <span style={{ fontSize: s(WISH_BTN_FONT), textShadow: SHADOW_WHITE }}>⭐</span>
      </button>
    </div>
  );
}
