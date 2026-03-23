import { useEffect, useState, type CSSProperties } from 'react';
import apiClient from '../../lib/axios';

const REALTIME_STREAM_URL = '/api/v1/wishes/stream';
const INITIAL_REALTIME_WISHES_SIZE = 3;
const MAX_VISIBLE = 10;
const MAX_PENDING_WISHES = 30;
const DISPLAY_INTERVAL_MS = 1000;
const MASK_FADE_TOP_END = '30%';
const MASK_FADE_BOTTOM_START = '40%';
const MASK_GRADIENT = `linear-gradient(to bottom, transparent 0%, black ${MASK_FADE_TOP_END}, black ${MASK_FADE_BOTTOM_START}, transparent 100%)`;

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

const SLIDE_IN_CSS = `
  @keyframes wishSlideIn {
    from { opacity: 0; transform: translateY(1vh); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

const styles = {
  container: {
    position: 'fixed',
    top: '0vh',
    left: '7vw',
    width: '22vw',
    height: '80vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    gap: '0.8vh',
    zIndex: 50,
    pointerEvents: 'none',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '0.5vw',
    padding: '54.5vh 2.5vw',
    maskImage: MASK_GRADIENT,
    WebkitMaskImage: MASK_GRADIENT,
  } satisfies CSSProperties,

  wishItem: {
    animation: 'wishSlideIn 0.4s ease-out',
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: '0.9vw',
    lineHeight: 1.2,
    flexShrink: 0,
    paddingTop: '1.3vh',
  } satisfies CSSProperties,

  wishNickname: {
    color: '#f7d9a7',
    fontWeight: 700,
  } satisfies CSSProperties,

  empty: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: '0.9vw',
    lineHeight: 1.5,
  } satisfies CSSProperties,
} as const;

function isRealtimeWishPayload(value: unknown): value is RealtimeWishEventPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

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
  const deduped = next.filter(
    (wish, index, array) => array.findIndex((candidate) => candidate.id === wish.id) === index
  );

  return deduped.slice(-MAX_VISIBLE);
}

export default function RealtimeWishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [, setPendingWishes] = useState<Wish[]>([]);
  const [statusMessage, setStatusMessage] = useState(
    '실시간 소원이 도착하면 이 영역에 바로 표시됩니다.'
  );

  useEffect(() => {
    let isMounted = true;
    const eventSource = new EventSource(REALTIME_STREAM_URL);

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
        if (response.data.data.length === 0) {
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

        if (!isRealtimeWishPayload(payload)) {
          return;
        }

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

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setPendingWishes((prev) => {
        if (prev.length === 0) {
          return prev;
        }

        const [nextWish, ...rest] = prev;
        setWishes((current) => mergeVisibleWishes(current, [nextWish]));
        return rest;
      });
    }, DISPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <>
      <style>{SLIDE_IN_CSS}</style>

      <div style={styles.container}>
        {wishes.length > 0 ? (
          wishes.map((wish, index) => (
            <div
              key={wish.id}
              style={{
                ...styles.wishItem,
                borderTop: index !== 0 ? '0.05vw solid rgba(255, 255, 255, 0.2)' : 'none',
                marginTop: index !== 0 ? '0.5vh' : '0',
              }}
            >
              <span style={styles.wishNickname}>{wish.user}</span>
              {': '}
              {wish.text}
            </div>
          ))
        ) : (
          <div style={styles.empty}>{statusMessage}</div>
        )}
      </div>
    </>
  );
}
