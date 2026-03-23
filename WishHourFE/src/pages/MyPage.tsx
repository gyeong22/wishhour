import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import type { ApiResponse } from '../features/auth/types';
import {
  createShareLinkApi,
  getInboxWishesApi,
  getMyProfileApi,
  getSentWishesApi,
  updateMyPasswordApi,
  updateMyProfileApi,
  type InboxWishItem,
  type SentWishItem,
} from '../features/users/api';
import { CURRENT_EVENT_ID } from '../lib/event';
import './WishDetailPage.css';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 게시판 컨테이너 최대 너비 */
const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 텍스트 — 기본 소형 (12px 기준) */
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
/** 텍스트 — input 전용 (모바일 16px, iOS 자동 줌 방지) */
const TEXT_INPUT = 'text-[4.1vw] md:text-[1.6vw] lg:text-[0.9vw]';
/** 텍스트 — 소형 (15px 기준) */
const TEXT_SM = 'text-[3.33vw] md:text-[2vw] lg:text-[1.17vw]';
/** 텍스트 — 기본 (16px 기준) */
const TEXT_BASE = 'text-[3.55vw] md:text-[2.13vw] lg:text-[1.25vw]';
/** 텍스트 — 카운트다운 날짜 (36px 기준) */
const TEXT_DATE = 'text-[7.95vw] md:text-[4.76vw] lg:text-[2.81vw]';
/** 텍스트 — 카운트다운 타이틀 (32px 기준) */
const TEXT_TITLE_CD = 'text-[7.1vw] md:text-[4.25vw] lg:text-[2.5vw]';
/** 텍스트 — 카운트다운 숫자 (40px 기준) */
const TEXT_COUNTDOWN = 'text-[8.875vw] md:text-[5.3vw] lg:text-[3.125vw]';

/** 탭 버튼 — 공통 */
const TAB_COMMON =
  'border border-b-0 border-[#59506f] font-ui cursor-pointer transition-all ' +
  'w-[24.4vw] rounded-t-[2.22vw] ' +
  'md:w-[14.6vw] md:rounded-t-[1.3vw] ' +
  'lg:w-[8.59vw] lg:rounded-t-[0.78vw]';
/** 탭 버튼 — 비활성 (활성보다 짧아서 아래쪽이 맞춰짐 — 컨테이너 items-end) */
const TAB_INACTIVE =
  'bg-[rgba(125,116,141,0.82)] text-white ' +
  'h-[7.1vw] md:h-[4.25vw] lg:h-[2.5vw]';
/** 탭 버튼 — 활성 */
const TAB_ACTIVE = 'bg-[#e4c28f] text-[#3e3959] h-[8.875vw] md:h-[5.31vw] lg:h-[3.125vw]';

/** 패널 (탭 하단 메인 카드) */
const PANEL =
  'w-full flex flex-col justify-between ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 소원 목록 최소 높이 */
const WISH_LIST = 'flex flex-col min-h-[65vw] md:min-h-[39vw] lg:min-h-[23vw]';

/** 소원 편지 버튼 */
const LETTER_BTN = 'w-full border-none bg-transparent p-0 text-left cursor-pointer';

/** 소원 편지 본문 */
const LETTER = 'border-b border-dashed border-[rgba(73,68,97,0.45)] py-[2.22vw] md:py-[1.3vw] lg:py-[0.78vw]';

/** 소원 편지 헤더 (TO/FROM + 날짜) */
const LETTER_HEADER = `flex items-center justify-between mb-[0.89vw] text-text-main md:mb-[0.53vw] lg:mb-[0.31vw] ${TEXT_XS}`;

/** 소원 편지 메시지 */
const LETTER_MSG = `m-0 text-text-main leading-[1.2] break-keep ${TEXT_XS}`;

/** 목록 하단 (페이지네이션 영역) */
const LIST_FOOTER = 'min-h-[8vw] pt-[1.77vw] md:min-h-[4.8vw] md:pt-[1.06vw] lg:min-h-[2.8vw] lg:pt-[0.47vw]';

/** 페이지네이션 컨테이너 */
const PAGINATION = `flex items-center justify-center gap-[1.33vw] pt-[3.55vw] text-text-main md:gap-[0.8vw] md:pt-[2.13vw] lg:gap-[0.47vw] lg:pt-[1.25vw] ${TEXT_XS}`;

/** 페이지 그룹 (번호 + 구분자) */
const PAGE_GROUP = 'inline-flex items-center gap-[1.33vw] md:gap-[0.8vw] lg:gap-[0.47vw]';

/** 페이지 번호 버튼 */
const PAGE_BTN = `border-none bg-transparent text-inherit font-ui cursor-pointer disabled:opacity-45 ${TEXT_XS}`;

/** 현재 페이지 표시 배지 */
const PAGE_CURRENT =
  'inline-flex rounded-full bg-[#e4c28f] px-[0.44vw] ' +
  'h-[3.55vw] min-w-[3.55vw] items-center justify-center ' +
  'md:h-[2.13vw] md:min-w-[2.13vw] md:px-[0.26vw] ' +
  'lg:h-[1.25vw] lg:min-w-[1.25vw] lg:px-[0.16vw]';

/** 빈 목록 텍스트 */
const TEXT_EMPTY = `m-auto text-center text-[#4a4666] ${TEXT_SM}`;

/** 일반 피드백/오류 메시지 */
const TEXT_FEEDBACK = `m-0 text-center text-[#4a4666] ${TEXT_SM}`;

/** 카운트다운 패널 */
const COUNTDOWN_PANEL =
  'flex flex-col items-center justify-center text-center ' +
  'gap-[2.22vw] min-h-[110vw] md:gap-[1.3vw] md:min-h-[65vw] lg:gap-[0.78vw] lg:min-h-[39vw]';

/** 카운트다운 4열 그리드 */
const COUNTDOWN_GRID =
  'grid grid-cols-4 w-full max-w-[65.8vw] mt-[4.88vw] gap-[2.67vw] ' +
  'md:max-w-[39.6vw] md:mt-[2.92vw] md:gap-[1.6vw] ' +
  'lg:max-w-[23.1vw] lg:mt-[1.72vw] lg:gap-[0.94vw]';

/** 카운트다운 숫자 박스 */
const COUNTDOWN_BOX =
  'flex items-center justify-center rounded-[2.22vw] bg-[rgba(255,255,255,0.92)] ' +
  'min-w-[14.86vw] min-h-[21.3vw] px-[2.22vw] ' +
  'md:min-w-[8.9vw] md:min-h-[12.75vw] md:px-[1.3vw] md:rounded-[1.3vw] ' +
  'lg:min-w-[5.23vw] lg:min-h-[7.5vw] lg:px-[0.625vw] lg:rounded-[0.625vw]';

/** 설정 — 섹션 제목 */
const SECTION_TITLE = `m-0 font-semibold text-[#4a4666] mb-[4.44vw] md:mb-[2.65vw] lg:mb-[1.25vw] ${TEXT_BASE}`;

/** 설정 — 프로필 행 (이메일/닉네임 표시) */
const PROFILE_ROW =
  'flex items-center w-full max-w-[64.7vw] mx-auto gap-[2.67vw] mb-[2.67vw] ' +
  'md:max-w-[38.8vw] md:gap-[1.6vw] md:mb-[1.6vw] ' +
  'lg:max-w-[22.8vw] lg:gap-[0.94vw] lg:mb-[0.94vw]';

/** 설정 — 프로필 레이블 */
const PROFILE_LABEL = `w-[24.9vw] text-[#4a4666] whitespace-nowrap md:w-[14.9vw] lg:w-[8.75vw] ${TEXT_XS}`;

/** 설정 — 인라인 필드 컨테이너 (레이블 + 컨트롤) */
const INLINE_FIELD =
  'flex items-center w-full max-w-[64.7vw] mx-auto mb-[3.97vw] gap-[2.67vw] ' +
  'md:max-w-[38.8vw] md:mb-[2.38vw] md:gap-[1.6vw] ' +
  'lg:max-w-[22.8vw] lg:mb-[1.4vw] lg:gap-[0.94vw]';

/** 설정 — 인라인 레이블 */
const INLINE_LABEL = `w-[24.9vw] text-[#4a4666] whitespace-nowrap md:w-[14.9vw] lg:w-[8.75vw] ${TEXT_XS}`;

/** 설정 — 인라인 컨트롤 (입력+버튼 래퍼) */
const INLINE_CONTROL =
  'relative flex-[0_0_37.3vw] max-w-[37.3vw] ' +
  'md:flex-[0_0_22.3vw] md:max-w-[22.3vw] ' +
  'lg:flex-[0_0_13.125vw] lg:max-w-[13.125vw]';

/** 설정 — 인라인 인풋 (우측에 버튼 공간 확보) */
const INLINE_INPUT =
  'w-full border-white/80 bg-white/45 text-text-main font-ui outline-none focus:border-[#f0d09e] ' +
  'h-[9.32vw] rounded-[2.22vw] border-[0.5vw] pl-[2.67vw] pr-[12.5vw] ' +
  'md:h-[5.58vw] md:rounded-[1.3vw] md:border-[0.3vw] md:pl-[1.6vw] md:pr-[7.5vw] ' +
  `lg:h-[3.28vw] lg:rounded-[0.625vw] lg:border-[0.156vw] lg:pl-[0.94vw] lg:pr-[4.4vw] ${TEXT_INPUT}`;

/** 설정 — 인라인 인풋 (버튼 없음, 패딩 균등) */
const INLINE_INPUT_ONLY =
  'w-full border-white/80 bg-white/45 text-text-main font-ui outline-none focus:border-[#f0d09e] ' +
  'h-[9.32vw] rounded-[2.22vw] border-[0.5vw] px-[2.67vw] ' +
  'md:h-[5.58vw] md:rounded-[1.3vw] md:border-[0.3vw] md:px-[1.6vw] ' +
  `lg:h-[3.28vw] lg:rounded-[0.625vw] lg:border-[0.156vw] lg:px-[0.94vw] ${TEXT_INPUT}`;

/** 설정 — 인라인 버튼 (입력 내부 우측 고정) */
const INLINE_BUTTON =
  'absolute top-1/2 -translate-y-1/2 bg-[var(--color-accept-button)] text-white font-ui leading-none cursor-pointer disabled:opacity-70 ' +
  'right-[1.6vw] h-[5.33vw] rounded-[1.7vw] px-[1.42vw] ' +
  'md:right-[0.96vw] md:h-[3.19vw] md:rounded-[1vw] md:px-[0.85vw] ' +
  `lg:right-[0.47vw] lg:h-[1.875vw] lg:rounded-[0.47vw] lg:px-[0.39vw] ${TEXT_XS}`;

/** 설정 — 토글 버튼 (허용/거부) */
const TOGGLE_BTN =
  'border border-[#59506f] rounded-full text-text-main font-ui cursor-pointer disabled:opacity-[0.65] ' +
  'min-w-[15.1vw] h-[6.65vw] ' +
  'md:min-w-[9vw] md:h-[3.98vw] ' +
  `lg:min-w-[5.3vw] lg:h-[2.34vw] ${TEXT_XS}`;

/** 설정 — 비밀번호 일치 여부 피드백 */
const INLINE_FEEDBACK =
  'w-full max-w-[64.7vw] mx-auto text-right ' +
  '-mt-[1.33vw] mb-[2.22vw] ' +
  'md:max-w-[38.8vw] md:-mt-[0.8vw] md:mb-[1.3vw] ' +
  `lg:max-w-[22.8vw] lg:-mt-[0.47vw] lg:mb-[0.78vw] ${TEXT_SM}`;

// ============================================

type TabKey = 'sent' | 'inbox' | 'settings';

type NormalizedWish = {
  id: number | string;
  targetLabel: string;
  dateLabel: string;
  message: string;
};

type CountdownState = {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';
const MYPAGE_SENT_PAGE_STORAGE_KEY = 'myPageSentPage';
const MYPAGE_SENT_CURSOR_STORAGE_KEY = 'myPageSentCursorMap';
const MYPAGE_INBOX_PAGE_STORAGE_KEY = 'myPageInboxPage';
const PAGE_SIZE = 5;
const MAX_NICKNAME_LENGTH = 10;
const RECEIVED_WISHES_OPEN_DATE = new Date('2026-03-28T21:30:00+09:00');
const FORCE_OPEN_INBOX = false; // 받은 소원 목록 카운트다운 온오프 false: 카운트다운

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent', label: '보낸 소원' },
  { key: 'inbox', label: '받은 소원' },
  { key: 'settings', label: '설정' },
];

function extractErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function formatDate(value?: string | null) {
  if (!value) {
    return '-';
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const year = String(parsed.getFullYear()).slice(-2);
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');

  return `${year}.${month}.${day}`;
}

function normalizeSentWish(item: SentWishItem): NormalizedWish {
  const targetValue = item.recipientTarget?.trim() || item.recipientUser?.trim() || '-';

  return {
    id: item.wishId,
    targetLabel: `TO. ${targetValue ?? '-'}`,
    dateLabel: formatDate(item.createdAt),
    message: item.content,
  };
}

function normalizeInboxWish(item: InboxWishItem): NormalizedWish {
  return {
    id: item.wishId,
    targetLabel: `FROM. ${item.nickname?.trim() || '-'}`,
    dateLabel: formatDate(item.createdAt),
    message: item.preview,
  };
}

function buildSentPageLabels(pageIndex: number, hasNext: boolean) {
  const labels: string[] = [];
  const lastKnownPageIndex = pageIndex + (hasNext ? 1 : 0);
  const startPageIndex = Math.max(0, lastKnownPageIndex - 4);

  for (let index = startPageIndex; index <= lastKnownPageIndex; index += 1) {
    if (index === 0 || index < pageIndex || index === pageIndex || (index === pageIndex + 1 && hasNext)) {
      labels.push(String(index + 1));
    }
  }

  return labels.slice(-5);
}

function getVisibleInboxPages(currentPage: number, totalPages: number) {
  if (totalPages <= 0) {
    return [];
  }

  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const startPage = Math.min(Math.max(currentPage - 2, 0), totalPages - 5);
  return Array.from({ length: 5 }, (_, index) => startPage + index);
}

function getReceivedRevealCountdown(): CountdownState {
  const diff = RECEIVED_WISHES_OPEN_DATE.getTime() - Date.now();

  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  return {
    totalMs: diff,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function padCountdownUnit(value: number) {
  return String(value).padStart(2, '0');
}

export default function MyPage() {
  const navigate = useNavigate();
  const wishEventId = CURRENT_EVENT_ID;
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    const savedTab = window.sessionStorage.getItem(MYPAGE_TAB_STORAGE_KEY);

    if (savedTab === 'sent' || savedTab === 'inbox' || savedTab === 'settings') {
      return savedTab;
    }

    return 'sent';
  });
  const [sentWishes, setSentWishes] = useState<NormalizedWish[]>([]);
  const [receivedWishes, setReceivedWishes] = useState<NormalizedWish[]>([]);
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [allowAnonymousWish, setAllowAnonymousWish] = useState<boolean | null>(null);
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [listMessage, setListMessage] = useState('');
  const [settingsMessage, setSettingsMessage] = useState('');
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const [shareLinkMessage, setShareLinkMessage] = useState('');
  const [isShareLinkModalOpen, setIsShareLinkModalOpen] = useState(false);
  const [isListLoading, setIsListLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isUpdatingProfileRequest, setIsUpdatingProfileRequest] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [hasLoadedSentOnce, setHasLoadedSentOnce] = useState(false);
  const [hasLoadedInboxOnce, setHasLoadedInboxOnce] = useState(false);
  const [receivedRevealCountdown, setReceivedRevealCountdown] = useState<CountdownState>(
    getReceivedRevealCountdown
  );

  const [sentPageIndex, setSentPageIndex] = useState(() => {
    const savedPage = Number(window.sessionStorage.getItem(MYPAGE_SENT_PAGE_STORAGE_KEY));
    return Number.isInteger(savedPage) && savedPage >= 0 ? savedPage : 0;
  });
  const [sentCursorByPage, setSentCursorByPage] = useState<Record<number, string | null>>(() => {
    const savedCursorMap = window.sessionStorage.getItem(MYPAGE_SENT_CURSOR_STORAGE_KEY);

    if (!savedCursorMap) {
      return { 0: null };
    }

    try {
      const parsed = JSON.parse(savedCursorMap) as Record<string, string | null>;
      const normalized: Record<number, string | null> = { 0: null };

      for (const [key, value] of Object.entries(parsed)) {
        const numericKey = Number(key);

        if (!Number.isInteger(numericKey) || numericKey < 0) {
          continue;
        }

        if (typeof value === 'string' || value === null) {
          normalized[numericKey] = value;
        }
      }

      return 0 in normalized ? normalized : { 0: null };
    } catch {
      return { 0: null };
    }
  });
  const [sentHasNext, setSentHasNext] = useState(false);

  const [inboxPage, setInboxPage] = useState(() => {
    const savedPage = Number(window.sessionStorage.getItem(MYPAGE_INBOX_PAGE_STORAGE_KEY));
    return Number.isInteger(savedPage) && savedPage >= 0 ? savedPage : 0;
  });
  const [inboxTotalPages, setInboxTotalPages] = useState(0);
  const currentSentCursor = useMemo(
    () => sentCursorByPage[sentPageIndex] ?? null,
    [sentCursorByPage, sentPageIndex]
  );

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_SENT_PAGE_STORAGE_KEY, String(sentPageIndex));
  }, [sentPageIndex]);

  useEffect(() => {
    window.sessionStorage.setItem(
      MYPAGE_SENT_CURSOR_STORAGE_KEY,
      JSON.stringify(sentCursorByPage)
    );
  }, [sentCursorByPage]);

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_INBOX_PAGE_STORAGE_KEY, String(inboxPage));
  }, [inboxPage]);

  useEffect(() => {
    if (sentPageIndex > 0 && !(sentPageIndex in sentCursorByPage)) {
      setSentPageIndex(0);
    }
  }, [sentCursorByPage, sentPageIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setReceivedRevealCountdown(getReceivedRevealCountdown());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeTab === 'settings') {
      return;
    }

    if (activeTab === 'inbox' && !FORCE_OPEN_INBOX && receivedRevealCountdown.totalMs > 0) {
      setReceivedWishes([]);
      setListMessage('');
      setIsListLoading(false);
      return;
    }

    const loadWishes = async () => {
      const isFirstListLoad =
        (activeTab === 'sent' && !hasLoadedSentOnce) || (activeTab === 'inbox' && !hasLoadedInboxOnce);

      setIsListLoading(true);

      if (isFirstListLoad) {
        setListMessage('');
      }

      try {
        if (activeTab === 'sent') {
          const result = await getSentWishesApi({
            cursor: currentSentCursor ?? undefined,
            size: PAGE_SIZE,
            sortField: 'createdAt',
          });

          if (!result.success) {
            setListMessage(result.message ?? '보낸 소원 목록을 불러오지 못했습니다.');
            return;
          }

          const wishes = (result.data?.items ?? [])
            .filter((item) => item.status !== 'REPORTED')
            .map(normalizeSentWish);
          const nextCursor = result.data?.nextCursor ?? null;
          setSentWishes(wishes);
          setSentHasNext(Boolean(result.data?.hasNext));

          if (nextCursor) {
            setSentCursorByPage((prev) => {
              if (prev[sentPageIndex + 1] === nextCursor) {
                return prev;
              }

              return {
                ...prev,
                [sentPageIndex + 1]: nextCursor,
              };
            });
          }

          if (wishes.length === 0) {
            setListMessage('보낸 소원이 없습니다.');
          }

          return;
        }

        const result = await getInboxWishesApi({
          page: inboxPage,
          size: PAGE_SIZE,
          searchField: 'content',
          sortField: 'createdAt',
          sortType: 'DESC',
        });

        if (!result.success) {
          setListMessage(result.message ?? '받은 소원 목록을 불러오지 못했습니다.');
          return;
        }

        const wishes = (result.data?.content ?? [])
          .filter((item) => item.status !== 'REPORTED')
          .map(normalizeInboxWish);
        setReceivedWishes(wishes);
        setInboxTotalPages(result.data?.totalPages ?? 0);

        if (wishes.length === 0) {
          setListMessage('받은 소원이 없습니다.');
        }
      } catch (error) {
        setListMessage(extractErrorMessage(error, '소원 목록을 불러오지 못했습니다.'));
      } finally {
        if (activeTab === 'sent') {
          setHasLoadedSentOnce(true);
        } else if (activeTab === 'inbox') {
          setHasLoadedInboxOnce(true);
        }
        setIsListLoading(false);
      }
    };

    void loadWishes();
  }, [
    activeTab,
    currentSentCursor,
    inboxPage,
    receivedRevealCountdown.totalMs,
    sentPageIndex,
  ]);

  useEffect(() => {
    if (activeTab !== 'settings') {
      setNicknameDraft('');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setSettingsMessage('');
      return;
    }

    const loadProfile = async () => {
      setIsProfileLoading(true);
      setSettingsMessage('');

      try {
        const result = await getMyProfileApi();
        const profile = result.data;

        if (!result.success || !profile) {
          setSettingsMessage(result.message ?? '프로필 정보를 불러오지 못했습니다.');
          return;
        }

        const nextEmail = typeof profile.email === 'string' ? profile.email : '';
        const nextNickname = typeof profile.nickname === 'string' ? profile.nickname : '';
        const nextAllowAnonymousWish =
          typeof profile.allowAnonymousWish === 'boolean' ? profile.allowAnonymousWish : null;
        setEmail(nextEmail);
        setNickname(nextNickname);
        setNicknameDraft(nextNickname);
        setAllowAnonymousWish(nextAllowAnonymousWish);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setSettingsMessage('프로필 조회 API를 찾을 수 없습니다.');
        } else {
          setSettingsMessage(extractErrorMessage(error, '프로필 정보를 불러오지 못했습니다.'));
        }
      } finally {
        setIsProfileLoading(false);
      }
    };

    void loadProfile();
  }, [activeTab]);

  const handleNicknameUpdate = async () => {
    const nextNickname = nicknameDraft.trim();

    if (!nextNickname) {
      setSettingsMessage('닉네임을 입력해 주세요.');
      return;
    }

    if (nextNickname.length > MAX_NICKNAME_LENGTH) {
      setSettingsMessage('닉네임은 10자 이하로 입력해주세요.');
      return;
    }

    setIsUpdatingProfileRequest(true);
    setSettingsMessage('');

    try {
      const result = await updateMyProfileApi({ nickname: nextNickname });

      if (!result.success) {
        setSettingsMessage(result.message ?? '닉네임을 수정하지 못했습니다.');
        return;
      }

      setNickname(result.data?.nickname ?? nextNickname);
      setNicknameDraft(result.data?.nickname ?? nextNickname);
      setSettingsMessage(result.message ?? '닉네임을 수정했습니다.');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setSettingsMessage('닉네임 수정 API를 찾을 수 없습니다.');
      } else {
        setSettingsMessage(extractErrorMessage(error, '닉네임을 수정하지 못했습니다.'));
      }
    } finally {
      setIsUpdatingProfileRequest(false);
    }
  };

  const handleAllowAnonymousWishChange = async (nextValue: boolean) => {
    if (allowAnonymousWish === nextValue) {
      return;
    }

    setIsUpdatingProfileRequest(true);
    setSettingsMessage('');

    try {
      const result = await updateMyProfileApi({ allowAnonymousWish: nextValue });

      if (!result.success) {
        setSettingsMessage(result.message ?? '익명 수신 설정을 수정하지 못했습니다.');
        return;
      }

      setAllowAnonymousWish(result.data?.allowAnonymousWish ?? nextValue);
      setSettingsMessage('');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setSettingsMessage('프로필 수정 API를 찾을 수 없습니다.');
      } else {
        setSettingsMessage(extractErrorMessage(error, '익명 수신 설정을 수정하지 못했습니다.'));
      }
    } finally {
      setIsUpdatingProfileRequest(false);
    }
  };

  const handlePasswordUpdate = async () => {
    const trimmedCurrentPassword = currentPassword.trim();
    const trimmedNewPassword = newPassword.trim();
    const trimmedNewPasswordConfirm = newPasswordConfirm.trim();

    if (!trimmedCurrentPassword) {
      setSettingsMessage('현재 비밀번호를 입력해 주세요.');
      return;
    }

    if (!trimmedNewPassword) {
      setSettingsMessage('새 비밀번호를 입력해 주세요.');
      return;
    }

    if (!trimmedNewPasswordConfirm) {
      setSettingsMessage('비밀번호 확인을 입력해 주세요.');
      return;
    }

    if (trimmedNewPassword !== trimmedNewPasswordConfirm) {
      setSettingsMessage('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (trimmedCurrentPassword === trimmedNewPassword) {
      setSettingsMessage('새 비밀번호는 현재 비밀번호와 달라야 합니다.');
      return;
    }

    setIsUpdatingPassword(true);
    setSettingsMessage('');

    try {
      const result = await updateMyPasswordApi({
        currentPassword: trimmedCurrentPassword,
        newPassword: trimmedNewPassword,
      });

      if (!result.success) {
        setSettingsMessage(result.message ?? '비밀번호를 수정하지 못했습니다.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setSettingsMessage(result.message ?? '비밀번호를 수정했습니다.');
    } catch (error) {
      setSettingsMessage(extractErrorMessage(error, '비밀번호를 수정하지 못했습니다.'));
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleCreateWishLink = async () => {
    if (!wishEventId) {
      setShareLinkMessage('이벤트 정보를 불러올 수 없습니다.');
      setIsShareLinkModalOpen(true);
      return;
    }

    setIsCreatingLink(true);

    try {
      const result = await createShareLinkApi(wishEventId);

      if (!result.success || !result.data?.shareLink) {
        setShareLinkMessage(result.message ?? '링크 생성에 실패했습니다.');
        setIsShareLinkModalOpen(true);
        return;
      }

      await navigator.clipboard.writeText(result.data.shareLink);
      setShareLinkMessage('소원 받기 링크가 클립보드에 복사되었습니다.');
      setIsShareLinkModalOpen(true);
    } catch (error) {
      setShareLinkMessage(extractErrorMessage(error, '링크 생성에 실패했습니다.'));
      setIsShareLinkModalOpen(true);
    } finally {
      setIsCreatingLink(false);
    }
  };

  const handleSentPrevPage = () => {
    if (sentPageIndex === 0) {
      return;
    }

    setSentPageIndex((prev) => prev - 1);
  };

  const handleSentNextPage = () => {
    if (!sentHasNext) {
      return;
    }

    setSentPageIndex((prev) => prev + 1);
  };

  const wishesToShow = activeTab === 'sent' ? sentWishes : receivedWishes;
  const sentPageLabels = buildSentPageLabels(sentPageIndex, sentHasNext);
  const visibleInboxPages = getVisibleInboxPages(inboxPage, inboxTotalPages);
  const isUpdatingNickname = isUpdatingProfileRequest;
  const isUpdatingProfile = isProfileLoading || isUpdatingProfileRequest;
  const isInboxOpen = FORCE_OPEN_INBOX || receivedRevealCountdown.totalMs <= 0;
  const shouldShowInboxCountdown = activeTab === 'inbox' && !isInboxOpen;
  const shouldShowListLoading =
    isListLoading && ((activeTab === 'sent' && !hasLoadedSentOnce) || (activeTab === 'inbox' && !hasLoadedInboxOnce));
  const isPasswordMatched =
    newPassword !== '' &&
    newPasswordConfirm !== '' &&
    newPassword === newPasswordConfirm;
  const isPasswordMismatched =
    newPassword !== '' &&
    newPasswordConfirm !== '' &&
    newPassword !== newPasswordConfirm;

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-screen flex-col pb-[12.22vw]"
    >
      <Header />
      <SideMenu />

      {/* 메인 컨텐츠 영역 */}
      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">

        {/* 게시판 섹션 */}
        <div className={BOARD_MAX_W} aria-label="마이페이지">

          {/* 탭 목록 */}
          <div
            className="flex items-end gap-[0.44vw] px-[1.1vw] md:gap-[0.26vw] md:px-[0.65vw] lg:gap-[0.156vw] lg:px-[0.39vw]"
            role="tablist"
            aria-label="마이페이지 탭"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`${TAB_COMMON} ${TEXT_XS} ${activeTab === tab.key ? TAB_ACTIVE : TAB_INACTIVE}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 패널 */}
          <div className={PANEL}>
            {activeTab === 'settings' ? (

              /* 설정 탭 */
              <div className="flex flex-col gap-[6.65vw] md:gap-[3.98vw] lg:gap-[1.875vw]">

                {/* 내 정보 섹션 */}
                <div className="border-b border-dashed border-[rgba(73,68,97,0.45)] pb-[5.55vw] md:pb-[3.33vw] lg:pb-[1.56vw]">
                  <h2 className={SECTION_TITLE}>내 정보</h2>
                  <div className={PROFILE_ROW}>
                    <span className={PROFILE_LABEL}>이메일</span>
                    <span className={`text-[#4a4666] break-all ${TEXT_SM}`}>{email || '-'}</span>
                  </div>
                  <div className={PROFILE_ROW}>
                    <span className={PROFILE_LABEL}>닉네임</span>
                    <span className={`text-[#4a4666] break-all ${TEXT_SM}`}>{nickname || '-'}</span>
                  </div>
                </div>

                {/* 내 정보 수정 섹션 */}
                <div>
                  <h2 className={SECTION_TITLE}>내 정보 수정</h2>

                  {/* 익명 수신 여부 토글 */}
                  <div className={PROFILE_ROW}>
                    <span className={PROFILE_LABEL}>익명 수신 여부</span>
                    <div
                      className="inline-flex gap-[2.22vw] md:gap-[1.3vw] lg:gap-[0.625vw]"
                      role="group"
                      aria-label="익명 수신 설정"
                    >
                      <button
                        type="button"
                        className={`${TOGGLE_BTN} ${allowAnonymousWish === true ? 'bg-[#e4c28f]' : 'bg-white/75'}`}
                        onClick={() => handleAllowAnonymousWishChange(true)}
                        disabled={isUpdatingProfile}
                      >
                        허용
                      </button>
                      <button
                        type="button"
                        className={`${TOGGLE_BTN} ${allowAnonymousWish === false ? 'bg-[#e4c28f]' : 'bg-white/75'}`}
                        onClick={() => handleAllowAnonymousWishChange(false)}
                        disabled={isUpdatingProfile}
                      >
                        거부
                      </button>
                    </div>
                  </div>

                  {/* 닉네임 수정 */}
                  <div className={INLINE_FIELD}>
                    <label htmlFor="nickname" className={INLINE_LABEL}>수정할 닉네임</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="nickname"
                        type="text"
                        value={nicknameDraft}
                        onChange={(event) => setNicknameDraft(event.target.value)}
                        disabled={isUpdatingProfile}
                        className={INLINE_INPUT}
                      />
                      <button
                        type="button"
                        className={INLINE_BUTTON}
                        onClick={() => void handleNicknameUpdate()}
                        disabled={isUpdatingProfile}
                      >
                        {isUpdatingNickname ? '수정 중...' : '수정'}
                      </button>
                    </div>
                  </div>

                  {/* 현재 비밀번호 */}
                  <div className={INLINE_FIELD}>
                    <label htmlFor="current-password" className={INLINE_LABEL}>현재 비밀번호</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT_ONLY}
                      />
                    </div>
                  </div>

                  {/* 새로운 비밀번호 */}
                  <div className={INLINE_FIELD}>
                    <label htmlFor="new-password" className={INLINE_LABEL}>새로운 비밀번호</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT_ONLY}
                      />
                    </div>
                  </div>

                  {/* 비밀번호 확인 */}
                  <div className={INLINE_FIELD}>
                    <label htmlFor="new-password-confirm" className={INLINE_LABEL}>비밀번호 확인</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="new-password-confirm"
                        type="password"
                        value={newPasswordConfirm}
                        onChange={(event) => setNewPasswordConfirm(event.target.value)}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT}
                      />
                      <button
                        type="button"
                        className={INLINE_BUTTON}
                        onClick={() => void handlePasswordUpdate()}
                        disabled={isProfileLoading || isUpdatingPassword}
                      >
                        {isUpdatingPassword ? '수정 중...' : '수정'}
                      </button>
                    </div>
                  </div>

                  {/* 비밀번호 일치 여부 */}
                  {isPasswordMatched ? (
                    <p className={`${INLINE_FEEDBACK} text-[#4b47ff]`}>비밀번호가 일치합니다.</p>
                  ) : isPasswordMismatched ? (
                    <p className={`${INLINE_FEEDBACK} text-[#b14a2f]`}>비밀번호가 일치하지 않습니다.</p>
                  ) : null}
                </div>

                {/* 설정 피드백 */}
                {settingsMessage ? (
                  <p className={TEXT_FEEDBACK}>{settingsMessage}</p>
                ) : isProfileLoading ? (
                  <p className={TEXT_FEEDBACK}>내 정보를 불러오는 중입니다.</p>
                ) : null}
              </div>

            ) : shouldShowInboxCountdown ? (

              /* 카운트다운 패널 */
              <div className={COUNTDOWN_PANEL} aria-live="polite">
                <p className={`m-0 text-text-main ${TEXT_DATE}`}>3월 28일</p>
                <p className={`m-0 text-text-main ${TEXT_TITLE_CD}`}>오후 9시 반 공개</p>
                <div className={COUNTDOWN_GRID}>
                  {(
                    [
                      { value: receivedRevealCountdown.days, label: 'day' },
                      { value: receivedRevealCountdown.hours, label: 'hours' },
                      { value: receivedRevealCountdown.minutes, label: 'minutes' },
                      { value: receivedRevealCountdown.seconds, label: 'seconds' },
                    ] as const
                  ).map(({ value, label }) => (
                    <div key={label} className="flex flex-col items-center gap-[2.22vw] md:gap-[1.3vw] lg:gap-[0.78vw]">
                      <div className={COUNTDOWN_BOX}>
                        <span className={`text-text-main leading-none ${TEXT_COUNTDOWN}`}>
                          {padCountdownUnit(value)}
                        </span>
                      </div>
                      <span className={`text-text-main opacity-80 leading-none ${TEXT_BASE}`}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

            ) : (

              /* 소원 목록 + 페이지네이션 */
              <>
                <div className={WISH_LIST}>
                  {shouldShowListLoading ? (
                    <p className={TEXT_EMPTY}>소원 목록을 불러오는 중입니다.</p>
                  ) : wishesToShow.length > 0 ? (
                    wishesToShow.map((wish, index) => (
                      <button
                        key={wish.id}
                        type="button"
                        className={LETTER_BTN}
                        onClick={() => navigate(`/wish/${wish.id}`)}
                      >
                        <article className={`${LETTER}${index === wishesToShow.length - 1 ? ' border-b-0' : ''}`}>
                          <header className={LETTER_HEADER}>
                            <span>{wish.targetLabel}</span>
                            <time>{wish.dateLabel}</time>
                          </header>
                          <p className={LETTER_MSG}>{wish.message || '소원 내용이 없습니다.'}</p>
                        </article>
                      </button>
                    ))
                  ) : (
                    <p className={TEXT_EMPTY}>{listMessage || '소원이 없습니다.'}</p>
                  )}
                </div>

                {/* 목록 하단 — 페이지네이션 */}
                <div className={LIST_FOOTER}>
                  {activeTab === 'sent' ? (
                    <nav className={PAGINATION} aria-label="보낸 소원 페이지네이션">
                      <button
                        type="button"
                        className={PAGE_BTN}
                        onClick={handleSentPrevPage}
                        disabled={sentPageIndex === 0}
                        aria-label="이전 페이지"
                      >
                        ◀
                      </button>
                      {sentPageLabels.map((label, index) => (
                        <span key={`${label}-${index}`} className={PAGE_GROUP}>
                          <button
                            type="button"
                            className={`${PAGE_BTN} ${Number(label) === sentPageIndex + 1 ? PAGE_CURRENT : ''}`}
                            disabled
                          >
                            {label}
                          </button>
                          {index < sentPageLabels.length - 1 ? (
                            <span className={TEXT_XS} aria-hidden="true">|</span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className={PAGE_BTN}
                        onClick={handleSentNextPage}
                        disabled={!sentHasNext}
                        aria-label="다음 페이지"
                      >
                        ▶
                      </button>
                    </nav>
                  ) : (
                    <nav className={PAGINATION} aria-label="받은 소원 페이지네이션">
                      <button
                        type="button"
                        className={PAGE_BTN}
                        onClick={() => setInboxPage((prev) => Math.max(prev - 1, 0))}
                        disabled={inboxPage === 0}
                        aria-label="이전 페이지"
                      >
                        ◀
                      </button>
                      {visibleInboxPages.map((pageIdx, visibleIndex) => (
                        <span key={pageIdx} className={PAGE_GROUP}>
                          <button
                            type="button"
                            className={`${PAGE_BTN} ${inboxPage === pageIdx ? PAGE_CURRENT : ''}`}
                            onClick={() => setInboxPage(pageIdx)}
                          >
                            {pageIdx + 1}
                          </button>
                          {visibleIndex < visibleInboxPages.length - 1 ? (
                            <span className={TEXT_XS} aria-hidden="true">|</span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className={PAGE_BTN}
                        onClick={() =>
                          setInboxPage((prev) => Math.min(prev + 1, Math.max(inboxTotalPages - 1, 0)))
                        }
                        disabled={inboxTotalPages === 0 || inboxPage >= inboxTotalPages - 1}
                        aria-label="다음 페이지"
                      >
                        ▶
                      </button>
                    </nav>
                  )}

                  {listMessage && wishesToShow.length > 0 ? (
                    <p className={TEXT_FEEDBACK}>{listMessage}</p>
                  ) : null}
                </div>
              </>
            )}
          </div>

          {/* 소원 받기 링크 생성 버튼 — 패널 하단 */}
          {activeTab !== 'settings' && (
            <button
              type="button"
              onClick={() => void handleCreateWishLink()}
              disabled={isCreatingLink || !wishEventId}
              className={[
                'flex items-center justify-center gap-[1.5vw] md:gap-[0.9vw] lg:gap-[0.5vw]',
                'mx-auto bg-[#e4c28f] text-white font-ui font-semibold',
                '[text-shadow:_-1px_-1px_0_#3e3959,_1px_-1px_0_#3e3959,_-1px_1px_0_#3e3959,_1px_1px_0_#3e3959]',
                'border-[0.5vw] border-white md:border-[0.3vw] lg:border-[0.156vw] cursor-pointer disabled:opacity-70 transition-opacity',
                'mt-[4.44vw] w-full rounded-[2.22vw] py-[3vw]',
                'md:mt-[2.65vw] md:rounded-[1.3vw] md:py-[1.8vw]',
                'lg:mt-[1.56vw] lg:rounded-[0.625vw] lg:py-[1vw]',
                TEXT_SM,
              ].join(' ')}
            >
              <span className="[text-shadow:none] [-webkit-text-stroke:1px_white] drop-shadow-[0_0_2px_white]">⭐</span>
              {isCreatingLink ? '링크 생성 중...' : '소원 받기 링크 생성'}
              <span className="[text-shadow:none] [-webkit-text-stroke:1px_white] drop-shadow-[0_0_2px_white]">⭐</span>
            </button>
          )}
        </div>
      </div>

      {/* 소원 받기 링크 결과 모달 */}
      {isShareLinkModalOpen ? (
        <div className="wish-detail-modal-overlay" role="presentation">
          <div className="wish-detail-confirm-modal" role="dialog" aria-modal="true">
            <p className="wish-detail-confirm-message">{shareLinkMessage}</p>
            <button
              type="button"
              className="wish-detail-modal-button"
              onClick={() => setIsShareLinkModalOpen(false)}
            >
              확인
            </button>
          </div>
        </div>
      ) : null}
    </CityBackground>
  );
}
