import GoldButton from './GoldButton';

// ============================================
// SubmitButton — 제출 버튼 + 에러 토스트
// ============================================

/** 버튼 h/rounded/text 공통 클래스 — width는 className prop으로 주입 */
const SUBMIT_BTN_BASE =
  'h-[9.2vw] rounded-[1.2vw] text-[4vw] ' +
  'md:h-[5.8vw] md:rounded-[0.75vw] md:text-[2.5vw] ' +
  'lg:h-[2.3vw] lg:rounded-[0.3vw] lg:text-[1vw]';

type SubmitButtonProps = {
  onClick: () => void;
  disabled: boolean;
  /** 버튼 위에 뜨는 에러 토스트 문자열 (빈 문자열이면 미표시) */
  errorToast?: string;
  label?: string;
  /** 버튼 너비 등 크기 커스텀 Tailwind 클래스 (기본: w-full) */
  className?: string;
  /** 바깥 wrapper div Tailwind 클래스 */
  wrapperClassName?: string;
};

export default function SubmitButton({
  onClick,
  disabled,
  errorToast = '',
  label = '위하여!',
  className = 'w-full',
  wrapperClassName = 'relative mt-[3.2vw] mx-auto w-1/2 md:mt-[2vw] lg:mt-[0.8vw]',
}: SubmitButtonProps) {
  return (
    <div className={wrapperClassName}>
      {errorToast && (
        <div className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[1.2vw] bg-black/60 px-[5.2vw] py-[1.4vw] text-[3.6vw] text-[#f7a0a0] bottom-[calc(100%+2vw)] md:rounded-[0.75vw] md:px-[3.3vw] md:py-[0.9vw] md:text-[2.3vw] md:bottom-[calc(100%+1.2vw)] lg:rounded-[0.3vw] lg:px-[1.2vw] lg:py-[0.4vw] lg:text-[0.9vw] lg:bottom-[calc(100%+0.8vw)]">
          {errorToast}
        </div>
      )}
      <GoldButton
        onClick={onClick}
        disabled={disabled}
        className={`${SUBMIT_BTN_BASE} ${className}`}
      >
        {disabled ? '전송 중...' : label}
      </GoldButton>
    </div>
  );
}
