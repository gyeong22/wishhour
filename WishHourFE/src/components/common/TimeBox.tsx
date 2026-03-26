import { pad } from '../../utils/countdownUtils';

// ============================================
// ✏️ 폰트 사이즈
// ============================================
/** TimeBox 숫자 */
const TIMEBOX_NUM   = 'text-[4.5vw] md:text-[3.6vw] lg:text-[3vw]';
/** TimeBox 라벨 (hrs/min/sec) */
const TIMEBOX_LABEL = 'text-[3.2vw] tracking-[0.11vw] md:text-[1.6vw] md:tracking-[0.08vw] lg:text-[1vw] lg:tracking-[0.07vw]';

// ============================================
// ✏️ 크기
// ============================================
/** TimeBox 숫자 박스 크기/패딩 */
const TIMEBOX_BOX = `h-[8.3vw] min-w-[6.5vw] rounded-[0.6vw] border-[0.11vw] p-[0.6vw] md:h-[6.6vw] md:min-w-[5.2vw] md:rounded-[0.48vw] md:border-[0.08vw] md:p-[0.48vw] lg:h-[5.5vw] lg:min-w-[4.3vw] lg:rounded-[0.4vw] lg:border-[0.07vw] lg:p-[0.4vw] ${TIMEBOX_NUM}`;
/** TimeBox 숫자·라벨 사이 간격 */
const TIMEBOX_INNER_GAP = 'gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]';

const SHORT_LABELS: Record<string, string> = {
  hours: 'hrs',
  minutes: 'min',
  seconds: 'sec',
};

type TimeBoxProps = {
  value: number;
  label: string;
  wrapperClassName?: string;
  boxClassName?: string;
  labelClassName?: string;
  innerGapClassName?: string;
};

export default function TimeBox({
  value,
  label,
  wrapperClassName = '',
  boxClassName = TIMEBOX_BOX,
  labelClassName = TIMEBOX_LABEL,
  innerGapClassName = TIMEBOX_INNER_GAP,
}: TimeBoxProps) {
  const shortLabel = SHORT_LABELS[label] ?? label;

  return (
    <div className={`flex flex-col items-center ${innerGapClassName} ${wrapperClassName}`.trim()}>
      <div className={`flex items-center justify-center border-solid border-white/15 bg-white/90 font-bold text-[#3a334c] ${boxClassName}`}>
        {pad(value)}
      </div>
      <span className={`text-white/80 ${labelClassName}`}>
        <span className="lg:hidden">{shortLabel}</span>
        <span className="hidden lg:inline">{label}</span>
      </span>
    </div>
  );
}
