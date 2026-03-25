import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import shareLinkStarImage from '../../kaya/찌글별.svg';
import CityBackground from '../components/common/CityBackground';
import InboxCountdown from '../components/common/InboxCountdown';
import PaginationNav from '../components/common/PaginationNav';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import type { ApiResponse } from '../features/auth/types';
import { useErrorToast } from '../hooks/useErrorToast';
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
/** 텍스트 — 버튼 (15px 기준) */
const TEXT_SHARE_BUTTON = 'text-[5vw] md:text-[3vw] lg:text-[1.5vw]';
/** 텍스트 — 중형 (16px 기준) */
const TEXT_BASE = 'text-[2.84vw] md:text-[1.7vw] lg:text-[1vw]';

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

// ============================================
// MyPage list scroll tuning
// Change these constants to tweak the inner list scroll area quickly.
// ============================================
const WISH_LIST_MAX_H = 'max-h-[65vw] md:max-h-[39vw] lg:max-h-[23vw]';
const WISH_LIST_SCROLL_PADDING = 'pr-[2.2vw] md:pr-[2.2vw] lg:pr-[1.3vw]';
const WISH_LIST_SCROLL_RIGHT_OFFSET = 'mr-[-1.5vw] md:mr-[-1.5vw] lg:mr-[-1vw]';

/** Firefox 환경에서 보이는 스크롤 썸 기본 색상 */
const SCROLLBAR_FIREFOX_THUMB = '#5f5080';
/** Firefox 환경에서 보이는 스크롤 트랙 배경색 */
const SCROLLBAR_FIREFOX_TRACK = 'rgba(104, 88, 140, 0.18)';
const SCROLLBAR_WIDTH = '10px';

/** 스크롤 트랙 윗면 색 */
const SCROLLBAR_TRACK_TOP = 'rgba(203, 184, 242, 0.18)';
/** 스크롤 트랙 아랫면 색 */
const SCROLLBAR_TRACK_BOTTOM = 'rgba(104, 88, 140, 0.2)';
/** 스크롤 트랙 외곽선 색 */
const SCROLLBAR_TRACK_BORDER = 'rgba(120, 98, 170, 0.28)';

/** 스크롤 썸의 가장 밝은 하이라이트 색 */
const SCROLLBAR_THUMB_COLOR = '#cbb8f2';
/** 스크롤 썸의 기본 색 */
/** 스크롤 썸의 가장 어두운 음영 색 */
/** 스크롤 썸 외곽선 색 */
const SCROLLBAR_THUMB_BORDER = '#7f68ac';
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 20;
const PASSWORD_LETTER_REGEX = /[A-Za-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;
const PASSWORD_ALLOWED_REGEX = /^[A-Za-z\d]+$/;
const PASSWORD_RULE_MESSAGE = '영문과 숫자를 포함해 8~20자로 입력해주세요.';
const CURRENT_PASSWORD_MISMATCH_MESSAGE = '현재 비밀번호가 일치하지 않습니다.';
const PASSWORD_UPDATED_MESSAGE = '비밀번호를 수정했습니다.';
const NICKNAME_UPDATED_MESSAGE = '닉네임을 수정했습니다.';

/** hover 시 스크롤 썸의 밝은 하이라이트 색 */
const SCROLLBAR_THUMB_HOVER_COLOR = '#dbc7ff';
/** hover 시 스크롤 썸의 기본 색 */
/** hover 시 스크롤 썸의 어두운 음영 색 */

/** 픽셀 느낌 입체감을 위한 내부 어두운 그림자 */
const SCROLLBAR_THUMB_SHADOW_DARK = 'rgba(111, 89, 154, 0.7)';
/** 픽셀 느낌 입체감을 위한 내부 밝은 하이라이트 */
const SCROLLBAR_THUMB_SHADOW_LIGHT = 'rgba(247, 242, 255, 0.55)';

/** 소원 목록 최소 높이 */
const WISH_LIST =
  'mypage-scroll flex min-h-0 flex-col overflow-y-auto overscroll-contain ' +
  `${WISH_LIST_MAX_H} ${WISH_LIST_SCROLL_PADDING} ${WISH_LIST_SCROLL_RIGHT_OFFSET}`;
const INBOX_COUNTDOWN_PANEL = 'min-h-[73vw] md:min-h-[43.8vw] lg:min-h-[25.8vw]';

const MYPAGE_SCROLLBAR_CSS = `
  .mypage-scroll {
    scrollbar-width: thin;
    scrollbar-color: ${SCROLLBAR_FIREFOX_THUMB} ${SCROLLBAR_FIREFOX_TRACK};
  }

  .mypage-scroll::-webkit-scrollbar {
    width: ${SCROLLBAR_WIDTH};
  }

  .mypage-scroll::-webkit-scrollbar-track {
    background:
      linear-gradient(
        180deg,
        ${SCROLLBAR_TRACK_TOP} 0,
        ${SCROLLBAR_TRACK_TOP} 50%,
        ${SCROLLBAR_TRACK_BOTTOM} 50%,
        ${SCROLLBAR_TRACK_BOTTOM} 100%
      );
    border: 1px solid ${SCROLLBAR_TRACK_BORDER};
    border-radius: 0;
  }

  .mypage-scroll::-webkit-scrollbar-thumb {
    background: ${SCROLLBAR_THUMB_COLOR};
    border: 1px solid ${SCROLLBAR_THUMB_BORDER};
    border-radius: 0;
    box-shadow:
      inset -1px -1px 0 ${SCROLLBAR_THUMB_SHADOW_DARK},
      inset 1px 1px 0 ${SCROLLBAR_THUMB_SHADOW_LIGHT};
  }

  .mypage-scroll::-webkit-scrollbar-thumb:hover {
    background: ${SCROLLBAR_THUMB_HOVER_COLOR};
  }
`;

/** 소원 편지 버튼 */
const LETTER_BTN = 'w-full border-none bg-transparent p-0 text-left cursor-pointer';

/** 소원 편지 본문 */
const LETTER = 'border-b border-dashed border-[rgba(73,68,97,0.45)] py-[2.22vw] md:py-[1.3vw] lg:py-[0.78vw]';

/** 소원 편지 헤더 (TO/FROM + 날짜) */
const LETTER_HEADER = `flex items-center justify-between mb-[0.89vw] text-text-main md:mb-[0.53vw] lg:mb-[0.31vw] ${TEXT_XS}`;

/** 소원 편지 메시지 */
const LETTER_MSG = `m-0 whitespace-pre-wrap break-all text-text-main leading-[1.2] ${TEXT_XS}`;

/** 목록 하단 (페이지네이션 영역) */
const LIST_FOOTER = 'min-h-[8vw] pt-[1.77vw] md:min-h-[4.8vw] md:pt-[1.06vw] lg:min-h-[2.8vw] lg:pt-[0.47vw]';

/** 빈 목록 텍스트 */
const TEXT_EMPTY = `m-auto text-center text-[#4a4666] ${TEXT_SM}`;

/** 일반 피드백/오류 메시지 */
const TEXT_FEEDBACK = `m-0 text-center text-[#4a4666] ${TEXT_SM}`;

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

const PASSWORD_INLINE_FIELD =
  'flex items-center w-full max-w-[64.7vw] mx-auto mb-[2.1vw] gap-[2.67vw] ' +
  'md:max-w-[38.8vw] md:mb-[1.25vw] md:gap-[1.6vw] ' +
  'lg:max-w-[22.8vw] lg:mb-[0.74vw] lg:gap-[0.94vw]';

const NICKNAME_INLINE_FIELD =
  'flex items-center w-full max-w-[64.7vw] mx-auto mb-[2.1vw] gap-[2.67vw] ' +
  'md:max-w-[38.8vw] md:mb-[1.25vw] md:gap-[1.6vw] ' +
  'lg:max-w-[22.8vw] lg:mb-[0.74vw] lg:gap-[0.94vw]';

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
  'h-[8.2vw] rounded-[2vw] border-[0.5vw] pl-[2.67vw] pr-[11.5vw] ' +
  'md:h-[4.9vw] md:rounded-[1.15vw] md:border-[0.3vw] md:pl-[1.6vw] md:pr-[6.9vw] ' +
  `lg:h-[2.9vw] lg:rounded-[0.55vw] lg:border-[0.156vw] lg:pl-[0.94vw] lg:pr-[4.05vw] ${TEXT_INPUT}`;

/** 설정 — 인라인 인풋 (버튼 없음, 패딩 균등) */
const INLINE_INPUT_ONLY =
  'w-full border-white/80 bg-white/45 text-text-main font-ui outline-none focus:border-[#f0d09e] ' +
  'h-[8.2vw] rounded-[2vw] border-[0.5vw] px-[2.67vw] ' +
  'md:h-[4.9vw] md:rounded-[1.15vw] md:border-[0.3vw] md:px-[1.6vw] ' +
  `lg:h-[2.9vw] lg:rounded-[0.55vw] lg:border-[0.156vw] lg:px-[0.94vw] ${TEXT_INPUT}`;

/** 설정 — 인라인 버튼 (입력 내부 우측 고정) */
const INLINE_BUTTON =
  'absolute top-1/2 -translate-y-1/2 bg-[var(--color-accept-button)] text-white font-ui leading-none cursor-pointer disabled:opacity-70 ' +
  'right-[1.6vw] h-[4.8vw] rounded-[1.5vw] px-[1.42vw] ' +
  'md:right-[0.96vw] md:h-[2.85vw] md:rounded-[0.88vw] md:px-[0.85vw] ' +
  `lg:right-[0.47vw] lg:h-[1.68vw] lg:rounded-[0.42vw] lg:px-[0.39vw] ${TEXT_XS}`;

const PASSWORD_ACTION_ROW =
  'flex w-full max-w-[64.7vw] mx-auto justify-end ' +
  'md:max-w-[38.8vw] ' +
  'lg:max-w-[22.8vw]';

const PASSWORD_ACTION_BUTTON =
  'bg-[var(--color-accept-button)] text-white font-ui leading-none cursor-pointer disabled:opacity-70 ' +
  'min-w-[15.1vw] h-[4.8vw] rounded-[1.5vw] px-[1.42vw] ' +
  'md:min-w-[9vw] md:h-[2.85vw] md:rounded-[0.88vw] md:px-[0.85vw] ' +
  `lg:min-w-[5.3vw] lg:h-[1.68vw] lg:rounded-[0.42vw] lg:px-[0.39vw] ${TEXT_XS}`;

/** 설정 — 토글 버튼 (허용/거부) */
const TOGGLE_BTN =
  'border border-[#59506f] rounded-full text-text-main font-ui cursor-pointer disabled:opacity-[0.65] ' +
  'min-w-[15.1vw] h-[6.65vw] ' +
  'md:min-w-[9vw] md:h-[3.98vw] ' +
  `lg:min-w-[5.3vw] lg:h-[2.34vw] ${TEXT_XS}`;

/** 설정 — 비밀번호 일치 여부 피드백 */
const INLINE_FEEDBACK =
  'w-full max-w-[64.7vw] mx-auto text-right ' +
  '-mt-[1.33vw] mb-[1.2vw] ' +
  'md:max-w-[38.8vw] md:-mt-[0.8vw] md:mb-[0.72vw] ' +
  `lg:max-w-[22.8vw] lg:-mt-[0.47vw] lg:mb-[0.42vw] ${TEXT_XS}`;

/** 소원 받기 링크 생성 버튼 래퍼 */
const SHARE_LINK_ACTION_WRAP = 'relative';

/** 소원 받기 링크 생성 결과 토스트 */
const SHARE_LINK_TOAST =
  'pointer-events-none absolute bottom-[calc(100%+2vw)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap ' +
  'rounded-[1.2vw] bg-black/60 px-[5.2vw] py-[1.4vw] text-[3.6vw] text-[#f7a0a0] ' +
  'md:bottom-[calc(100%+1.2vw)] md:rounded-[0.75vw] md:px-[3.3vw] md:py-[0.9vw] md:text-[2.3vw] ' +
  'lg:bottom-[calc(100%+0.8vw)] lg:rounded-[0.3vw] lg:px-[1.2vw] lg:py-[0.4vw] lg:text-[0.9vw]';

const SETTINGS_TOAST =
  'pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap ' +
  'rounded-[1.2vw] bg-black/78 px-[5.2vw] py-[1.4vw] text-base text-[#f7a0a0] ' +
  'md:rounded-[0.75vw] md:px-[3.3vw] md:py-[0.9vw] ' +
  'lg:rounded-[0.3vw] lg:px-[1.2vw] lg:py-[0.4vw]';

/** 소원 받기 링크 생성 버튼 */
const SHARE_LINK_BUTTON =
  'flex items-center justify-center gap-[1.5vw] md:gap-[0.9vw] lg:gap-[0.5vw] ' +
  'mx-auto bg-[#e4c28f] text-white font-ui font-semibold ' +
  '[text-shadow:_-2px_-2px_0_#3e2f5a,_2px_-2px_0_#3e2f5a,_-2px_2px_0_#3e2f5a,_2px_2px_0_#3e2f5a] ' +
  'border-[0.7vw] border-white md:border-[0.4vw] lg:border-[0.2vw] cursor-pointer disabled:opacity-70 transition-opacity ' +
  'mt-[4.44vw] w-full rounded-[2.22vw] py-[3vw] ' +
  'md:mt-[2.65vw] md:rounded-[1.3vw] md:py-[1.5vw] ' +
  `lg:mt-[2vw] lg:rounded-[0.625vw] lg:py-[0.8vw] ${TEXT_SHARE_BUTTON}`;

/** 소원 받기 링크 생성 버튼 양쪽 별 이미지 */
const SHARE_LINK_STAR_IMAGE =
  'h-[5vw] w-[5vw] shrink-0 md:h-[3vw] md:w-[3vw] lg:h-[1.3vw] lg:w-[1.3vw]';

type TabKey = 'sent' | 'inbox' | 'settings';

type NormalizedWish = {
  id: number | string;
  targetLabel: string;
  dateLabel: string;
  message: string;
};

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';
const MYPAGE_SENT_PAGE_STORAGE_KEY = 'myPageSentPage';
const MYPAGE_INBOX_PAGE_STORAGE_KEY = 'myPageInboxPage';
const PAGE_SIZE = 5;
const MIN_NICKNAME_LENGTH = 2;
const MAX_NICKNAME_LENGTH = 8;
const NICKNAME_RULE_MESSAGE = '닉네임은 2자 이상 8자 이하로 입력해주세요.';
const RECEIVED_WISHES_OPEN_DATE = new Date('2026-03-28T21:30:00+09:00');
const FORCE_OPEN_INBOX = false; // 받은 소원 목록 공개 강제 온오프 (false: 카운트다운 사용)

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

function normalizePasswordActionMessage(message: string) {
  return message === '비밀번호가 일치하지 않습니다.'
    ? CURRENT_PASSWORD_MISMATCH_MESSAGE
    : message;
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
  const [passwordActionMessage, setPasswordActionMessage] = useState('');
  const [isCreatingLink, setIsCreatingLink] = useState(false);
  const { errorToast: shareLinkMessage, showErrorToast: setShareLinkMessage } = useErrorToast();
  const {
    errorToast: settingsToastMessage,
    showErrorToast: setSettingsToastMessage,
    clearErrorToast: clearSettingsToastMessage,
  } = useErrorToast();
  const [isListLoading, setIsListLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isUpdatingProfileRequest, setIsUpdatingProfileRequest] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [hasLoadedSentOnce, setHasLoadedSentOnce] = useState(false);
  const [hasLoadedInboxOnce, setHasLoadedInboxOnce] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(
    () => FORCE_OPEN_INBOX || Date.now() >= RECEIVED_WISHES_OPEN_DATE.getTime()
  );

  const [sentPageIndex, setSentPageIndex] = useState(() => {
    const savedPage = Number(window.sessionStorage.getItem(MYPAGE_SENT_PAGE_STORAGE_KEY));
    return Number.isInteger(savedPage) && savedPage >= 0 ? savedPage : 0;
  });
  const [sentTotalPages, setSentTotalPages] = useState(0);

  const [inboxPage, setInboxPage] = useState(() => {
    const savedPage = Number(window.sessionStorage.getItem(MYPAGE_INBOX_PAGE_STORAGE_KEY));
    return Number.isInteger(savedPage) && savedPage >= 0 ? savedPage : 0;
  });
  const [inboxTotalPages, setInboxTotalPages] = useState(0);

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_SENT_PAGE_STORAGE_KEY, String(sentPageIndex));
  }, [sentPageIndex]);

  useEffect(() => {
    window.sessionStorage.setItem(MYPAGE_INBOX_PAGE_STORAGE_KEY, String(inboxPage));
  }, [inboxPage]);

  useEffect(() => {
    if (activeTab === 'settings') {
      return;
    }

    if (activeTab === 'inbox' && !isInboxOpen) {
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
            page: sentPageIndex,
            size: PAGE_SIZE,
            sortField: 'createdAt',
          });

          if (!result.success) {
            setListMessage(result.message ?? '보낸 소원 목록을 불러오지 못했습니다.');
            return;
          }

          const wishes = (result.data?.content ?? [])
            .filter((item: SentWishItem) => item.status !== 'REPORTED')
            .map(normalizeSentWish);
          setSentWishes(wishes);
          setSentTotalPages(result.data?.totalPages ?? 0);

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
    inboxPage,
    isInboxOpen,
    sentPageIndex,
  ]);

  useEffect(() => {
    if (activeTab !== 'settings') {
      setNicknameDraft('');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setSettingsMessage('');
      clearSettingsToastMessage();
      return;
    }

    const loadProfile = async () => {
      setIsProfileLoading(true);
      setSettingsMessage('');

      try {
        const result = await getMyProfileApi();
        const profile = result.data;

        if (!result.success || !profile) {
          setSettingsToastMessage(result.message ?? '프로필 정보를 불러오지 못했습니다.');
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
          setSettingsToastMessage('프로필 조회 API를 찾을 수 없습니다.');
        } else {
          setSettingsToastMessage(extractErrorMessage(error, '프로필 정보를 불러오지 못했습니다.'));
        }
      } finally {
        setIsProfileLoading(false);
      }
    };

    void loadProfile();
  }, [activeTab, clearSettingsToastMessage, setSettingsToastMessage]);

  const handleNicknameUpdate = async () => {
    const nextNickname = nicknameDraft.trim();

    if (!nextNickname) {
      setSettingsToastMessage('닉네임을 입력해 주세요.');
      return;
    }

    if (nextNickname.length < MIN_NICKNAME_LENGTH || nextNickname.length > MAX_NICKNAME_LENGTH) {
      setSettingsMessage(NICKNAME_RULE_MESSAGE);
      return;
    }

    setIsUpdatingProfileRequest(true);
    setSettingsMessage('');

    try {
      const result = await updateMyProfileApi({ nickname: nextNickname });

      if (!result.success) {
        setSettingsToastMessage(result.message ?? '닉네임을 수정하지 못했습니다.');
        return;
      }

      setNickname(result.data?.nickname ?? nextNickname);
      setNicknameDraft(result.data?.nickname ?? nextNickname);
      setSettingsMessage(result.message ?? '닉네임을 수정했습니다.');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setSettingsToastMessage('닉네임 수정 API를 찾을 수 없습니다.');
      } else {
        setSettingsToastMessage(extractErrorMessage(error, '닉네임을 수정하지 못했습니다.'));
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
        setSettingsToastMessage(result.message ?? '익명 수신 설정을 수정하지 못했습니다.');
        return;
      }

      setAllowAnonymousWish(result.data?.allowAnonymousWish ?? nextValue);
      setSettingsMessage('');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setSettingsToastMessage('프로필 수정 API를 찾을 수 없습니다.');
      } else {
        setSettingsToastMessage(extractErrorMessage(error, '익명 수신 설정을 수정하지 못했습니다.'));
      }
    } finally {
      setIsUpdatingProfileRequest(false);
    }
  };

  const handlePasswordUpdate = async () => {
    const trimmedCurrentPassword = currentPassword.trim();
    const trimmedNewPassword = newPassword.trim();
    const trimmedNewPasswordConfirm = newPasswordConfirm.trim();
    const isNewPasswordLengthValid =
      trimmedNewPassword.length >= MIN_PASSWORD_LENGTH &&
      trimmedNewPassword.length <= MAX_PASSWORD_LENGTH;
    const hasNewPasswordLetter = PASSWORD_LETTER_REGEX.test(trimmedNewPassword);
    const hasNewPasswordNumber = PASSWORD_NUMBER_REGEX.test(trimmedNewPassword);
    const isNewPasswordAllowed = PASSWORD_ALLOWED_REGEX.test(trimmedNewPassword);
    const isNewPasswordRuleValid =
      isNewPasswordLengthValid &&
      hasNewPasswordLetter &&
      hasNewPasswordNumber &&
      isNewPasswordAllowed;

    if (!trimmedCurrentPassword) {
      setPasswordActionMessage('현재 비밀번호를 입력해 주세요.');
      return;
    }

    if (!trimmedNewPassword) {
      setPasswordActionMessage('새 비밀번호를 입력해 주세요.');
      return;
    }

    if (!trimmedNewPasswordConfirm) {
      setPasswordActionMessage('비밀번호 확인을 입력해 주세요.');
      return;
    }

    if (!isNewPasswordRuleValid) {
      setPasswordActionMessage('');
      return;
    }

    if (trimmedNewPassword !== trimmedNewPasswordConfirm) {
      setPasswordActionMessage('');
      return;
    }

    if (trimmedCurrentPassword === trimmedNewPassword) {
      setPasswordActionMessage('새 비밀번호는 현재 비밀번호와 달라야 합니다.');
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordActionMessage('');

    try {
      const result = await updateMyPasswordApi({
        currentPassword: trimmedCurrentPassword,
        newPassword: trimmedNewPassword,
      });

      if (!result.success) {
        setPasswordActionMessage(
          normalizePasswordActionMessage(result.message ?? '비밀번호를 수정하지 못했습니다.')
        );
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setPasswordActionMessage(result.message ?? PASSWORD_UPDATED_MESSAGE);
    } catch (error) {
      setPasswordActionMessage(
        normalizePasswordActionMessage(extractErrorMessage(error, '비밀번호를 수정하지 못했습니다.'))
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleCreateWishLink = async () => {
    if (!wishEventId) {
      setShareLinkMessage('이벤트 정보를 불러올 수 없습니다.');
      return;
    }

    setIsCreatingLink(true);

    try {
      const result = await createShareLinkApi(wishEventId);

      if (!result.success || !result.data?.token) {
        setShareLinkMessage(result.message ?? '링크 생성에 실패했습니다.');
        return;
      }

      const shareUrl = `${window.location.origin}/w/${result.data.token}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareLinkMessage('소원 받기 링크가 클립보드에 복사되었습니다.');
    } catch (error) {
      setShareLinkMessage(extractErrorMessage(error, '링크 생성에 실패했습니다.'));
    } finally {
      setIsCreatingLink(false);
    }
  };

  const handleInboxOpen = useCallback(() => setIsInboxOpen(true), []);

  const wishesToShow = activeTab === 'sent' ? sentWishes : receivedWishes;
  const visibleSentPages = getVisibleInboxPages(sentPageIndex, sentTotalPages);
  const visibleInboxPages = getVisibleInboxPages(inboxPage, inboxTotalPages);
  const isUpdatingNickname = isUpdatingProfileRequest;
  const isUpdatingProfile = isProfileLoading || isUpdatingProfileRequest;
  const shouldShowInboxCountdown = activeTab === 'inbox' && !isInboxOpen;
  const shouldShowListLoading =
    isListLoading && ((activeTab === 'sent' && !hasLoadedSentOnce) || (activeTab === 'inbox' && !hasLoadedInboxOnce));
  const trimmedNicknameDraft = nicknameDraft.trim();
  const isNicknameLengthValid =
    trimmedNicknameDraft.length === 0 ||
    (trimmedNicknameDraft.length >= MIN_NICKNAME_LENGTH &&
      trimmedNicknameDraft.length <= MAX_NICKNAME_LENGTH);
  const isNewPasswordLengthValid =
    newPassword.length >= MIN_PASSWORD_LENGTH &&
    newPassword.length <= MAX_PASSWORD_LENGTH;
  const hasNewPasswordLetter = PASSWORD_LETTER_REGEX.test(newPassword);
  const hasNewPasswordNumber = PASSWORD_NUMBER_REGEX.test(newPassword);
  const isNewPasswordAllowed = PASSWORD_ALLOWED_REGEX.test(newPassword);
  const isNewPasswordRuleValid =
    isNewPasswordLengthValid &&
    hasNewPasswordLetter &&
    hasNewPasswordNumber &&
    isNewPasswordAllowed;
  const isPasswordMatched =
    newPassword !== '' &&
    newPasswordConfirm !== '' &&
    newPassword === newPasswordConfirm &&
    isNewPasswordRuleValid;
  const isPasswordMismatched =
    newPassword !== '' &&
    newPasswordConfirm !== '' &&
    newPassword !== newPasswordConfirm;
  const nicknameFeedbackMessage =
    settingsMessage === NICKNAME_UPDATED_MESSAGE
      ? NICKNAME_UPDATED_MESSAGE
      : !isNicknameLengthValid
        ? NICKNAME_RULE_MESSAGE
        : '';
  const nicknameFeedbackColor =
    settingsMessage === NICKNAME_UPDATED_MESSAGE ? 'text-[#4b47ff]' : 'text-[#b14a2f]';
  const isPasswordUpdateSuccess = passwordActionMessage === PASSWORD_UPDATED_MESSAGE;
  const passwordFeedbackMessage =
    isPasswordUpdateSuccess
      ? PASSWORD_UPDATED_MESSAGE
      : newPassword && !isNewPasswordRuleValid
      ? PASSWORD_RULE_MESSAGE
      : isPasswordMatched
        ? '비밀번호가 일치합니다.'
        : isPasswordMismatched
          ? '비밀번호가 일치하지 않습니다.'
          : '';
  const passwordFeedbackColor =
    isPasswordUpdateSuccess
      ? 'text-[#4b47ff]'
      : newPassword && !isNewPasswordRuleValid
      ? 'text-[#b14a2f]'
      : isPasswordMatched
        ? 'text-[#4b47ff]'
        : 'text-[#b14a2f]';
  const passwordActionColor =
    'text-[#b14a2f]';

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-dvh flex-col pb-[12.22vw]"
    >
      <style>{MYPAGE_SCROLLBAR_CSS}</style>
      <Header />
      <SideMenu />

      {/* 메인 컨텐츠 영역 */}
      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">

        {/* 게시판 섹션 */}
        <div className={`relative ${BOARD_MAX_W}`} aria-label="마이페이지">
          {settingsToastMessage ? <div className={SETTINGS_TOAST}>{settingsToastMessage}</div> : null}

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

                <div>
                  <h2 className={SECTION_TITLE}>내 정보</h2>

                  <div className={PROFILE_ROW}>
                    <span className={PROFILE_LABEL}>이메일</span>
                    <span className={`text-[#4a4666] break-all ${TEXT_SM}`}>{email || '-'}</span>
                  </div>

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
                  <div className={NICKNAME_INLINE_FIELD}>
                    <label htmlFor="nickname" className={INLINE_LABEL}>수정할 닉네임</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="nickname"
                        type="text"
                        value={nicknameDraft}
                        onChange={(event) => setNicknameDraft(event.target.value)}
                        onBlur={() => setNicknameDraft((prev) => prev.slice(0, MAX_NICKNAME_LENGTH))}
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

                  <p className={`${INLINE_FEEDBACK} ${nicknameFeedbackColor} ${nicknameFeedbackMessage ? '' : 'invisible'}`}>
                    {nicknameFeedbackMessage || '\u00A0'}
                  </p>

                  {/* 현재 비밀번호 */}
                  <div className={PASSWORD_INLINE_FIELD}>
                    <label htmlFor="current-password" className={INLINE_LABEL}>현재 비밀번호</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(event) => {
                          setCurrentPassword(event.target.value);
                          setPasswordActionMessage('');
                        }}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT_ONLY}
                      />
                    </div>
                  </div>

                  {/* 새로운 비밀번호 */}
                  <div className={PASSWORD_INLINE_FIELD}>
                    <label htmlFor="new-password" className={INLINE_LABEL}>새로운 비밀번호</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(event) => {
                          setNewPassword(event.target.value);
                          setPasswordActionMessage('');
                        }}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT_ONLY}
                      />
                    </div>
                  </div>

                  {/* 비밀번호 확인 */}
                  <div className={PASSWORD_INLINE_FIELD}>
                    <label htmlFor="new-password-confirm" className={INLINE_LABEL}>비밀번호 확인</label>
                    <div className={INLINE_CONTROL}>
                      <input
                        id="new-password-confirm"
                        type="password"
                        value={newPasswordConfirm}
                        onChange={(event) => {
                          setNewPasswordConfirm(event.target.value);
                          setPasswordActionMessage('');
                        }}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className={INLINE_INPUT_ONLY}
                      />
                    </div>
                  </div>

                  {/* 비밀번호 일치 여부 */}
                  <p className={`${INLINE_FEEDBACK} ${passwordFeedbackColor} ${passwordFeedbackMessage ? '' : 'invisible'}`}>
                    {passwordFeedbackMessage || '\u00A0'}
                  </p>

                  <p
                    className={`${INLINE_FEEDBACK} ${passwordActionColor} ${
                      passwordActionMessage && !isPasswordUpdateSuccess ? '' : 'invisible'
                    }`}
                  >
                    {passwordActionMessage || '\u00A0'}
                  </p>

                  <div className={PASSWORD_ACTION_ROW}>
                    <button
                      type="button"
                      className={PASSWORD_ACTION_BUTTON}
                      onClick={() => void handlePasswordUpdate()}
                      disabled={isProfileLoading || isUpdatingPassword}
                    >
                      {isUpdatingPassword ? '수정 중...' : '수정'}
                    </button>
                  </div>
                </div>

              </div>

            ) : shouldShowInboxCountdown ? (

              /* 카운트다운 패널 */
              <div className={INBOX_COUNTDOWN_PANEL}>
                <InboxCountdown onOpen={handleInboxOpen} />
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
                    <PaginationNav
                      page={sentPageIndex}
                      totalPages={sentTotalPages}
                      visiblePages={visibleSentPages}
                      onPageChange={setSentPageIndex}
                      ariaLabel="보낸 소원 페이지네이션"
                    />
                  ) : (
                    <PaginationNav
                      page={inboxPage}
                      totalPages={inboxTotalPages}
                      visiblePages={visibleInboxPages}
                      onPageChange={setInboxPage}
                      ariaLabel="받은 소원 페이지네이션"
                    />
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
            <div className={SHARE_LINK_ACTION_WRAP}>
              {shareLinkMessage ? (
                <div className={SHARE_LINK_TOAST}>
                  {shareLinkMessage}
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => void handleCreateWishLink()}
                disabled={isCreatingLink || !wishEventId}
                className={SHARE_LINK_BUTTON}
              >
                <img src={shareLinkStarImage} alt="" aria-hidden="true" className={SHARE_LINK_STAR_IMAGE} />
                {isCreatingLink ? '링크 생성 중...' : '소원 받기 링크 생성'}
                <img src={shareLinkStarImage} alt="" aria-hidden="true" className={SHARE_LINK_STAR_IMAGE} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 소원 받기 링크 결과 모달 */}
    </CityBackground>
  );
}
