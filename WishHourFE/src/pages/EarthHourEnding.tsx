import DotWorldMap from '../components/common/DotWorldMap';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchEventMeta, fetchStatsOverview } from '../features/stats/api';

type TotalWishCountStatus = 'idle' | 'loading' | 'ready' | 'error';

type EarthHourEndingProps = {
  totalWishCount?: number | null;
  totalWishCountStatus?: TotalWishCountStatus;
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
  const [localTotalWishCount, setLocalTotalWishCount] = useState<number | null>(null);
  const [localTotalWishCountStatus, setLocalTotalWishCountStatus] = useState<TotalWishCountStatus>('idle');

  useEffect(() => {
    if (totalWishCount !== undefined && totalWishCountStatus !== undefined) return;

    let cancelled = false;

    const loadTotalWishCount = async () => {
      setLocalTotalWishCountStatus('loading');
      try {
        const events = await fetchEventMeta();
        const activeEvent = events.find((event) => event.active) ?? events[0];
        if (!activeEvent || cancelled) return;

        const overview = await fetchStatsOverview(activeEvent.eventId);
        if (!cancelled) {
          setLocalTotalWishCount(overview.total);
          setLocalTotalWishCountStatus('ready');
        }
      } catch {
        if (!cancelled) setLocalTotalWishCountStatus('error');
      }
    };

    void loadTotalWishCount();

    return () => {
      cancelled = true;
    };
  }, [totalWishCount, totalWishCountStatus]);

  const resolvedTotalWishCount = totalWishCount ?? localTotalWishCount;
  const resolvedTotalWishCountStatus = totalWishCountStatus ?? localTotalWishCountStatus;

  return (
    <section className="static min-h-screen">
      <div className="static z-10 flex h-screen flex-col items-center justify-center gap-[2vw] text-center md:gap-[1.3vw] lg:gap-[1vw]">
        <h1
          className={`absolute left-1/2 top-[11%] m-0 -translate-x-1/2 whitespace-nowrap font-normal tracking-[0.6vw] text-white md:tracking-[0.4vw] lg:tracking-[0.3vw] ${EH_TYPO_END_TITLE}`}
        >
          어스아워가 끝났어요
        </h1>

        <p
          className={`absolute left-1/2 top-[19%] m-0 flex -translate-x-1/2 items-baseline gap-[1.6vw] whitespace-nowrap text-white md:gap-[1vw] lg:gap-[0.8vw] ${EH_TYPO_END_SUMMARY}`}
        >
          총 소원
          <span className={`font-bold text-[#efc598] ${EH_TYPO_END_COUNT}`}>
            {resolvedTotalWishCountStatus === 'loading'
              ? '집계 중...'
              : resolvedTotalWishCountStatus === 'error'
                ? '-'
                : (resolvedTotalWishCount ?? 0).toLocaleString()}
          </span>
          개
        </p>

        <div className="absolute left-1/2 top-[25%] flex w-[75%] -translate-x-1/2 flex-col items-center gap-[3vw] md:w-[55%] md:gap-[2vw] lg:w-[40%] lg:gap-[1.5vw]">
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
