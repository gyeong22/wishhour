import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import Input from '../components/ui/Input';
import type { ApiResponse } from '../features/auth/types';
import {
  getInboxWishesApi,
  getMyProfileApi,
  getSentWishesApi,
  updateMyPasswordApi,
  updateMyProfileApi,
  type InboxWishItem,
  type SentWishItem,
} from '../features/users/api';
import './MyPage.css';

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
  return {
    id: item.wishId,
    targetLabel: `TO. ${item.recipientNickname?.trim() || '-'}`,
    dateLabel: formatDate(item.createdAt),
    message: item.content,
  };
}

function normalizeInboxWish(item: InboxWishItem): NormalizedWish {
  return {
    id: item.wishId,
    targetLabel: `FROM. ${item.senderNickname?.trim() || '-'}`,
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

          const wishes = (result.data?.items ?? []).map(normalizeSentWish);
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

        const wishes = (result.data?.content ?? []).map(normalizeInboxWish);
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
      contentClassName="flex min-h-screen flex-col pb-44"
    >
      <Header />
      <SideMenu />
      <button
        type="button"
        aria-label="메뉴"
        className="hidden"
      >
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="mypage-layout relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-4 pt-[calc(5vh+6vw)] sm:px-6">

        <section className="mypage-board" aria-label="마이페이지">
          <div className="mypage-tabs" role="tablist" aria-label="마이페이지 탭">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`mypage-tab ${activeTab === tab.key ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mypage-panel">
            {activeTab === 'settings' ? (
              <div className="mypage-settings">
                <div className="mypage-settings-section">
                  <h2 className="mypage-section-title">내 정보</h2>
                  <div className="mypage-profile-row">
                    <span className="mypage-profile-label">이메일</span>
                    <span className="mypage-profile-value">{email || '-'}</span>
                  </div>
                  <div className="mypage-profile-row">
                    <span className="mypage-profile-label">닉네임</span>
                    <span className="mypage-profile-value">{nickname || '-'}</span>
                  </div>
                </div>

                <div className="mypage-settings-section">
                  <h2 className="mypage-section-title">내 정보 수정</h2>
                  <div className="mypage-profile-row">
                    <span className="mypage-profile-label">익명 수신 여부</span>
                    <div className="mypage-toggle-group" role="group" aria-label="익명 수신 설정">
                      <button
                        type="button"
                        className={`mypage-toggle-button ${allowAnonymousWish === true ? 'is-active' : ''}`}
                        onClick={() => handleAllowAnonymousWishChange(true)}
                        disabled={isUpdatingProfile}
                      >
                        허용
                      </button>
                      <button
                        type="button"
                        className={`mypage-toggle-button ${allowAnonymousWish === false ? 'is-active' : ''}`}
                        onClick={() => handleAllowAnonymousWishChange(false)}
                        disabled={isUpdatingProfile}
                      >
                        거부
                      </button>
                    </div>
                  </div>
                  <div className="mypage-inline-field mypage-input-row">
                    <label htmlFor="nickname" className="mypage-inline-label">
                      수정할 닉네임
                    </label>
                    <div className="mypage-inline-control">
                      <input
                        id="nickname"
                        type="text"
                        value={nicknameDraft}
                        onChange={(event) => setNicknameDraft(event.target.value)}
                        disabled={isUpdatingProfile}
                        className="mypage-inline-input"
                      />
                      <button
                        type="button"
                        className="mypage-inline-button"
                        onClick={handleNicknameUpdate}
                        disabled={isUpdatingProfile}
                      >
                        {isUpdatingNickname ? '수정 중...' : '수정'}
                      </button>
                    </div>
                  </div>
                  <Input
                    id="current-password"
                    label="현재 비밀번호"
                    type="password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    disabled={isProfileLoading || isUpdatingPassword}
                    className="mypage-input-row"
                    labelClassName="w-28 whitespace-nowrap text-xs"
                    inputClassName="w-[168px] flex-none"
                  />
                  <div className="mypage-inline-field mypage-input-row">
                    <label htmlFor="new-password" className="mypage-inline-label">
                      새로운 비밀번호
                    </label>
                    <div className="mypage-inline-control">
                      <input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className="mypage-inline-input"
                      />
                    </div>
                  </div>
                  <div className="mypage-inline-field mypage-input-row">
                    <label htmlFor="new-password-confirm" className="mypage-inline-label">
                      비밀번호 확인
                    </label>
                    <div className="mypage-inline-control">
                      <input
                        id="new-password-confirm"
                        type="password"
                        value={newPasswordConfirm}
                        onChange={(event) => setNewPasswordConfirm(event.target.value)}
                        disabled={isProfileLoading || isUpdatingPassword}
                        className="mypage-inline-input"
                      />
                      <button
                        type="button"
                        className="mypage-inline-button"
                        onClick={handlePasswordUpdate}
                        disabled={isProfileLoading || isUpdatingPassword}
                      >
                        {isUpdatingPassword ? '수정 중...' : '수정'}
                      </button>
                    </div>
                  </div>
                  {isPasswordMatched ? (
                    <p className="mypage-inline-feedback success">비밀번호가 일치합니다.</p>
                  ) : isPasswordMismatched ? (
                    <p className="mypage-inline-feedback error">비밀번호가 일치하지 않습니다.</p>
                  ) : null}
                </div>
                {settingsMessage ? (
                  <p className="mypage-feedback">{settingsMessage}</p>
                ) : isProfileLoading ? (
                  <p className="mypage-feedback">내 정보를 불러오는 중입니다.</p>
                ) : null}
              </div>
            ) : shouldShowInboxCountdown ? (
              <div className="mypage-countdown-panel" aria-live="polite">
                <p className="mypage-countdown-date">3월 28일</p>
                <p className="mypage-countdown-title">오후 9시 반 공개</p>
                <div className="mypage-countdown-grid">
                  <div className="mypage-countdown-item">
                    <div className="mypage-countdown-box">
                      <span className="mypage-countdown-value">
                        {padCountdownUnit(receivedRevealCountdown.days)}
                      </span>
                    </div>
                    <span className="mypage-countdown-label">day</span>
                  </div>
                  <div className="mypage-countdown-item">
                    <div className="mypage-countdown-box">
                      <span className="mypage-countdown-value">
                        {padCountdownUnit(receivedRevealCountdown.hours)}
                      </span>
                    </div>
                    <span className="mypage-countdown-label">hours</span>
                  </div>
                  <div className="mypage-countdown-item">
                    <div className="mypage-countdown-box">
                      <span className="mypage-countdown-value">
                        {padCountdownUnit(receivedRevealCountdown.minutes)}
                      </span>
                    </div>
                    <span className="mypage-countdown-label">minutes</span>
                  </div>
                  <div className="mypage-countdown-item">
                    <div className="mypage-countdown-box">
                      <span className="mypage-countdown-value">
                        {padCountdownUnit(receivedRevealCountdown.seconds)}
                      </span>
                    </div>
                    <span className="mypage-countdown-label">seconds</span>
                  </div>

            ) : (
              <>
                <div className="mypage-list">
                  {shouldShowListLoading ? (
                    <p className="mypage-empty">소원 목록을 불러오는 중입니다.</p>
                  ) : wishesToShow.length > 0 ? (
                    wishesToShow.map((wish)                     wishesToShow.map((wish) => (
                      <button
                        key={wish.id}
                        type="button"
                        className="mypage-letter-button"
                        onClick={() => navigate(`/wish/${wish.id}`)}
                      >
                        <article className="mypage-letter">
                          <header className="mypage-letter-header">
                            <span>{wish.targetLabel}</span>
                            <time>{wish.dateLabel}</time>
                          </header>
                          <p className="mypage-letter-message">{wish.message || '소원 내용이 없습니다.'}</p>
                          <span className="mypage-letter-divider" aria-hidden="true" />
                        </article>
                      </button>
                    ))
 <p className="mypage-empty">{listMessage || '소원이 없습니다.'}</p>
                  )}
                </div>

                <div className="mypage-list-footer">
                  {activeTab === 'sent' ? (
                    <nav className="mypage-pagination" aria-label="보낸 소원 페이지네이션">
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={handleSentPrevPage}
                        disabled={sentPageIndex === 0}
                        aria-label="이전 페이지"
                      >
                        ◀
                      </button>
                      {sentPageLabels.map((label, index) => (
                        <span key={`${label}-${index}`} className="mypage-page-group">
                          <button
                            type="button"
                            className={`mypage-page ${Number(label) === sentPageIndex + 1 ? 'is-current' : ''}`}
                            disabled
                          >
                            {label}
                          </button>
                          {index < sentPageLabels.length - 1 ? (
                            <span className="mypage-page-separator" aria-hidden="true">
                              |
                            </span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={handleSentNextPage}
                        disabled={!sentHasNext}
                        aria-label="다음 페이지"
                      >
                        ▶
                      </button>
                    </nav>
                  ) : (
                    <nav className="mypage-pagination" aria-label="받은 소원 페이지네이션">
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={() => setInboxPage((prev) => Math.max(prev - 1, 0))}
                        disabled={inboxPage === 0}
                        aria-label="이전 페이지"
                      >
                        ◀
                      </button>
                      {visibleInboxPages.map((index, visibleIndex) => (
                        <span key={index} className="mypage-page-group">
                          <button
                            type="button"
                            className={`mypage-page ${inboxPage === index ? 'is-current' : ''}`}
                            onClick={() => setInboxPage(index)}
                          >
                            {index + 1}
                          </button>
                          {visibleIndex < visibleInboxPages.length - 1 ? (
                            <span className="mypage-page-separator" aria-hidden="true">
                              |
                            </span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={() =>
                          setInboxPage((prev) => Math.min(prev + 1, Math.max(inboxTotalPages - 1, 0)))
                        }
                        disabled={inboxTotalPages === 0 || inboxPage >= inboxTotalPages - 1}
                        aria-label="다음 페이지"
                      >
                        ▶
/button>
                          {visibleIndex < visibleInboxPages.length - 1 ? (
                            <span className="mypage-page-separator" aria-hidden="true">
                              |
                            </span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={() =>
                          setInboxPage((prev) => Math.min(prev + 1, Math.max(inboxTotalPages - 1, 0)))
                        }
                        disabled={inboxTotalPages === 0 || inboxPage >= inboxTotalPages - 1}
                        aria-label="?ㅼ쓬 ?섏씠吏"
                      >
                        ??
Index < visibleInboxPages.length - 1 ? (
                            <span className="mypage-page-separator" aria-hidden="true">
                              |
                            </span>
                          ) : null}
                        </span>
                      ))}
                      <button
                        type="button"
                        className="mypage-page-arrow"
                        onClick={() =>
                          setInboxPage((prev) => Math.min(prev + 1, Math.max(inboxTotalPages - 1, 0)))
                        }
                        disabled={inboxTotalPages === 0 || inboxPage >= inboxTotalPages - 1}
                        aria-label="?ㅼ쓬 ?섏씠吏"
                      >
                        ??
                      </button>
                    </nav>
                  )}

                  {listMessage && wishesToShow.length > 0 ? (
                    <p className="mypage-feedback">{listMessage}</p>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </CityBackground>
  );
}
