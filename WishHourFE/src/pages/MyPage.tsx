import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './MyPage.css';
import CityBackground from '../components/common/CityBackground';
import Input from '../components/ui/Input';
import { sendPasswordResetEmailVerificationApi } from '../features/auth/api';
import type { ApiResponse } from '../features/auth/types';
import {
  getInboxWishesApi,
  getMyProfileApi,
  getSentWishesApi,
  updateNicknameApi,
  type InboxWishItem,
  type SentWishItem,
} from '../features/users/api';

type TabKey = 'sent' | 'inbox' | 'settings';

type NormalizedWish = {
  id: number | string;
  targetLabel: string;
  dateLabel: string;
  message: string;
};

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';
const MYPAGE_SENT_PAGE_STORAGE_KEY = 'myPageSentPage';
const MYPAGE_SENT_CURSOR_STORAGE_KEY = 'myPageSentCursorMap';
const MYPAGE_INBOX_PAGE_STORAGE_KEY = 'myPageInboxPage';
const PAGE_SIZE = 5;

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
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [listMessage, setListMessage] = useState('');
  const [settingsMessage, setSettingsMessage] = useState('');
  const [isListLoading, setIsListLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isUpdatingNickname, setIsUpdatingNickname] = useState(false);
  const [isSendingPasswordMail, setIsSendingPasswordMail] = useState(false);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);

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
    if (activeTab === 'settings') {
      return;
    }

    const loadWishes = async () => {
      setIsListLoading(true);
      setListMessage('');

      try {
        if (activeTab === 'sent') {
          const result = await getSentWishesApi({
            cursor: sentCursorByPage[sentPageIndex] ?? undefined,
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
            setListMessage('보낸 소원이 아직 없습니다.');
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
          setListMessage('받은 소원이 아직 없습니다.');
        }
      } catch (error) {
        setListMessage(extractErrorMessage(error, '소원 목록을 불러오지 못했습니다.'));
      } finally {
        setIsListLoading(false);
      }
    };

    void loadWishes();
  }, [activeTab, inboxPage, sentCursorByPage, sentPageIndex]);

  useEffect(() => {
    if (activeTab !== 'settings' || hasLoadedProfile) {
      return;
    }

    const loadProfile = async () => {
      setIsProfileLoading(true);
      setSettingsMessage('');

      try {
        const result = await getMyProfileApi();
        const profile = result.data;

        if (!result.success || !profile) {
          setSettingsMessage(result.message ?? '프로필 API가 아직 준비되지 않았습니다.');
          return;
        }

        setNickname(profile.nickname ?? '');
        setNicknameDraft(profile.nickname ?? '');
        setEmail(profile.email ?? '');
        setHasLoadedProfile(true);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setSettingsMessage('프로필 조회 API가 아직 백엔드에 구현되지 않았습니다.');
        } else {
          setSettingsMessage(extractErrorMessage(error, '프로필 정보를 불러오지 못했습니다.'));
        }
      } finally {
        setIsProfileLoading(false);
      }
    };

    void loadProfile();
  }, [activeTab, hasLoadedProfile]);

  const handleNicknameUpdate = async () => {
    if (!nicknameDraft.trim()) {
      setSettingsMessage('닉네임을 입력해주세요.');
      return;
    }

    setIsUpdatingNickname(true);
    setSettingsMessage('');

    try {
      const result = await updateNicknameApi({ nickname: nicknameDraft.trim() });

      if (!result.success) {
        setSettingsMessage(result.message ?? '닉네임 변경에 실패했습니다.');
        return;
      }

      const nextNickname = result.data?.nickname ?? nicknameDraft.trim();
      setNickname(nextNickname);
      setNicknameDraft(nextNickname);
      setSettingsMessage(result.message ?? '닉네임이 변경되었습니다.');
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setSettingsMessage('닉네임 변경 API가 아직 백엔드에 구현되지 않았습니다.');
      } else {
        setSettingsMessage(extractErrorMessage(error, '닉네임 변경에 실패했습니다.'));
      }
    } finally {
      setIsUpdatingNickname(false);
    }
  };

  const handleSendPasswordResetMail = async () => {
    if (!email) {
      setSettingsMessage('이메일 정보가 없어 인증 메일을 보낼 수 없습니다.');
      return;
    }

    setIsSendingPasswordMail(true);
    setSettingsMessage('');

    try {
      const result = await sendPasswordResetEmailVerificationApi({ email });

      if (!result.success) {
        setSettingsMessage(result.message ?? '비밀번호 재설정 인증 메일 발송에 실패했습니다.');
        return;
      }

      setSettingsMessage(result.message ?? '비밀번호 재설정 인증 메일을 보냈습니다.');
    } catch (error) {
      setSettingsMessage(
        extractErrorMessage(error, '비밀번호 재설정 인증 메일 발송에 실패했습니다.')
      );
    } finally {
      setIsSendingPasswordMail(false);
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

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-screen flex-col px-4 pb-44 pt-1 sm:px-6 sm:pt-2"
    >
      <button
        type="button"
        aria-label="메뉴"
        className="relative z-20 flex h-10 w-10 flex-col items-start justify-center gap-1.5 self-start pl-1"
      >
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="mypage-layout">
        <h1 id="project-title" className="mypage-logo">
          WISH HOUR
        </h1>

        <section className="mypage-board" aria-label="마이페이지">
          <div className="mypage-tabs" role="tablist" aria-label="마이페이지 메뉴">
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
                  <h2 className="mypage-section-title">내 프로필</h2>
                  <div className="mypage-profile-row">
                    <span className="mypage-profile-label">이메일</span>
                    <span className="mypage-profile-value">{email || '-'}</span>
                  </div>
                  <div className="mypage-profile-row">
                    <span className="mypage-profile-label">현재 닉네임</span>
                    <span className="mypage-profile-value">{nickname || '-'}</span>
                  </div>
                </div>

                <div className="mypage-settings-section">
                  <h2 className="mypage-section-title">닉네임 수정</h2>
                  <Input
                    id="nickname"
                    label="닉네임"
                    value={nicknameDraft}
                    onChange={setNicknameDraft}
                    disabled={isProfileLoading || isUpdatingNickname}
                    className="mypage-input-row"
                    labelClassName="w-16 sm:w-20"
                  />
                  <button
                    type="button"
                    className="mypage-action-button"
                    onClick={handleNicknameUpdate}
                    disabled={isProfileLoading || isUpdatingNickname}
                  >
                    {isUpdatingNickname ? '변경 중...' : '닉네임 변경'}
                  </button>
                </div>

                <div className="mypage-settings-section">
                  <h2 className="mypage-section-title">비밀번호 수정</h2>
                  <p className="mypage-settings-description">
                    가입한 이메일로 비밀번호 재설정 인증 메일을 보냅니다.
                  </p>
                  <button
                    type="button"
                    className="mypage-action-button"
                    onClick={handleSendPasswordResetMail}
                    disabled={isProfileLoading || isSendingPasswordMail}
                  >
                    {isSendingPasswordMail ? '메일 발송 중...' : '인증 메일 보내기'}
                  </button>
                </div>

                {settingsMessage ? (
                  <p className="mypage-feedback">{settingsMessage}</p>
                ) : isProfileLoading ? (
                  <p className="mypage-feedback">프로필 정보를 불러오는 중입니다.</p>
                ) : null}
              </div>
            ) : (
              <>
                <div className="mypage-list">
                  {isListLoading ? (
                    <p className="mypage-empty">소원 목록을 불러오는 중입니다.</p>
                  ) : wishesToShow.length > 0 ? (
                    wishesToShow.map((wish) => (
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
                          <p className="mypage-letter-message">{wish.message || '내용이 없습니다.'}</p>
                          <span className="mypage-letter-divider" aria-hidden="true" />
                        </article>
                      </button>
                    ))
                  ) : (
                    <p className="mypage-empty">{listMessage || '표시할 소원이 없습니다.'}</p>
                  )}
                </div>

                <div className="mypage-list-footer">
                  {activeTab === 'sent' ? (
                    <nav className="mypage-pagination" aria-label="보낸 소원 페이지 이동">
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
                    <nav className="mypage-pagination" aria-label="받은 소원 페이지 이동">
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
