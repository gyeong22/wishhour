import type { KeyboardEvent } from 'react';

type InputProps = {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
};

// ============================================
// Input — 반응형 공통 입력 필드
// 비율 기준: 데스크톱 → 태블릿(×1.7) → 모바일(×2.84)
// ============================================
export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onKeyDown,
  placeholder,
  disabled = false,
  className = '',
  inputClassName = '',
  labelClassName = '',
}: InputProps) {
  return (
    <div
      className={`mb-[3.2vw] flex min-w-0 items-center gap-[2vw] md:mb-[1.9vw] md:gap-[1.2vw] lg:mb-[1.11vw] lg:gap-[0.69vw] ${className}`}
    >
      <label
        htmlFor={id}
        className={`shrink-0 text-left font-ui text-[2.8vw] text-text-main md:text-[1.65vw] lg:text-[0.97vw] ${labelClassName}`}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className={`min-w-0 flex-1 rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw] h-[7.9vw] md:h-[4.7vw] lg:h-[2.78vw] ${inputClassName}`}
      />
    </div>
  );
}