import type { KeyboardEvent } from 'react';

// ============================================
// Input 컴포넌트 디자인 토큰
// ============================================
const TOKENS = {
  wrapper: {
    marginBottom: '1.11vw',  // 16px (mb-4)
    gap: '0.69vw',           // 10px (gap-2.5)
  },
  label: {
    width: '3.33vw',         // 48px (w-12)
    fontSize: '0.97vw',      // 14px (text-sm)
  },
  input: {
    height: '2.78vw',        // 40px (h-10)
    paddingX: '0.83vw',      // 12px (px-3)
    fontSize: '1.11vw',      // 16px (text-base)
    borderWidth: '0.14vw',   // 2px (border-2)
    borderRadius: '0.28vw',  // 4px (rounded)
  },
};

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
      className={`flex min-w-0 items-center ${className}`}
      style={{ marginBottom: TOKENS.wrapper.marginBottom, gap: TOKENS.wrapper.gap }}
    >
      <label
        htmlFor={id}
        className={`shrink-0 text-left font-ui text-text-main ${labelClassName}`}
        style={{ width: TOKENS.label.width, fontSize: TOKENS.label.fontSize }}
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
        className={`min-w-0 flex-1 border-solid border-white/80 bg-white/45 font-ui text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent ${inputClassName}`}
        style={{ height: TOKENS.input.height, padding: `0 ${TOKENS.input.paddingX}`, fontSize: TOKENS.input.fontSize, borderWidth: TOKENS.input.borderWidth, borderRadius: TOKENS.input.borderRadius }}
      />
    </div>
  );
}
