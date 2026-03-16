import axios from 'axios';
import { useEffect, useState } from 'react';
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
  type WishListItem,
} from '../features/users/api';

type TabKey = 'sent' | 'inbox' | 'settings';

type NormalizedWish = {
  id: number | string;
  targetLabel: string;
  dateLabel: string;
  message: string;
};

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

function normalizeWish(item: WishListItem, tab: TabKey): NormalizedWish {
  const fallbackName = tab === 'sent' ? 'TO. 알 수 없음' : 'FROM. 알 수 없음';
  const counterpart =
    tab === 'sent'
      ? item.recipient ?? item.title ?? item.sender
      : item.sender ?? item.title ?? item.recipient;

  return {
    id: item.id,
    targetLabel: counterpart ? `${tab === 'sent' ? 'TO.' : 'FROM.'} ${counterpart}` : fallbackName,
    dateLabel: formatDate(item.sentAt ?? item.receivedAt ?? item.createdAt ?? item.date),
    message: item.content ?? item.message ?? '',
  };
}

function extractWishList(data: WishListItem[] | { content?: WishListItem[] } | null | undefined) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  return [];
}

export default function MyPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('sent');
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

  useEffect(() => {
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

        setNickname(profile.nickname ?? '');
        setNicknameDraft(profile.nickname ?? '');
        setEmail(profile.email ?? '');
      } catch (error) {
        setSettingsMessage(extractErrorMessage(error, '프로필 정보를 불러오지 못했습니다.'));
      } finally {
        setIsProfileLoading(false);
      }
    };

    void loadProfile();
  }, []);

  useEffect(() => {
    if (activeTab === 'settings') {
      return;
    }

    const loadWishes = async () => {
      setIsListLoading(true);
      setListMessage('');

      try {
        const result = activeTab === 'sent' ? await getSentWishesApi() : await getInboxWishesApi();
        const wishes = extractWishList(result.data).map((item) => normalizeWish(item, activeTab));

        if (!result.success) {
          setListMessage(result.message ?? '소원 목록을 불러오지 못했습니다.');
          return;
        }

        if (activeTab === 'sent') {
          setSentWishes(wishes);
        } else {
          setReceivedWishes(wishes);
        }

        if (wishes.length === 0) {
          setListMessage(
            activeTab === 'sent' ? '보낸 소원이 아직 없습니다.' : '받은 소원이 아직 없습니다.'
          );
        }
      } catch (error) {
        setListMessage(extractErrorMessage(error, '소원 목록을 불러오지 못했습니다.'));
      } finally {
        setIsListLoading(false);
      }
    };

    void loadWishes();
  }, [activeTab]);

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
      setSettingsMessage(extractErrorMessage(error, '닉네임 변경에 실패했습니다.'));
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

  const wishesToShow = activeTab === 'sent' ? sentWishes : receivedWishes;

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
                      <article key={wish.id} className="mypage-letter">
                        <header className="mypage-letter-header">
                          <span>{wish.targetLabel}</span>
                          <time>{wish.dateLabel}</time>
                        </header>
                        <p className="mypage-letter-message">{wish.message || '내용이 없습니다.'}</p>
                      </article>
                    ))
                  ) : (
                    <p className="mypage-empty">{listMessage || '표시할 소원이 없습니다.'}</p>
                  )}
                </div>

                <div className="mypage-list-footer">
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
