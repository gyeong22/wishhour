type CustomInputWithActionProps = {
  id: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  actionLabel: string;
  onActionClick: () => void;
  actionDisabled?: boolean;
  actionClassName?: string;
  inputClassName?: string;
};

const CUSTOM_INPUT_WITH_ACTION_WRAP_CLASS =
  'flex h-[7.9vw] w-[47.3vw] items-center rounded-[0.8vw] border-[0.4vw] border-solid border-white/80 bg-white/45 ' +
  'md:h-[4.7vw] md:w-[28.3vw] md:rounded-[0.48vw] md:border-[0.24vw] ' +
  'lg:h-[2.78vw] lg:w-[16.67vw] lg:rounded-[0.28vw] lg:border-[0.14vw]';

const CUSTOM_INPUT_WITH_ACTION_INPUT_CLASS =
  'min-w-0 flex-1 border-none bg-transparent px-[2.4vw] font-ui text-[3.2vw] text-text-main outline-none placeholder:text-text-main/45 ' +
  'md:px-[1.4vw] md:text-[1.9vw] lg:px-[0.83vw] lg:text-[1.11vw]';

const CUSTOM_INPUT_WITH_ACTION_BUTTON_CLASS =
  'mx-[0.8vw] h-[5.7vw] w-[8.5vw] shrink-0 cursor-pointer rounded-[0.57vw] border-none bg-[#5b4f83] ' +
  'font-ui text-[2.4vw] leading-none text-white disabled:cursor-default disabled:opacity-60 ' +
  'md:mx-[0.48vw] md:h-[3.4vw] md:w-[5.1vw] md:rounded-[0.34vw] md:text-[1.4vw] ' +
  'lg:mx-[0.28vw] lg:h-[2vw] lg:w-[3vw] lg:rounded-[0.2vw] lg:text-[0.83vw]';

export default function CustomInputWithAction({
  id,
  type = 'text',
  value,
  onChange,
  disabled = false,
  actionLabel,
  onActionClick,
  actionDisabled = false,
  actionClassName = '',
  inputClassName = '',
}: CustomInputWithActionProps) {
  return (
    <div className={CUSTOM_INPUT_WITH_ACTION_WRAP_CLASS}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={`${CUSTOM_INPUT_WITH_ACTION_INPUT_CLASS} ${inputClassName}`}
      />
      <button
        type="button"
        onClick={onActionClick}
        disabled={actionDisabled}
        className={`${CUSTOM_INPUT_WITH_ACTION_BUTTON_CLASS} ${actionClassName}`}
      >
        {actionLabel}
      </button>
    </div>
  );
}
