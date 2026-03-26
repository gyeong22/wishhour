import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import TimeBox from '../components/common/TimeBox';
import GoldButton from '../components/ui/GoldButton';
import { getTimeLeft } from '../utils/countdownUtils';
import DotWorldMap from '../components/common/DotWorldMap';
import KoalaBuilding from '../sections/home/KoalaCharacter';
import ScrollArrow, { SCROLL_ARROW_KEYFRAMES } from '../components/common/ScrollArrow';
import { useNavigate } from 'react-router-dom';
import { getInboxWishesApi } from '../features/users/api';
import { hasStoredAccessToken } from '../lib/axios';

const TOTAL_WISH_COUNT = 9478578941730;
const PARTICIPANT_STREAM_URL = '/api/v1/wishes/stream';
const PARTICIPANT_CLIENT_ID_KEY = 'wishhour:participant-client-id';

type TimeLeft = ReturnType<typeof getTimeLeft>;
type ParticipantStatus = 'connecting' | 'live' | 'error';
type InboxCountStatus = 'idle' | 'loading' | 'ready' | 'error';
type ParticipantCountEventPayload = {
  channel: string;
  count: number;
  timestamp: string;
};

function isParticipantCountPayload(value: unknown): value is ParticipantCountEventPayload {
  if (!value || typeof value !== 'object') return false;
  const payload = value as Record<string, unknown>;
  return (
    typeof payload.channel === 'string' &&
    typeof payload.count === 'number' &&
    typeof payload.timestamp === 'string'
  );
}

function getOrCreateParticipantClientId(): string {
  const stored = window.localStorage.getItem(PARTICIPANT_CLIENT_ID_KEY);
  if (stored && stored.trim().length > 0) return stored;

  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  window.localStorage.setItem(PARTICIPANT_CLIENT_ID_KEY, generated);
  return generated;
}

// ============================================
// Keyframe 애니메이션 — Tailwind으로 표현 불가하여 <style> 유지
// ============================================
const SCROLL_HINT_CSS = `
  @keyframes scrollHintBlink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.15; }
  }
  ${SCROLL_ARROW_KEYFRAMES}
`;

const STATS_TRANSITION =
  'opacity 850ms cubic-bezier(0.22, 1, 0.36, 1), transform 850ms cubic-bezier(0.22, 1, 0.36, 1)';
const EARTH_HOUR_BOX_RADIUS = 'rounded-[3.3vw] md:rounded-[2vw] lg:rounded-[1.3vw]';

// ============================================
// Typography Tokens — EarthHourPage
// 모바일 / 태블릿 / 데스크톱 순서의 텍스트 크기입니다.
// 페이지 전체 글자 크기 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 통계 플레이스홀더 섹션
const EH_TYPO_STATS_LABEL = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.1vw]';
const EH_TYPO_STATS_HEADLINE = 'text-[6.4vw] md:text-[4.2vw] lg:text-[3.2vw]';
const EH_TYPO_STATS_BODY = 'text-[3vw] md:text-[1.8vw] lg:text-[1vw]';
const EH_TYPO_STATS_CARD_TITLE = 'text-[3.6vw] md:text-[1.9vw] lg:text-[1.3vw]';
const EH_TYPO_STATS_CARD_BODY = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.2vw]';
const EH_TYPO_STATS_BUTTON = 'text-[3.2vw] md:text-[1.6vw] lg:text-[1.1vw]';

// 진행 중 히어로 섹션
const EH_TYPO_HERO_TITLE = 'text-[7vw] md:text-[5vw] lg:text-[3.2vw]';
const EH_TYPO_HERO_SUBTITLE = 'text-[4.6vw] md:text-[3vw] lg:text-[1.8vw]';
const EH_TYPO_HERO_DEADLINE = 'text-[3.5vw] md:text-[2.5vw] lg:text-[1.5vw]';
const EH_TYPO_HERO_SCROLL_HINT = 'text-[3.5vw] md:text-[3vw] lg:text-[1.3vw]';

// 종료 화면
const EH_TYPO_END_TITLE = 'text-[5.6vw] md:text-[3.6vw] lg:text-[2.8vw]';
const EH_TYPO_END_SUMMARY = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.3vw]';
const EH_TYPO_END_COUNT = 'text-[3.2vw] md:text-[2.1vw] lg:text-[1.6vw]';

// ============================================
// Line-Height Tokens — EarthHourPage
// 텍스트 블록별 행간 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 통계 섹션 제목 행간
const EH_LEADING_STATS_HEADLINE = 'leading-[1.08]';
// 일반 설명 문단 행간
const EH_LEADING_STATS_BODY = 'leading-[1.5]';
// 카드 제목처럼 두 줄로 보이는 짧은 카피 행간
const EH_LEADING_STATS_CARD_TITLE = 'leading-[1.4]';
// 히어로 중앙 소개 문구 행간
const EH_LEADING_HERO_SUBTITLE = 'leading-relaxed';

// ============================================
// Spacing Tokens — EarthHourPage
// 이미지 간격과 크기 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 스토리 본문에서 문단 묶음이 바뀔 때 들어가는 상단 여백
const EH_SPACE_STORY_PARAGRAPH_GAP = 'mt-[1vw] md:mt-[0.8vw] lg:mt-[0.6vw]';
// 통계 카드에서 강조 수치가 위 설명과 떨어지는 간격
const EH_SPACE_STATS_HIGHLIGHT_GAP = 'mt-[1vw] md:mt-[0.8vw] lg:mt-[0.6vw]';
// 타이틀과 이미지 사이 간격
const EARTH_HOUR_STORY_TITLE_TO_IMAGE_GAP = 'mt-[3vw] md:mt-[3vw] lg:mt-[2vw]';
// 이미지 좌우 여백
const EARTH_HOUR_STORY_IMAGE_MARGIN_X = 'px-[0vw] md:px-[0vw] lg:px-[0vw]';
// 이미지 상하 여백
const EARTH_HOUR_STORY_IMAGE_MARGIN_Y = 'pt-[0vw] pb-[5vw] md:pb-[4vw] lg:pb-[2.3vw]';
// 이미지 최대 너비
const EARTH_HOUR_STORY_IMAGE_MAX_WIDTH = 'max-w-[560px]';

function EarthHourStorySky() {
  return (
    <div className={`${EARTH_HOUR_STORY_IMAGE_MARGIN_X} ${EARTH_HOUR_STORY_IMAGE_MARGIN_Y}`}>
      <img
        src="/EarthHourImage2.png"
        alt="지구 일러스트"
        className={`mx-auto w-full ${EARTH_HOUR_STORY_IMAGE_MAX_WIDTH} aspect-[16/9] rounded-[2.4vw] border-[0.05vw] border-white/12 object-cover shadow-[0_0.5vw_1.5vw_rgba(0,0,0,0.16)] ${EARTH_HOUR_BOX_RADIUS}`}
      />
    </div>
  );
}

// ============================================
// 타이핑 효과 훅
// ============================================
const TW_LINE1 = '2026 어스아워가';
const TW_LINE2 = '다가오는중...';
const TW_TOTAL = TW_LINE1.length + TW_LINE2.length;

function useTypewriter(isActive: boolean, speedMs = 120) {
  const [count, setCount] = useState(0);
  const idRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isActive || idRef.current !== null) return;

    idRef.current = setInterval(() => {
      setCount(c => {
        if (c >= TW_TOTAL) {
          clearInterval(idRef.current!);
          idRef.current = null;
          return c;
        }
        return c + 1;
      });
    }, speedMs);
  }, [isActive, speedMs]);

  useEffect(() => () => { if (idRef.current) clearInterval(idRef.current); }, []);

  return {
    line1: TW_LINE1.slice(0, Math.min(count, TW_LINE1.length)),
    line2: count > TW_LINE1.length ? TW_LINE2.slice(0, count - TW_LINE1.length) : '',
    isLine2Started: count > TW_LINE1.length,
    isDone: count >= TW_TOTAL,
  };
}

// ============================================
// 통계 섹션 — 스크롤 진입 시 fade-in
// ============================================
function StatsPlaceholderSection({
  isVisible,
  sectionRef,
  participantCountText,
  isAuthenticated,
  inboxWishCount,
  inboxCountStatus,
  onLoginClick,
  onOpenMyPageClick,
}: {
  isVisible: boolean;
  sectionRef: RefObject<HTMLElement | null>;
  participantCountText: string;
  isAuthenticated: boolean;
  inboxWishCount: number | null;
  inboxCountStatus: InboxCountStatus;
  onLoginClick: () => void;
  onOpenMyPageClick: () => void;
}) {
  const { line1, line2, isLine2Started } = useTypewriter(isVisible);

  const dynamicStyle = useMemo<CSSProperties>(
    () => ({
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(2vw)',
      transition: STATS_TRANSITION,
      willChange: isVisible ? 'auto' : 'opacity, transform',
    }),
    [isVisible],
  );

  const inboxWishCountText =
    inboxCountStatus === 'loading'
      ? '집계 중...'
      : inboxCountStatus === 'error'
        ? '불러오지 못했어요'
        : `${(inboxWishCount ?? 0).toLocaleString()}개`;

  return (
    <section
      ref={sectionRef}
      aria-label="지구를 위한 다음 통계 영역"
      className="relative flex min-h-screen items-center justify-center px-[5vw] py-[10vw] md:px-[5vw] md:py-[6vw] lg:px-[4vw] lg:py-[5vw]"
    >
      <style>{`
        @keyframes tw-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .tw-cursor { animation: tw-blink 0.9s step-end infinite; }
      `}</style>

      <div
        className="grid w-[90vw] grid-cols-1 gap-[3vw] md:w-[80vw] md:gap-[2vw] lg:w-[72vw] lg:grid-cols-[1.15fr_0.85fr] lg:gap-[1.5vw]"
        style={dynamicStyle}
      >
        {/* 히어로 카드 */}
        <article
          className={`flex flex-col justify-between border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[5vw] shadow-[0_0.7vw_1.8vw_rgba(0,0,0,0.14)] md:p-[3vw] lg:min-h-[34vw] lg:p-[2.4vw] ${EARTH_HOUR_BOX_RADIUS}`}
        >
          <div>
            <p
              className={`m-0 uppercase tracking-[0.28vw] text-white/60 md:tracking-[0.18vw] lg:tracking-[0.14vw] ${EH_TYPO_STATS_LABEL}`}
            >
              Next Section
            </p>
            <h2
              className={`mt-[1.6vw] font-bold text-white md:mt-[1vw] lg:mt-[0.8vw] ${EH_TYPO_STATS_HEADLINE} ${EH_LEADING_STATS_HEADLINE}`}
            >
              {line1}
              {!isLine2Started && <span className="tw-cursor">|</span>}
              {isLine2Started && (
                <>
                  <br />
                  {line2}
                  <span className="tw-cursor">|</span>
                </>
              )}
            </h2>
          </div>
          <div
            className={`text-white/70 ${EH_TYPO_STATS_BODY} ${EH_LEADING_STATS_BODY} ${EARTH_HOUR_STORY_TITLE_TO_IMAGE_GAP}`}
          >
            <EarthHourStorySky />
            <p className="m-0">어스아워는 매년 3월 마지막 , 1시간 동안 불을 끄며</p>
            <p className="m-0">지구 환경 보호의 의미를 되새기는 글로벌 캠페인입니다.</p>
            <p className={`m-0 ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>하지만 그 1시간 동안,</p>
            <p className="m-0">사람들의 마음은 어디에도 남지 않습니다.</p>
            <p className={`m-0 ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>우리 서비스는 그 순간을 기록하고,</p>
            <p className="m-0">서로의 소원을 연결하는 공간입니다.</p>
            <p className={`m-0 ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>지금, 누군가를 위해 소원을 남겨보세요.</p>
          </div>
        </article>

        {/* 서브 카드 그리드 */}
        <div className="grid grid-rows-2 gap-[2vw] md:gap-[1.6vw] lg:gap-[1.2vw]">
          {/* 어스아워 전 */}
          <article
            className={`flex flex-col border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[3.5vw] md:p-[2.3vw] lg:p-[1.8vw] ${EARTH_HOUR_BOX_RADIUS}`}
          >
            <p className={`text-white/60 uppercase ${EH_TYPO_STATS_LABEL}`}>
              어스아워 전
            </p>

            <p className={`mt-[0.8vw] font-bold text-white ${EH_TYPO_STATS_CARD_TITLE}`}>
              소원을 남겨보세요
            </p>

            <p className={`mt-[0.6vw] text-white/70 ${EH_TYPO_STATS_CARD_BODY} ${EH_TYPO_STATS_BODY}`}>
              대상에게 빈 소원은 실시간으로 반영됩니다
            </p>

            <div className={`mt-[0.8vw] space-y-[0.3vw] text-white/80 ${EH_TYPO_STATS_BODY}`}>
              <p>• 대상에게 보내는 소원</p>
              <p>• 나에게 전해질 소원</p>
            </div>

            <p className={`${EH_SPACE_STATS_HIGHLIGHT_GAP} font-semibold text-[#efc598] ${EH_TYPO_STATS_CARD_TITLE}`}>
              {participantCountText}
            </p>

            {/* <p className={`${EH_SPACE_STATS_HIGHLIGHT_GAP} font-semibold text-[#efc598] ${EH_TYPO_STATS_CARD_TITLE}`}>
              1,245명 참여 중
            </p> */}
          </article>

          {/* 어스아워 후 */}
          <article
            className={`flex flex-col border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] p-[3.5vw] md:p-[2.3vw] lg:p-[1.8vw] ${EARTH_HOUR_BOX_RADIUS}`}
          >
            <p className={`text-white/60 uppercase ${EH_TYPO_STATS_LABEL}`}>
              어스아워 후
            </p>

            <p className={`mt-[0.8vw] font-bold text-white ${EH_TYPO_STATS_CARD_TITLE} ${EH_LEADING_STATS_CARD_TITLE}`}>
              소원의 통계와
              <br />
              나에게 도착한 소원을 확인해보세요
            </p>

            <p className={`mt-[0.8vw] text-white/70 ${EH_TYPO_STATS_BODY} ${EH_LEADING_STATS_BODY}`}>
              {isAuthenticated
                ? `내가 받은 소원: ${inboxWishCountText}`
                : '로그인하면 내가 받은 소원의 개수를 미리 확인할 수 있습니다'}
            </p>

            {isAuthenticated ? (
              <GoldButton
                onClick={onOpenMyPageClick}
                textColor="#000000"
                className={`mt-[1.2vw] w-fit px-[1.6vw] py-[0.8vw] font-semibold hover:scale-105 ${EH_TYPO_STATS_BUTTON} ${EARTH_HOUR_BOX_RADIUS}`}
                style={{ transition: 'background 0.15s ease, opacity 0.3s ease, transform 0.15s ease' }}
              >
                마이페이지에서 확인하기
              </GoldButton>
            ) : (
              <GoldButton
                onClick={onLoginClick}
                textColor="#000000"
                className={`mt-[1.2vw] w-fit px-[1.6vw] py-[0.8vw] font-semibold hover:scale-105 ${EH_TYPO_STATS_BUTTON} ${EARTH_HOUR_BOX_RADIUS}`}
                style={{ transition: 'background 0.15s ease, opacity 0.3s ease, transform 0.15s ease' }}
              >
                로그인하고 확인하기
              </GoldButton>
            )}
          </article>
        </div>

      </div>

      {/* 위 화살표 */}
      <ScrollArrow direction="up" />
    </section>
  );
}

// ============================================
// 스크롤 화살표
// ============================================

// ============================================
// 개발용 토글 버튼
// ============================================
/*
function DevToggleButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-[3vw] right-[3vw] z-10 cursor-pointer rounded-[0.6vw] border-[0.05vw] border-white/20 bg-white/10 px-[2vw] py-[1vw] text-white/50 md:bottom-[2vw] md:right-[2vw] md:rounded-[0.4vw] md:px-[1.2vw] md:py-[0.5vw] lg:bottom-[1.5vw] lg:right-[1.5vw] lg:rounded-[0.3vw] lg:px-[0.9vw] lg:py-[0.4vw] ${EH_TYPO_DEV_BUTTON}`}
    >
      {label}
    </button>
  );
}
*/

// ============================================
// 메인 페이지
// ============================================
export default function EarthHourPage() {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft);
  // const [debugEnded, setDebugEnded] = useState(false);
  const [isStatsVisible, setIsStatsVisible] = useState(false);
  const [participantCount, setParticipantCount] = useState<number | null>(null);
  const [participantStatus, setParticipantStatus] = useState<ParticipantStatus>('connecting');
  const [isAuthenticated, setIsAuthenticated] = useState(() => hasStoredAccessToken());
  const [inboxWishCount, setInboxWishCount] = useState<number | null>(null);
  const [inboxCountStatus, setInboxCountStatus] = useState<InboxCountStatus>('idle');
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const headerFadeFrameRef = useRef<number | null>(null);
  const autoScrollDirectionRef = useRef<'down' | 'up' | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const hasArrivedAtStatsRef = useRef(false);

  useEffect(() => {
    const clientId = getOrCreateParticipantClientId();
    const streamUrl = `${PARTICIPANT_STREAM_URL}?clientId=${encodeURIComponent(clientId)}`;
    const eventSource = new EventSource(streamUrl);

    const handleParticipantCount = (event: Event) => {
      const messageEvent = event as MessageEvent<string>;
      try {
        const payload = JSON.parse(messageEvent.data) as unknown;
        if (!isParticipantCountPayload(payload)) return;
        setParticipantCount(payload.count);
        setParticipantStatus('live');
      } catch (error) {
        console.error('Failed to parse participant count event.', error);
      }
    };

    eventSource.addEventListener('participant-count', handleParticipantCount);
    eventSource.onerror = () => {
      setParticipantStatus('error');
    };

    return () => {
      eventSource.removeEventListener('participant-count', handleParticipantCount);
      eventSource.close();
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncAuthState = () => {
      setIsAuthenticated(hasStoredAccessToken());
    };

    window.addEventListener('focus', syncAuthState);
    window.addEventListener('storage', syncAuthState);

    return () => {
      window.removeEventListener('focus', syncAuthState);
      window.removeEventListener('storage', syncAuthState);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setInboxWishCount(null);
      setInboxCountStatus('idle');
      return;
    }

    let cancelled = false;

    const loadInboxWishCount = async () => {
      setInboxCountStatus('loading');
      try {
        const response = await getInboxWishesApi({ page: 0, size: 1 });
        if (!response.success) {
          throw new Error(response.message ?? 'Failed to load inbox wish count');
        }

        if (!cancelled) {
          setInboxWishCount(response.data?.totalElements ?? 0);
          setInboxCountStatus('ready');
        }
      } catch {
        if (!cancelled) {
          setInboxWishCount(null);
          setInboxCountStatus('error');
        }
      }
    };

    void loadInboxWishCount();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const statsSection = statsSectionRef.current;
    if (!statsSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStatsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(statsSection);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateHeaderTitle = () => {
      const projectTitle = document.getElementById('project-title');
      if (!projectTitle) return;

      const fadeDistance = window.innerWidth * 0.1;
      const nextOpacity = Math.max(0, 1 - window.scrollY / fadeDistance);

      projectTitle.style.opacity = `${nextOpacity}`;
      projectTitle.style.visibility = nextOpacity > 0.02 ? 'visible' : 'hidden';
    };

    const handleScroll = () => {
      if (headerFadeFrameRef.current !== null) return;

      headerFadeFrameRef.current = window.requestAnimationFrame(() => {
        updateHeaderTitle();
        headerFadeFrameRef.current = null;
      });
    };

    updateHeaderTitle();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);

      if (headerFadeFrameRef.current !== null) {
        window.cancelAnimationFrame(headerFadeFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('earth-hour-scroll-hidden');
    document.body.classList.add('earth-hour-scroll-hidden');

    return () => {
      document.documentElement.classList.remove('earth-hour-scroll-hidden');
      document.body.classList.remove('earth-hour-scroll-hidden');
    };
  }, []);

  const isEnded =
    timeLeft.days === 0 &&
    timeLeft.hours === 0 &&
    timeLeft.minutes === 0 &&
    timeLeft.seconds === 0;
  const participantCountText =
    participantCount !== null
      ? `${participantCount.toLocaleString()}명 참여 중`
      : participantStatus === 'error'
        ? '연결 지연'
        : '집계 중...';
  const handleGoToLogin = () => {
    navigate('/login?redirect=/earthhour');
  };
  const handleGoToMyPage = () => {
    navigate('/mypage');
  };

  useEffect(() => {
    if (isEnded) return;

    const handleAutoScrollAssist = () => {
      const statsSection = statsSectionRef.current;
      if (!statsSection) return;

      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollYRef.current;
      const triggerScrollY = window.innerWidth * 0.015;
      const releaseScrollY = window.innerWidth * 0.01;

      const heroTop = 0;
      const autoScrollTargetY = document.documentElement.scrollHeight - window.innerHeight;
      const isScrollingDown = currentScrollY > previousScrollY;
      const isScrollingUp = currentScrollY < previousScrollY;

      if (currentScrollY >= autoScrollTargetY * 0.9 && autoScrollDirectionRef.current === 'down') {
        hasArrivedAtStatsRef.current = true;
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
      }

      if (currentScrollY <= releaseScrollY) {
        autoScrollDirectionRef.current = null;
        hasArrivedAtStatsRef.current = false;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
      }

      if (autoScrollDirectionRef.current === 'down' && isScrollingUp) {
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
        lastScrollYRef.current = currentScrollY;
        return;
      }
      if (autoScrollDirectionRef.current === 'up' && isScrollingDown) {
        autoScrollDirectionRef.current = null;
        if (autoScrollTimerRef.current !== null) {
          window.clearTimeout(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (autoScrollDirectionRef.current === 'down' && currentScrollY < autoScrollTargetY * 0.9) {
        window.scrollTo({ top: autoScrollTargetY, behavior: 'smooth' });
        lastScrollYRef.current = currentScrollY;
        return;
      }
      if (autoScrollDirectionRef.current === 'up' && currentScrollY > releaseScrollY) {
        window.scrollTo({ top: heroTop, behavior: 'smooth' });
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const shouldAssistDown =
        isScrollingDown &&
        currentScrollY >= triggerScrollY &&
        currentScrollY < autoScrollTargetY &&
        autoScrollDirectionRef.current === null;

      const shouldAssistUp =
        isScrollingUp &&
        currentScrollY > triggerScrollY &&
        autoScrollDirectionRef.current === null &&
        hasArrivedAtStatsRef.current &&
        autoScrollTimerRef.current === null;

      if (!shouldAssistDown && !shouldAssistUp) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const nextDirection = shouldAssistDown ? 'down' : 'up';
      const nextTargetY = shouldAssistDown ? autoScrollTargetY : heroTop;

      autoScrollDirectionRef.current = nextDirection;
      window.scrollTo({
        top: nextTargetY,
        behavior: 'smooth',
      });

      if (autoScrollTimerRef.current !== null) {
        window.clearTimeout(autoScrollTimerRef.current);
      }

      autoScrollTimerRef.current = window.setTimeout(() => {
        autoScrollTimerRef.current = null;
      }, 900);

      lastScrollYRef.current = currentScrollY;
    };

    lastScrollYRef.current = window.scrollY;
    window.addEventListener('scroll', handleAutoScrollAssist, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleAutoScrollAssist);

      if (autoScrollTimerRef.current !== null) {
        window.clearTimeout(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
    };
  }, [isEnded]);

  return (
    <CityBackground fixedToViewport scrollable contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {isEnded ? (
        <>
          {/* ============================================ */}
          {/* 종료 화면                                     */}
          {/* ============================================ */}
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
                  {TOTAL_WISH_COUNT.toLocaleString()}
                </span>
                개
              </p>

              <div className="absolute left-1/2 top-[30%] w-[75%] -translate-x-1/2 md:w-[55%] lg:w-[40%]">
                <DotWorldMap />
              </div>
            </div>
          </section>

          <KoalaBuilding text="우리가 해냈어...!" isBubbleVisible />

          {/*
          <DevToggleButton
            label="[DEV] 카운트다운 보기"
            onClick={() => setDebugEnded(false)}
          />
          */}
        </>
      ) : (
        <div className="min-h-[200vh]">
          {/* ============================================ */}
          {/* 히어로 섹션 — 카운트다운                       */}
          {/* ============================================ */}
          <section className="relative min-h-screen">
            <style>{SCROLL_HINT_CSS}</style>
            <div className="relative z-10 flex h-screen flex-col items-center justify-center text-center">
              <h1
                className={`absolute left-1/2 top-[25%] m-0 -translate-x-1/2 whitespace-nowrap font-normal tracking-[0.8vw] text-white md:tracking-[0.5vw] lg:tracking-[0.4vw] ${EH_TYPO_HERO_TITLE}`}
              >
                지구를 위한 한 시간
              </h1>

              <p
                className={`absolute left-1/2 top-[35%] m-0 -translate-x-1/2 whitespace-nowrap text-center text-white/85 ${EH_TYPO_HERO_SUBTITLE} ${EH_LEADING_HERO_SUBTITLE}`}
              >
                불을 끄고
                <br />
                별에게 소원을 빌어봐
              </p>

              <p
                className={`absolute left-1/2 top-[48%] m-0 -translate-x-1/2 whitespace-nowrap text-white/75 ${EH_TYPO_HERO_DEADLINE}`}
              >
                3월 28일 오후 8:30까지
              </p>

              <div className="absolute left-1/2 top-[55%] flex -translate-x-1/2 items-start gap-[1.34vw] md:gap-[0.87vw] lg:gap-[0.67vw]">
                <TimeBox value={timeLeft.days} label="day" />
                <TimeBox value={timeLeft.hours} label="hours" />
                <TimeBox value={timeLeft.minutes} label="minutes" />
                <TimeBox value={timeLeft.seconds} label="seconds" />
              </div>

              {/* 스크롤 유도 텍스트 */}
              <p
                className={`pointer-events-none absolute bottom-[20vh] left-1/2 z-[11] m-0 -translate-x-1/2 whitespace-nowrap tracking-[0.2vw] text-white/40 md:tracking-[0.14vw] lg:tracking-[0.1vw] [animation:scrollHintBlink_2s_ease-in-out_infinite] ${EH_TYPO_HERO_SCROLL_HINT}`}
              >
                아래로 스크롤해보세요
              </p>

              {/* 아래 화살표 */}
              <ScrollArrow />
            </div>
          </section>

          {/* ============================================ */}
          {/* 통계 플레이스홀더 섹션                         */}
          {/* ============================================ */}
          <StatsPlaceholderSection
            isVisible={isStatsVisible}
            sectionRef={statsSectionRef}
            participantCountText={participantCountText}
            isAuthenticated={isAuthenticated}
            inboxWishCount={inboxWishCount}
            inboxCountStatus={inboxCountStatus}
            onLoginClick={handleGoToLogin}
            onOpenMyPageClick={handleGoToMyPage}
          />

          {/*
          <DevToggleButton
            label="[DEV] 종료 화면 보기"
            onClick={() => setDebugEnded(true)}
          />
          */}
        </div>
      )}
    </CityBackground>
  );
}
