import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import CityBackground from '../components/common/CityBackground';
import type { ApiResponse } from '../features/auth/types';
import { getMyProfileApi, getWishDetailApi, type WishDetail } from '../features/users/api';
import './WishDetailPage.css';

type TabKey = 'sent' | 'inbox' | 'settings';

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent', label: '\uBCF4\uB0B8 \uC18C\uC6D0' },
  { key: 'inbox', label: '\uBC1B\uC740 \uC18C\uC6D0' },
  { key: 'settings', label: '\uC124\uC815' },
];

function formatDateTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function extractErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export default function WishDetailPage() {
  const navigate = useNavigate();
  const { wishId } = useParams();
  const [activeTab] = useState<TabKey>(() => {
    const savedTab = window.sessionStorage.getItem(MYPAGE_TAB_STORAGE_KEY);

    if (savedTab === 'sent' || savedTab === 'inbox' || savedTab === 'settings') {
      return savedTab;
    }

    return 'sent';
  });
  const [wishDetail, setWishDetail] = useState<WishDetail | null>(null);
  const [myNickname, setMyNickname] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const numericWishId = Number(wishId);

    if (!Number.isFinite(numericWishId)) {
      setMessage('?醫륁뒞??? ??? ???뜚 ID??낅빍??');
      setIsLoading(false);
      return;
    }

    const loadWishDetail = async () => {
      setIsLoading(true);
      setMessage('');

      try {
        const result = await getWishDetailApi(numericWishId);

        if (!result.success || !result.data) {
          setMessage(result.message ?? '???뜚 ?類ｋ궖???븍뜄???? 筌륁궢六??щ빍??');
          return;
        }

        setWishDetail(result.data);
      } catch (error) {
        setMessage(extractErrorMessage(error, '???뜚 ?類ｋ궖???븍뜄???? 筌륁궢六??щ빍??'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadWishDetail();
  }, [wishId]);

  useEffect(() => {
    const loadMyProfile = async () => {
      try {
        const result = await getMyProfileApi();

        if (result.success && result.data?.nickname) {
          setMyNickname(result.data.nickname);
        }
      } catch {
        // Ignore profile lookup failures in detail view.
      }
    };

    void loadMyProfile();
  }, []);

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-screen flex-col pb-44"
    >
      <Header />
      <SideMenu />
      <button
        type="button"
        aria-label={'\uBA54\uB274 \uBC84\uD2BC'}
        className="hidden"
      >
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="wish-detail-layout px-4 sm:px-6">
        <section className="wish-detail-board" aria-label={'\uC18C\uC6D0 \uC0C1\uC138 \uC870\uD68C'}>
          <div className="wish-detail-tabs" role="tablist" aria-label={'\uB9C8\uC774\uD398\uC774\uC9C0 \uD0ED'}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`wish-detail-tab ${activeTab === tab.key ? 'is-active' : ''}`}
                onClick={() => {
                  window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, tab.key);
                  navigate('/mypage');
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="wish-detail-panel">
            <button type="button" className="wish-detail-back" onClick={() => navigate(-1)}>
              {'<-'} {'\uB4A4\uB85C\uAC00\uAE30'}
            </button>
            {isLoading ? (
              <p className="wish-detail-message">{'\uC18C\uC6D0 \uC815\uBCF4\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\uC785\uB2C8\uB2E4.'}</p>
            ) : wishDetail ? (
              <div className="wish-detail-content">
                <p className="wish-detail-date">{formatDateTime(wishDetail.createdAt)}</p>
                <p className="wish-detail-to">TO. {myNickname || '\uB098'}</p>
                <div className="wish-detail-body">
                  <p className="wish-detail-body-text">{wishDetail.content}</p>
                </div>
                <p className="wish-detail-from">FROM. {wishDetail.nickname ?? '\uC775\uBA85'}</p>
              </div>
            ) : (
              <p className="wish-detail-message">{message || '\uC18C\uC6D0 \uC815\uBCF4\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.'}</p>
            )}
          </div>
        </section>
      </div>
    </CityBackground>
  );
}
