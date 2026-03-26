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

function easeInOutCubic(progress: number): number {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

function cancelAutoScrollAnimation(animationFrameRef: { current: number | null }) {
  if (animationFrameRef.current === null) return;
  window.cancelAnimationFrame(animationFrameRef.current);
  animationFrameRef.current = null;
}

function startAutoScrollAnimation({
  targetY,
  animationFrameRef,
}: {
  targetY: number;
  animationFrameRef: { current: number | null };
}) {
  cancelAutoScrollAnimation(animationFrameRef);

  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 1) {
    window.scrollTo({ top: targetY, behavior: 'auto' });
    return;
  }

  const durationMs = Math.min(1100, Math.max(600, 380 + Math.abs(distance) * 0.45));
  const startTime = performance.now();

  const animate = (timestamp: number) => {
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / durationMs, 1);
    const easedProgress = easeInOutCubic(progress);

    window.scrollTo({
      top: startY + distance * easedProgress,
      behavior: 'auto',
    });

    if (progress < 1) {
      animationFrameRef.current = window.requestAnimationFrame(animate);
      return;
    }

    animationFrameRef.current = null;
  };

  animationFrameRef.current = window.requestAnimationFrame(animate);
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
const BUTTON_RADIUS = 'rounded-[2.3vw] md:rounded-[1.2vw] lg:rounded-[0.7vw]';

// ============================================
// Typography Tokens — EarthHourPage
// 모바일 / 태블릿 / 데스크톱 순서의 텍스트 크기입니다.
// 페이지 전체 글자 크기 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 통계 플레이스홀더 섹션
const EH_TYPO_STATS_LABEL = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.1vw]';
const EH_TYPO_STATS_HEADLINE = 'text-[6.4vw] md:text-[4.2vw] lg:text-[3.2vw]';
const EH_TYPO_STATS_BODY = 'text-[3vw] md:text-[1.8vw] lg:text-[1vw]';
const EH_TYPO_STATS_CARD_TITLE = 'text-[3.6vw] md:text-[2.4vw] lg:text-[1.3vw]';
const EH_TYPO_STATS_CARD_BODY = 'text-[3.5vw] md:text-[1.8vw] lg:text-[1.2vw]';
const EH_TYPO_STATS_BUTTON = 'text-[3.2vw] md:text-[1.6vw] lg:text-[1.1vw]';

const EH_SIZE_STATS_BUTTON = 'px-[1.6vw] py-[0.8vw] md:px-[1.6vw] md:py-[0.8vw] lg:px-[1.6vw] lg:py-[0.9vw]';
const EH_SIZE_STATS_LOGIN_BUTTON = 'px-[3vw] py-[2.5vw] md:px-[1.6vw] md:py-[1.6vw] lg:px-[1.2vw] lg:py-[0.7vw]';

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
// 행간조절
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
// Card Size Tokens — EarthHourPage
// 통계 카드 크기와 카드 레이아웃 폭 조정은 아래 상수만 수정하면 됩니다.
// ============================================

const EH_SIZE_STATS_LAYOUT = 'w-[90vw] md:w-[60vw] lg:w-[60vw]';
const EH_SIZE_STATS_LAYOUT_GAP = 'gap-[3vw] md:gap-[2vw] lg:gap-[1.5vw]';
const EH_SIZE_STATS_HERO_CARD = 'p-[5vw] md:p-[3vw] lg:min-h-[34vw] lg:p-[2.4vw]';
const EH_SIZE_STATS_SUBCARD_GRID_GAP = 'gap-[3vw] md:gap-[1.6vw] lg:gap-[1.2vw]';
const EH_SIZE_STATS_SUBCARD = 'p-[3.5vw] md:p-[2.3vw] lg:p-[1.8vw]';
const EH_LAYOUT_STATS_SECTION_PADDING = 'px-[5vw] py-[10vw] md:px-[5vw] md:py-[6vw] lg:px-[4vw] lg:py-[5vw]';

// ============================================
// Countdown Tokens — EarthHourPage
// EarthHour 페이지 전용 카운트다운 크기 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 카운트다운 박스들 사이의 가로 간격
const EH_COUNTDOWN_GROUP_GAP = 'gap-[1.34vw] md:gap-[0.87vw] lg:gap-[0.67vw]';
// 숫자 박스와 라벨 사이의 세로 간격
const EH_COUNTDOWN_INNER_GAP = 'gap-[0.45vw] md:gap-[0.36vw] lg:gap-[0.3vw]';
// 카운트다운 숫자 박스 크기 + 숫자 글자 크기
const EH_COUNTDOWN_BOX =
  'h-[10vw] min-w-[10vw] rounded-[1.2vw] border-[0.11vw] p-[0.6vw] text-[6vw] ' +
  'md:h-[6vw] md:min-w-[6vw] md:rounded-[0.7vw] md:border-[0.08vw] md:p-[0.48vw] md:text-[4vw] ' +
  'lg:h-[4.3vw] lg:min-w-[4.3vw] lg:rounded-[0.4vw] lg:border-[0.07vw] lg:p-[0.4vw] lg:text-[3vw]';
// 카운트다운 라벨 글자 크기
const EH_COUNTDOWN_LABEL =
  'text-[3.2vw] tracking-[0.11vw] md:text-[1.6vw] md:tracking-[0.08vw] lg:text-[1vw] lg:tracking-[0.07vw]';

// ============================================
// Spacing Tokens — EarthHourPage
// 이미지 간격과 크기 조정은 아래 상수만 수정하면 됩니다.
// ============================================

// 스토리 본문에서 문단 묶음이 바뀔 때 들어가는 상단 여백
const EH_SPACE_STORY_PARAGRAPH_GAP = 'mt-[3vw] md:mt-[2vw] lg:mt-[0.6vw]';
const EH_SPACE_STORY_PARAGRAPH_MARGIN = 'm-0 md:m-0 lg:m-0' ;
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

function StatsStoryCard({
  line1,
  line2,
  isLine2Started,
}: {
  line1: string;
  line2: string;
  isLine2Started: boolean;
}) {
  return (
    <article
      className={`flex flex-col justify-between border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] shadow-[0_0.7vw_1.8vw_rgba(0,0,0,0.14)] ${EH_SIZE_STATS_HERO_CARD} ${EARTH_HOUR_BOX_RADIUS}`}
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
        <p className={EH_SPACE_STORY_PARAGRAPH_MARGIN}>어스아워는 매년 3월 마지막, 1시간 동안 불을 끄며</p>
        <p className={EH_SPACE_STORY_PARAGRAPH_MARGIN}>지구 환경 보호의 의미를 되새기는 글로벌 캠페인입니다.</p>
        <p className={`${EH_SPACE_STORY_PARAGRAPH_MARGIN} ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>하지만 그 1시간 동안,</p>
        <p className={EH_SPACE_STORY_PARAGRAPH_MARGIN}>사람들의 마음은 어디에도 남지 않습니다.</p>
        <p className={`${EH_SPACE_STORY_PARAGRAPH_MARGIN} ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>우리 서비스는 그 순간을 기록하고,</p>
        <p className={EH_SPACE_STORY_PARAGRAPH_MARGIN}>서로의 소원을 연결하는 공간입니다.</p>
        <p className={`${EH_SPACE_STORY_PARAGRAPH_MARGIN} ${EH_SPACE_STORY_PARAGRAPH_GAP}`}>지금, 누군가를 위해 소원을 남겨보세요.</p>
      </div>
    </article>
  );
}

function StatsSummaryCards({
  participantCountText,
  isAuthenticated,
  inboxWishCountText,
  onLoginClick,
  onOpenMyPageClick,
}: {
  participantCountText: string;
  isAuthenticated: boolean;
  inboxWishCountText: string;
  onLoginClick: () => void;
  onOpenMyPageClick: () => void;
}) {
  return (
    <div className={`grid grid-rows-2 ${EH_SIZE_STATS_SUBCARD_GRID_GAP}`}>
      <article
        className={`flex flex-col border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] ${EH_SIZE_STATS_SUBCARD} ${EARTH_HOUR_BOX_RADIUS}`}
      >
        <p className={`text-white/60 uppercase ${EH_TYPO_STATS_LABEL}`}>어스아워 전</p>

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
      </article>

      <article
        className={`flex flex-col border-[0.05vw] border-white/15 bg-[rgba(14,18,37,0.62)] ${EH_SIZE_STATS_SUBCARD} ${EARTH_HOUR_BOX_RADIUS}`}
      >
        <p className={`text-white/60 uppercase ${EH_TYPO_STATS_LABEL}`}>어스아워 후</p>

        <p className={`mt-[0.8vw] font-bold text-white ${EH_TYPO_STATS_CARD_TITLE} ${EH_LEADING_STATS_CARD_TITLE}`}>
          나에게 도착한 소원을  <br />확인해보세요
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
            className={`mt-[1.2vw] w-fit font-semibold ${EH_TYPO_STATS_BUTTON} ${EH_SIZE_STATS_BUTTON} ${EARTH_HOUR_BOX_RADIUS}`}
            style={{ transition: 'background 0.15s ease, opacity 0.3s ease, transform 0.15s ease' }}
          >
            마이페이지에서 확인하기
          </GoldButton>
        ) : (
          <GoldButton
            onClick={onLoginClick}
            textColor="#000000"
            className={`mt-[1.2vw] w-fit font-semibold ${EH_TYPO_STATS_BUTTON} ${EH_SIZE_STATS_LOGIN_BUTTON} ${BUTTON_RADIUS}`}
            style={{ transition: 'background 0.15s ease, opacity 0.3s ease, transform 0.15s ease' }}
          >
            로그인하고 확인하기
          </GoldButton>
        )}
      </article>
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
  storySectionRef,
  summarySectionRef,
  desktopSectionRef,
  onScrollToHero,
  onScrollToStorySection,
  onScrollToSummarySection,
  participantCountText,
  isAuthenticated,
  inboxWishCount,
  inboxCountStatus,
  onLoginClick,
  onOpenMyPageClick,
}: {
  isVisible: boolean;
  sectionRef: RefObject<HTMLDivElement | null>;
  storySectionRef: RefObject<HTMLElement | null>;
  summarySectionRef: RefObject<HTMLElement | null>;
  desktopSectionRef: RefObject<HTMLElement | null>;
  onScrollToHero: () => void;
  onScrollToStorySection: () => void;
  onScrollToSummarySection: () => void;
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
    <div ref={sectionRef} aria-label="지구를 위한 다음 통계 영역" role="region">
      <style>{`
        @keyframes tw-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .tw-cursor { animation: tw-blink 0.9s step-end infinite; }
      `}</style>

      <section
        ref={storySectionRef}
        aria-label="지구를 위한 다음 통계 영역 소개"
        className={`relative flex min-h-screen items-center justify-center lg:hidden ${EH_LAYOUT_STATS_SECTION_PADDING}`}
      >
        <ScrollArrow direction="up" onClick={onScrollToHero} className="absolute top-[9vh] left-1/2 z-[11] -translate-x-1/2 lg:hidden" />
        <div className={`w-full ${EH_SIZE_STATS_LAYOUT}`} style={dynamicStyle}>
          <StatsStoryCard line1={line1} line2={line2} isLine2Started={isLine2Started} />
        </div>
        <ScrollArrow direction="down" onClick={onScrollToSummarySection} className="absolute bottom-[9vh] left-1/2 z-[11] -translate-x-1/2 lg:hidden" />
      </section>

      <section
        ref={summarySectionRef}
        aria-label="지구를 위한 다음 통계 영역 요약"
        className={`relative flex min-h-screen items-center justify-center lg:hidden ${EH_LAYOUT_STATS_SECTION_PADDING}`}
      >
        <ScrollArrow direction="up" onClick={onScrollToStorySection} className="absolute top-[9vh] left-1/2 z-[11] -translate-x-1/2 lg:hidden" />
        <div className={`w-full ${EH_SIZE_STATS_LAYOUT}`} style={dynamicStyle}>
          <StatsSummaryCards
            participantCountText={participantCountText}
            isAuthenticated={isAuthenticated}
            inboxWishCountText={inboxWishCountText}
            onLoginClick={onLoginClick}
            onOpenMyPageClick={onOpenMyPageClick}
          />
        </div>
      </section>

      <section
        ref={desktopSectionRef}
        aria-label="지구를 위한 다음 통계 영역"
        className={`relative hidden min-h-screen items-center justify-center lg:flex ${EH_LAYOUT_STATS_SECTION_PADDING}`}
      >
        <div
          className={`grid grid-cols-1 ${EH_SIZE_STATS_LAYOUT} ${EH_SIZE_STATS_LAYOUT_GAP} lg:grid-cols-[1.15fr_0.85fr]`}
          style={dynamicStyle}
        >
          <StatsStoryCard line1={line1} line2={line2} isLine2Started={isLine2Started} />
          <StatsSummaryCards
            participantCountText={participantCountText}
            isAuthenticated={isAuthenticated}
            inboxWishCountText={inboxWishCountText}
            onLoginClick={onLoginClick}
            onOpenMyPageClick={onOpenMyPageClick}
          />
        </div>
        <ScrollArrow direction="up" />
      </section>
    </div>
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
  const statsSectionRef = useRef<HTMLDivElement | null>(null);
  const statsStorySectionRef = useRef<HTMLElement | null>(null);
  const statsSummarySectionRef = useRef<HTMLElement | null>(null);
  const statsDesktopSectionRef = useRef<HTMLElement | null>(null);
  const headerFadeFrameRef = useRef<number | null>(null);
  const autoScrollDirectionRef = useRef<'down' | 'up' | null>(null);
  const autoScrollTargetRef = useRef<number | null>(null);
  const autoScrollAnimationFrameRef = useRef<number | null>(null);
  const autoScrollTimerRef = useRef<number | null>(null);
  const autoScrollIgnoreDirectionRef = useRef<'down' | 'up' | null>(null);
  const autoScrollIgnoreUntilRef = useRef(0);
  const activeAutoScrollSectionIndexRef = useRef(0);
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

  const getAutoScrollTargets = (): number[] => {
    const statsSection = statsSectionRef.current;
    if (!statsSection) return [0];

    const isDesktop = window.innerWidth >= 1024;

    return Array.from(
      new Set(
        [
          0,
          ...(isDesktop
            ? [statsDesktopSectionRef.current?.offsetTop ?? statsSection.offsetTop]
            : [
                statsStorySectionRef.current?.offsetTop ?? statsSection.offsetTop,
                statsSummarySectionRef.current?.offsetTop,
              ]),
        ].filter((target): target is number => typeof target === 'number'),
      ),
    ).sort((a, b) => a - b);
  };

  const getClosestAutoScrollTargetIndex = (scrollY: number, targets: number[]): number => {
    return targets.reduce((closestIndex, target, index) => {
      return Math.abs(target - scrollY) < Math.abs(targets[closestIndex] - scrollY)
        ? index
        : closestIndex;
    }, 0);
  };

  const clearAutoScrollState = () => {
    if (autoScrollTimerRef.current !== null) {
      window.clearTimeout(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    cancelAutoScrollAnimation(autoScrollAnimationFrameRef);
    autoScrollDirectionRef.current = null;
    autoScrollTargetRef.current = null;
  };

  const armAutoScrollReboundGuard = (completedDirection: 'down' | 'up' | null) => {
    if (completedDirection === null) return;

    autoScrollIgnoreDirectionRef.current = completedDirection === 'down' ? 'up' : 'down';
    autoScrollIgnoreUntilRef.current = performance.now() + 260;
  };

  const syncActiveAutoScrollSection = (scrollY: number) => {
    const targets = getAutoScrollTargets();
    activeAutoScrollSectionIndexRef.current = getClosestAutoScrollTargetIndex(scrollY, targets);
    hasArrivedAtStatsRef.current = activeAutoScrollSectionIndexRef.current > 0;
  };

  const moveToAutoScrollSection = (direction: 'down' | 'up') => {
    const targets = getAutoScrollTargets();
    syncActiveAutoScrollSection(window.scrollY);

    const currentIndex = Math.min(
      activeAutoScrollSectionIndexRef.current,
      Math.max(targets.length - 1, 0),
    );
    const targetIndex =
      direction === 'down'
        ? Math.min(currentIndex + 1, targets.length - 1)
        : Math.max(currentIndex - 1, 0);

    if (targetIndex === currentIndex) return;
    scrollToSection(targets[targetIndex] ?? 0);
  };

  const scrollToSection = (targetY: number) => {
    const targets = getAutoScrollTargets();
    clearAutoScrollState();

    autoScrollDirectionRef.current = targetY > window.scrollY ? 'down' : 'up';
    autoScrollTargetRef.current = targetY;
    hasArrivedAtStatsRef.current = targetY > 0;

    startAutoScrollAnimation({
      targetY,
      animationFrameRef: autoScrollAnimationFrameRef,
    });

    autoScrollTimerRef.current = window.setTimeout(() => {
      const completedDirection = autoScrollDirectionRef.current;
      autoScrollTimerRef.current = null;
      cancelAutoScrollAnimation(autoScrollAnimationFrameRef);
      armAutoScrollReboundGuard(completedDirection);
      autoScrollDirectionRef.current = null;
      autoScrollTargetRef.current = null;
      activeAutoScrollSectionIndexRef.current = getClosestAutoScrollTargetIndex(window.scrollY, targets);
      hasArrivedAtStatsRef.current = activeAutoScrollSectionIndexRef.current > 0;
    }, 900);
  };

  const handleScrollToHeroSection = () => {
    scrollToSection(0);
  };

  const handleScrollToStatsStorySection = () => {
    const targetY = statsStorySectionRef.current?.offsetTop ?? statsSectionRef.current?.offsetTop ?? 0;
    scrollToSection(targetY);
  };

  const handleScrollToStatsSummarySection = () => {
    const targetY = statsSummarySectionRef.current?.offsetTop ?? statsSectionRef.current?.offsetTop ?? 0;
    scrollToSection(targetY);
  };

  const handleGoToLogin = () => {
    navigate('/login?redirect=/earthhour');
  };
  const handleGoToMyPage = () => {
    navigate('/mypage');
  };

  useEffect(() => {
    if (isEnded) return;

    const handleAutoScrollAssist = () => {
      if (window.innerWidth < 1024) return;

      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollYRef.current;
      const alignmentThreshold = Math.max(10, window.innerWidth * 0.01);
      const isScrollingDown = currentScrollY > previousScrollY;
      const isScrollingUp = currentScrollY < previousScrollY;
      const shouldIgnoreUpRebound =
        autoScrollIgnoreDirectionRef.current === 'up' && performance.now() < autoScrollIgnoreUntilRef.current;
      const shouldIgnoreDownRebound =
        autoScrollIgnoreDirectionRef.current === 'down' && performance.now() < autoScrollIgnoreUntilRef.current;
      const snapTargets = getAutoScrollTargets();
      const activeTargetY = autoScrollTargetRef.current;
      const closestIndex = getClosestAutoScrollTargetIndex(currentScrollY, snapTargets);
      const closestTargetY = snapTargets[closestIndex] ?? 0;
      const isAlignedToTarget = Math.abs(closestTargetY - currentScrollY) <= alignmentThreshold;

      if (currentScrollY <= alignmentThreshold) {
        activeAutoScrollSectionIndexRef.current = 0;
        hasArrivedAtStatsRef.current = false;
      } else if (isAlignedToTarget) {
        activeAutoScrollSectionIndexRef.current = closestIndex;
        hasArrivedAtStatsRef.current = closestIndex > 0;
      }

      if (activeTargetY !== null && Math.abs(currentScrollY - activeTargetY) <= alignmentThreshold) {
        const completedDirection = autoScrollDirectionRef.current;
        clearAutoScrollState();
        armAutoScrollReboundGuard(completedDirection);
        syncActiveAutoScrollSection(currentScrollY);
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (activeTargetY !== null) {
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const currentSectionIndex = Math.min(
        activeAutoScrollSectionIndexRef.current,
        Math.max(snapTargets.length - 1, 0),
      );
      const nextSectionTarget = snapTargets[currentSectionIndex + 1] ?? null;
      const previousSectionTarget = currentSectionIndex > 0 ? snapTargets[currentSectionIndex - 1] : null;

      if (isScrollingDown && !shouldIgnoreDownRebound && nextSectionTarget !== null) {
        scrollToSection(nextSectionTarget);
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (isScrollingUp && !shouldIgnoreUpRebound && previousSectionTarget !== null) {
        scrollToSection(previousSectionTarget);
        lastScrollYRef.current = currentScrollY;
        return;
      }

      lastScrollYRef.current = currentScrollY;
    };

    lastScrollYRef.current = window.scrollY;
    syncActiveAutoScrollSection(window.scrollY);
    window.addEventListener('scroll', handleAutoScrollAssist, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleAutoScrollAssist);
      clearAutoScrollState();
    };
  }, [isEnded]);

  useEffect(() => {
    if (isEnded) return;

    let touchStartY: number | null = null;
    let touchLastY: number | null = null;

    const handleWheel = (event: WheelEvent) => {
      if (window.innerWidth >= 1024) return;
      if (Math.abs(event.deltaY) < 2) return;

      event.preventDefault();

      if (autoScrollTargetRef.current !== null) return;
      moveToAutoScrollSection(event.deltaY > 0 ? 'down' : 'up');
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (window.innerWidth >= 1024) return;
      touchStartY = event.touches[0]?.clientY ?? null;
      touchLastY = touchStartY;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (window.innerWidth >= 1024 || touchStartY === null) return;
      touchLastY = event.touches[0]?.clientY ?? touchLastY;
    };

    const handleTouchEnd = () => {
      if (window.innerWidth >= 1024 || touchStartY === null || touchLastY === null) {
        touchStartY = null;
        touchLastY = null;
        return;
      }

      const deltaY = touchStartY - touchLastY;
      touchStartY = null;
      touchLastY = null;

      if (Math.abs(deltaY) < 8) return;
      if (autoScrollTargetRef.current !== null) return;

      moveToAutoScrollSection(deltaY > 0 ? 'down' : 'up');
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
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

              <div className={`absolute left-1/2 top-[55%] flex -translate-x-1/2 items-start ${EH_COUNTDOWN_GROUP_GAP}`}>
                <TimeBox
                  value={timeLeft.days}
                  label="day"
                  boxClassName={EH_COUNTDOWN_BOX}
                  labelClassName={EH_COUNTDOWN_LABEL}
                  innerGapClassName={EH_COUNTDOWN_INNER_GAP}
                />
                <TimeBox
                  value={timeLeft.hours}
                  label="hours"
                  boxClassName={EH_COUNTDOWN_BOX}
                  labelClassName={EH_COUNTDOWN_LABEL}
                  innerGapClassName={EH_COUNTDOWN_INNER_GAP}
                />
                <TimeBox
                  value={timeLeft.minutes}
                  label="minutes"
                  boxClassName={EH_COUNTDOWN_BOX}
                  labelClassName={EH_COUNTDOWN_LABEL}
                  innerGapClassName={EH_COUNTDOWN_INNER_GAP}
                />
                <TimeBox
                  value={timeLeft.seconds}
                  label="seconds"
                  boxClassName={EH_COUNTDOWN_BOX}
                  labelClassName={EH_COUNTDOWN_LABEL}
                  innerGapClassName={EH_COUNTDOWN_INNER_GAP}
                />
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
            storySectionRef={statsStorySectionRef}
            summarySectionRef={statsSummarySectionRef}
            desktopSectionRef={statsDesktopSectionRef}
            onScrollToHero={handleScrollToHeroSection}
            onScrollToStorySection={handleScrollToStatsStorySection}
            onScrollToSummarySection={handleScrollToStatsSummarySection}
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
