import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import apiClient from '../../lib/axios';

// ============================================
// 동작 상수
// ============================================
const REALTIME_STREAM_URL = '/api/v1/wishes/stream';
const INITIAL_REALTIME_WISHES_SIZE = 9;
const MAX_PENDING_WISHES = 30;
const DISPLAY_INTERVAL_MS = 1000;

// 스크롤 하단 판정 허용 오차 (px)
const SCROLL_BOTTOM_THRESHOLD = 30;

// ============================================
// 마스크 그라디언트 — Tailwind 표현 불가, 인라인 유지
// ============================================
const MASK_FADE_TOP_END = '30%';
const MASK_FADE_BOTTOM_START = '40%';
const MASK_GRADIENT = `linear-gradient(to bottom, transparent 0%, black ${MASK_FADE_TOP_END}, black ${MASK_FADE_BOTTOM_START}, transparent 100%)`;

// ============================================
// ✏️ 레이아웃 크기 — 여기서 수정
// 배율: 데스크톱 기준 / 태블릿 ×1.6 / 모바일 ×2.5
// ============================================

// 외부 래퍼 — 위치·크기·배경 (pointer-events-none 유지)
const WRAPPER_CLS =
  'fixed top-0 z-50 pointer-events-none overflow-hidden flex flex-col justify-end bg-white/10 ' +
  'left-[3vw] w-[70vw] h-[80vh] rounded-[1.25vw] px-[6.25vw] py-[54.5vh] ' +
  'md:left-[4.5vw] md:w-[35vw] md:rounded-[0.8vw] md:px-[4vw] ' +
  'lg:left-[7vw] lg:w-[22vw] lg:rounded-[0.5vw] lg:px-[2.5vw]';

// 스크롤 영역 — pointer-events 복원, flex-1로 남은 공간 채움, 스크롤바 숨김
const SCROLL_AREA_CLS =
  'pointer-events-auto flex-1 min-h-0 overflow-y-auto flex flex-col gap-[0.8vh] scrollbar-hide';

// 소원 텍스트 — 폰트 크기
// 목표 ~16px: 모바일(390px) → 4.1vw≈16px / 태블릿(768px) → 2.1vw≈16px / 데스크톱(1920px) → 1.0vw≈19px
const WISH_TEXT_CLS =
  'flex-shrink-0 pt-[1.3vh] leading-[1.2] text-white/85 ' +
  'text-[4.1vw] md:text-[2.1vw] lg:text-[1.0vw]';

// 빈 상태 텍스트 — 폰트 크기
const EMPTY_CLS =
  'leading-[1.5] text-white/65 ' +
  'text-[4.1vw] md:text-[2.1vw] lg:text-[1.0vw]';

// 닉네임 강조
const NICKNAME_CLS = 'font-bold text-[#f7d9a7]';

// ============================================
// 동적 스타일 함수
// ============================================

// 소원 항목 구분선 — 첫 번째 항목은 선 없음
const getWishItemBorderStyle = (isFirst: boolean): CSSProperties => ({
  borderTop: isFirst ? 'none' : '0.05vw solid rgba(255, 255, 255, 0.2)',
  marginTop: isFirst ? 0 : '0.5vh',
});

// ============================================
// 슬라이드 인 애니메이션
// ============================================
const SLIDE_IN_CSS = `
  @keyframes wishSlideIn {
    from { opacity: 0; transform: translateY(1vh); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
`;

// ============================================
// 타입
// ============================================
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

// ============================================
// 유틸 함수
// ============================================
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

// ============================================
// RealtimeWishes
// ============================================
export default function RealtimeWishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [, setPendingWishes] = useState<Wish[]>([]);
  const [statusMessage, setStatusMessage] = useState(
    '실시간 소원이 도착하면 이 영역에 바로 표시됩니다.'
  );

  // 스크롤 관련 ref
  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);

  // 유저가 스크롤할 때 하단 여부 판정
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_BOTTOM_THRESHOLD;
  }, []);

  useEffect(() => {
    let isMounted = true;
    const eventSource = new EventSource(REALTIME_STREAM_URL);

    const loadInitialRealtimeWishes = async () => {
      try {
        const response = await apiClient.get<RealtimeWishListResponse>('/api/v1/wishes/realtime', {
          params: { size: INITIAL_REALTIME_WISHES_SIZE },
        });

        if (!isMounted || !response.data.success || !Array.isArray(response.data.data)) {
          if (isMounted) setStatusMessage(response.data.message ?? '최신 소원 정보를 불러오지 못했습니다.');
          return;
        }

        const initialWishes = response.data.data;
        setPendingWishes((prev) => {
          const dedupedQueue = [...prev, ...[...initialWishes].reverse().map(toWish)].filter(
            (wish, index, array) => array.findIndex((candidate) => candidate.id === wish.id) === index
          );
          return dedupedQueue.slice(-MAX_PENDING_WISHES);
        });

        if (initialWishes.length === 0) setStatusMessage('아직 표시할 최신 소원이 없습니다.');
      } catch (error) {
        console.error('Failed to load initial realtime wishes.', error);
        if (isMounted) setStatusMessage('최신 소원 조회에 실패했습니다.');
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
    eventSource.addEventListener('wish-created', handleWishCreated);

    return () => {
      isMounted = false;
      eventSource.removeEventListener('wish-created', handleWishCreated);
      eventSource.close();
    };
  }, []);

  // 맨 아래에 있을 때만 새 소원으로 자동 스크롤
  useEffect(() => {
    if (isNearBottomRef.current && bottomAnchorRef.current) {
      bottomAnchorRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [wishes]);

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

  return (
    <>
      <style>{SLIDE_IN_CSS}</style>

      <div
        className={WRAPPER_CLS}
        style={{ maskImage: MASK_GRADIENT, WebkitMaskImage: MASK_GRADIENT }}
      >
        <div
          ref={scrollRef}
          className={SCROLL_AREA_CLS}
          onScroll={handleScroll}
        >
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
          {/* 자동 스크롤 앵커 */}
          <div ref={bottomAnchorRef} />
        </div>
      </div>
    </>
  );
}