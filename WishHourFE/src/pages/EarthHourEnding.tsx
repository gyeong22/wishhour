import DotWorldMap from '../components/common/DotWorldMap';
import { useNavigate } from 'react-router-dom';

type TotalWishCountStatus = 'idle' | 'loading' | 'ready' | 'error';

type EarthHourEndingProps = {
  totalWishCount: number | null;
  totalWishCountStatus: TotalWishCountStatus;
};

const EH_TYPO_END_TITLE = 'text-[5.6vw] md:text-[3.6vw] lg:text-[2.8vw]';
const EH_TYPO_END_SUMMARY = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.3vw]';
const EH_TYPO_END_COUNT = 'text-[3.2vw] md:text-[2.1vw] lg:text-[1.6vw]';
const EH_TYPO_END_BUTTON = 'text-[3.8vw] md:text-[2.2vw] lg:text-[1.3vw]';

export default function EarthHourEnding({
  totalWishCount,
  totalWishCountStatus,
}: EarthHourEndingProps) {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen">
      <div className="relative z-10 flex h-screen flex-col items-center justify-center gap-[2vw] text-center md:gap-[1.3vw] lg:gap-[1vw]">
        <h1
          className={`absolute left-1/2 top-[15%] m-0 -translate-x-1/2 whitespace-nowrap font-normal tracking-[0.6vw] text-white md:tracking-[0.4vw] lg:tracking-[0.3vw] ${EH_TYPO_END_TITLE}`}
        >
          어스아워가 끝났어요
        </h1>

        <p
          className={`absolute left-1/2 top-[23%] m-0 flex -translate-x-1/2 items-baseline gap-[1.6vw] whitespace-nowrap text-white md:gap-[1vw] lg:gap-[0.8vw] ${EH_TYPO_END_SUMMARY}`}
        >
          총 소원
          <span className={`font-bold text-[#efc598] ${EH_TYPO_END_COUNT}`}>
            {totalWishCountStatus === 'loading'
              ? '집계 중...'
              : totalWishCountStatus === 'error'
                ? '-'
                : (totalWishCount ?? 0).toLocaleString()}
          </span>
          개
        </p>

        <div className="absolute left-1/2 top-[30%] flex w-[75%] -translate-x-1/2 flex-col items-center gap-[3vw] md:w-[55%] md:gap-[2vw] lg:w-[40%] lg:gap-[1.5vw]">
          <DotWorldMap />
          <button
            type="button"
            onClick={() => navigate('/analysis')}
            className={`whitespace-nowrap border-none bg-transparent cursor-pointer tracking-[0.35vw] text-[#efc598] transition-all duration-300 md:tracking-[0.22vw] lg:tracking-[0.16vw] hover:brightness-150 ${EH_TYPO_END_BUTTON}`}
            style={{
              textShadow: '0 0 1.5vw rgba(239,197,152,0.75), 0 0 3.5vw rgba(239,197,152,0.38)',
            }}
          >
            어스아워 결과 보러가기 →
          </button>
        </div>
      </div>
    </section>
  );
}
