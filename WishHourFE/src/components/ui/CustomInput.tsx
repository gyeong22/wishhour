type CustomInputProps = {
  id: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
};

const CUSTOM_INPUT_BASE_CLASS =
  'h-[7.9vw] w-[47.3vw] rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 px-[2.4vw] ' +
  'font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 focus:border-text-accent ' +
  'md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] md:px-[1.4vw] md:text-[1.9vw] ' +
  'lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw] lg:px-[0.83vw] lg:text-[1.11vw]';

export default function CustomInput({
  id,
  type = 'text',
  value,
  onChange,
  onBlur,
  disabled = false,
  placeholder,
  className = '',
}: CustomInputProps) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      disabled={disabled}
      placeholder={placeholder}
      className={`${CUSTOM_INPUT_BASE_CLASS} ${className}`}
    />
  );
}
