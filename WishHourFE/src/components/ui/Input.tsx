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
    <div className={`mb-4 flex min-w-0 items-center gap-2.5 sm:mb-5 sm:gap-3 ${className}`}>
      <label
        htmlFor={id}
        className={`w-12 shrink-0 text-left font-ui text-sm text-text-main sm:w-14 ${labelClassName}`}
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
        className={`h-10 min-w-0 flex-1 rounded border-2 border-white/80 bg-white/45 px-3 font-ui text-base text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent ${inputClassName}`}
      />
    </div>
  );
}
