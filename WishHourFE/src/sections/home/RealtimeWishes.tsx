import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import apiClient from '../../lib/axios';

const REALTIME_STREAM_URL = '/api/v1/wishes/stream';
type RealtimeMode = 'sse' | 'polling';
const REALTIME_MODE: RealtimeMode = 'polling';
const INITIAL_REALTIME_WISHES_SIZE = 9;
const MAX_PENDING_WISHES = 30;
const DISPLAY_INTERVAL_MS = 1000;
const POLLING_INTERVAL_MS = 5000;
const SCROLL_BOTTOM_THRESHOLD = 30;

const MASK_FADE_TOP_END = '30%';
const MASK_FADE_BOTTOM_START = '95%';
const MASK_GRADIENT = `linear-gradient(to bottom, transparent 2%, black ${MASK_FADE_TOP_END}, black ${MASK_FADE_BOTTOM_START}, transparent 100%)`;

// ============================================
// ✏️ 실시간 소원 패널 높이 — 여기서 수정하세요
// ============================================
const SCROLL_H_MOBILE  = 'h-[75vh]';   // 모바일
const SCROLL_H_TABLET  = 'md:h-[70vh]'; // 태블릿
const SCROLL_H_DESKTOP = 'lg:h-[55vh]'; // 데스크톱

// 외부 래퍼 — 마스크 적용, flex 컨테이너 (소원 영역을 패널 하단에 고정)
const WRAPPER_CLS =
    `fixed top-0 z-50 overflow-hidden bg-white/10 flex flex-col ` +
    `left-[3vw] w-[70vw] ${SCROLL_H_MOBILE} rounded-[1.25vw] ` +
    `md:left-[4.5vw] md:w-[35vw] ${SCROLL_H_TABLET} md:rounded-[0.8vw] ` +
    `lg:left-[7vw] lg:w-[22vw] ${SCROLL_H_DESKTOP} lg:rounded-[0.5vw]`;

// 스크롤 영역 — WRAPPER를 flex-1로 채운 뒤 overflow-y-auto + flex-col으로 CONTENT를 mt-auto로 바닥에 고정
const SCROLL_AREA_CLS =
    'pointer-events-auto min-h-0 flex-1 flex flex-col overflow-y-auto scrollbar-hide ' +
    'px-[6.25vw] ' +
    'md:px-[4vw] ' +
    'lg:px-[2.5vw]';

const NOTICE_BUTTON_CLS =
    'pointer-events-auto border-none bg-white/95 text-[#5d456f] shadow-[0_0.4vw_1.6vw_rgba(0,0,0,0.22)] ' +
    'cursor-pointer rounded-full font-semibold leading-none transition-opacity hover:bg-white ' +
    'px-[4vw] py-[2.8vw] text-[3.1vw] ' +
    'md:px-[1.8vw] md:py-[1vw] md:text-[1.3vw] ' +
    'lg:px-[1vw] lg:py-[0.1vw] lg:text-[0.72vw]';

// 모바일은 가로폭이 넓어질수록 글자가 과하게 커지지 않도록 vw/vh에 상한을 건다.
const REALTIME_TEXT_MOBILE = 'text-[clamp(19px,min(3.9vw,2.2vh),16px)]';
// 모바일/태블릿은 코알라가 vw 기준으로 커지므로, 하단 여백도 같은 축(vw)으로 따라가게 둔다.
// 4vh  : 화면이 좁아도 최소한 확보할 하단 안전 여백
// 24vw : 화면 가로폭이 넓어질수록 추가로 위로 끌어올릴 기준값
const REALTIME_BOTTOM_SAFE_MOBILE = 'pb-[max(0vh,24vw)]';
// 알림 버튼은 콘텐츠 시작점보다 조금 더 위에 배치
const REALTIME_NOTICE_BOTTOM_MOBILE = 'bottom-[max(10vh,28vw)]';

// 콘텐츠 — mt-auto로 바닥 정렬 (소원 적을 때), 넘치면 자연 스크롤
const CONTENT_CLS =
    'flex flex-col mt-auto gap-[0.8vh] ' +
    `${REALTIME_BOTTOM_SAFE_MOBILE} lg:pb-[2vh]`;

const NOTICE_WRAPPER_CLS =
    'fixed z-[56] pointer-events-none flex justify-center ' +
    `left-[3vw] w-[70vw] ${REALTIME_NOTICE_BOTTOM_MOBILE} ` +
    'md:left-[4.5vw] md:w-[35vw] ' +
    'lg:left-[2.8vw] lg:bottom-[1vh] lg:w-[22vw]';

const WISH_TEXT_CLS =
    'flex-shrink-0 pt-[1.3vh] leading-[1.2] text-white/85 ' +
    `${REALTIME_TEXT_MOBILE} md:text-[2.1vw] lg:text-[1.0vw]`;

const EMPTY_CLS =
    'leading-[1.5] text-white/65 ' +
    `${REALTIME_TEXT_MOBILE} md:text-[2.1vw] lg:text-[1.0vw]`;

const NICKNAME_CLS = 'font-bold text-[#f7d9a7]';

const getWishItemBorderStyle = (isFirst: boolean): CSSProperties => ({
  borderTop: isFirst ? 'none' : '0.05vw solid rgba(255, 255, 255, 0.2)',
  marginTop: isFirst ? 0 : '0.5vh',
});

const INLINE_CSS = `
  @keyframes wishSlideIn {
    from { opacity: 0; transform: translateY(1vh); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
`;

type RealtimeWishListItem = {
  wishId: number;
  nickname: string | null;
  content: string;
  country: string;
};

type RealtimeWishEventPayload = {
  wishId: number;
  nickname: string | null;
  content: string;
  country: string;
};

type Wish = {
  id: number;
  user: string;
  text: string;
  countryCode: string;
};

type RealtimeWishListResponse = {
  success: boolean;
  code: string;
  message: string | null;
  data: RealtimeWishListItem[] | null;
};

function isRealtimeWishPayload(value: unknown): value is RealtimeWishEventPayload {
  if (!value || typeof value !== 'object') return false;
  const payload = value as Record<string, unknown>;
  return (
      typeof payload.wishId === 'number' &&
      (typeof payload.nickname === 'string' || payload.nickname === null) &&
      typeof payload.content === 'string' &&
      typeof payload.country === 'string'
  );
}

function toWish(payload: RealtimeWishListItem): Wish {
  return {
    id: payload.wishId,
    user: payload.nickname?.trim() || '익명',
    text: payload.content,
    countryCode: payload.country,
  };
}

function toWishFromEvent(payload: RealtimeWishEventPayload): Wish {
  return {
    id: payload.wishId,
    user: payload.nickname?.trim() || '익명',
    text: payload.content,
    countryCode: payload.country,
  };
}

function mergeVisibleWishes(prev: Wish[], incoming: Wish[]) {
  const next = [...prev, ...incoming];
  return next.filter(
      (wish, index, array) => array.findIndex((candidate) => candidate.id === wish.id) === index
  );
}

type RealtimeWishesProps = {
  isDropping?: boolean;
  dropDurationMs?: number;
  dropTranslate?: string;
};

export default function RealtimeWishes({
  isDropping = false,
  dropDurationMs = 1000,
  dropTranslate = '0 100vh',
}: RealtimeWishesProps) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [, setPendingWishes] = useState<Wish[]>([]);
  const [statusMessage, setStatusMessage] = useState(
      '실시간 소원이 도착하면 이 영역에 바로 표시됩니다.'
  );
  const [hasUnseenWishes, setHasUnseenWishes] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  // 이전 wishes 길이를 추적해 첫 번째 소원인지 판별 (auto vs smooth)
  const prevWishCountRef = useRef(0);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const isNearBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_BOTTOM_THRESHOLD;

    isNearBottomRef.current = isNearBottom;

    if (isNearBottom) {
      setHasUnseenWishes(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const eventSource = REALTIME_MODE === 'sse' ? new EventSource(REALTIME_STREAM_URL) : null;

    const loadInitialRealtimeWishes = async () => {
      try {
        const response = await apiClient.get<RealtimeWishListResponse>('/api/v1/wishes/realtime', {
          params: { size: INITIAL_REALTIME_WISHES_SIZE },
        });

        if (!isMounted || !response.data.success || !Array.isArray(response.data.data)) {
          if (isMounted) {
            setStatusMessage(response.data.message ?? '최신 소원 정보를 불러오지 못했습니다.');
          }
          return;
        }

        const initialWishes = response.data.data;
        setPendingWishes((prev) => {
          const dedupedQueue = [...prev, ...[...initialWishes].reverse().map(toWish)].filter(
              (wish, index, array) => array.findIndex((candidate) => candidate.id === wish.id) === index
          );
          return dedupedQueue.slice(-MAX_PENDING_WISHES);
        });

        if (initialWishes.length === 0) {
          setStatusMessage('아직 표시할 최신 소원이 없습니다.');
        }
      } catch (error) {
        console.error('Failed to load initial realtime wishes.', error);
        if (isMounted) {
          setStatusMessage('최신 소원 조회에 실패했습니다.');
        }
      }
    };

    const handleWishCreated = (event: Event) => {
      const messageEvent = event as MessageEvent<string>;

      try {
        const payload = JSON.parse(messageEvent.data) as unknown;
        if (!isRealtimeWishPayload(payload)) return;

        const nextWish = toWishFromEvent(payload);
        setStatusMessage('실시간 소원이 도착하면 이 영역에 바로 표시됩니다.');
        setPendingWishes((prev) => {
          const dedupedQueue = [...prev, nextWish].filter(
              (wish, index, array) => array.findIndex((candidate) => candidate.id === wish.id) === index
          );
          return dedupedQueue.slice(-MAX_PENDING_WISHES);
        });
      } catch (error) {
        console.error('Failed to parse realtime wish event.', error);
      }
    };

    void loadInitialRealtimeWishes();
    if (REALTIME_MODE === 'sse' && eventSource) {
      eventSource.addEventListener('wish-created', handleWishCreated);
    }
    const pollingTimerId = REALTIME_MODE === 'polling'
      ? window.setInterval(() => {
          void loadInitialRealtimeWishes();
        }, POLLING_INTERVAL_MS)
      : null;

    return () => {
      isMounted = false;
      if (pollingTimerId !== null) {
        window.clearInterval(pollingTimerId);
      }
      if (eventSource) {
        eventSource.removeEventListener('wish-created', handleWishCreated);
        eventSource.close();
      }
    };
  }, []);

  // pending → visible 이동 (순수하게 상태만 변경)
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setPendingWishes((prev) => {
        if (prev.length === 0) return prev;
        const [nextWish, ...rest] = prev;
        setWishes((current) => mergeVisibleWishes(current, [nextWish]));
        return rest;
      });
    }, DISPLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  // wishes가 바뀐 뒤 DOM 커밋 이후에 스크롤 처리
  useEffect(() => {
    if (wishes.length === 0) return;

    const behavior: ScrollBehavior = prevWishCountRef.current === 0 ? 'auto' : 'smooth';
    prevWishCountRef.current = wishes.length;

    if (isNearBottomRef.current) {
      scrollToBottom(behavior);
    } else {
      setHasUnseenWishes(true);
    }
  }, [wishes, scrollToBottom]);

  return createPortal(
      <>
        <style>{INLINE_CSS}</style>

        <div
            className={WRAPPER_CLS}
            style={{
              maskImage: MASK_GRADIENT,
              WebkitMaskImage: MASK_GRADIENT,
              translate: isDropping ? dropTranslate : undefined,
              transition: `translate ${dropDurationMs}ms ease-in`,
            }}
        >
          <div
              ref={scrollRef}
              className={SCROLL_AREA_CLS}
              onScroll={handleScroll}
          >
            <div className={CONTENT_CLS}>
              {wishes.length > 0 ? (
                  wishes.map((wish, index) => (
                      <div
                          key={wish.id}
                          className={WISH_TEXT_CLS}
                          style={{
                            animation: 'wishSlideIn 0.4s ease-out',
                            ...getWishItemBorderStyle(index === 0),
                          }}
                      >
                        <span className={NICKNAME_CLS}>{wish.user}</span>
                        {': '}
                        {wish.text}
                      </div>
                  ))
              ) : (
                  <div className={EMPTY_CLS}>{statusMessage}</div>
              )}
              <div ref={bottomAnchorRef} />
            </div>
          </div>
        </div>

        {hasUnseenWishes ? (
            <div
              className={NOTICE_WRAPPER_CLS}
              style={{
                translate: isDropping ? dropTranslate : undefined,
                transition: `translate ${dropDurationMs}ms ease-in`,
              }}
            >
              <button
                  type="button"
                  className={NOTICE_BUTTON_CLS}
                  onClick={() => {
                    setHasUnseenWishes(false);
                    scrollToBottom('smooth');
                  }}
              >
                새로운 소원이 있어요
              </button>
            </div>
        ) : null}
      </>,
      document.body
  );
}
