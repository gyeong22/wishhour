import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import CityBackground from '../components/common/CityBackground';
import type { ApiResponse } from '../features/auth/types';
import { getWishDetailApi, type WishDetail } from '../features/users/api';
import './WishDetailPage.css';

type TabKey = 'sent' | 'inbox' | 'settings';

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent', label: '보낸 소원' },
  { key: 'inbox', label: '받은 소원' },
  { key: 'settings', label: '설정' },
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
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const numericWishId = Number(wishId);

    if (!Number.isFinite(numericWishId)) {
      setMessage('유효하지 않은 소원 ID입니다.');
      setIsLoading(false);
      return;
    }

    const loadWishDetail = async () => {
      setIsLoading(true);
      setMessage('');

      try {
        const result = await getWishDetailApi(numericWishId);

        if (!result.success || !result.data) {
          setMessage(result.message ?? '소원 정보를 불러오지 못했습니다.');
          return;
        }

        setWishDetail(result.data);
      } catch (error) {
        setMessage(extractErrorMessage(error, '소원 정보를 불러오지 못했습니다.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadWishDetail();
  }, [wishId]);

  return (
    <CityBackground
      fixedToViewport
      contentClassName="flex min-h-screen flex-col pb-44"
    >
      <Header showTitle={false} />
      <SideMenu />
      <button
        type="button"
        aria-label="메뉴 버튼"
        className="hidden"
      >
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="wish-detail-layout px-4 sm:px-6">
        <h1 id="project-title" className="wish-detail-logo">
          WISH HOUR
        </h1>

        <section className="wish-detail-board" aria-label="소원 상세 조회">
          <div className="wish-detail-tabs" role="tablist" aria-label="마이페이지 탭">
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
              &lt;- 뒤로가기
            </button>

            {isLoading ? (
              <p className="wish-detail-message">소원 정보를 불러오는 중입니다.</p>
            ) : wishDetail ? (
              <div className="wish-detail-content">
                <div className="wish-detail-meta-grid">
                  <div className="wish-detail-meta-item">
                    <span className="wish-detail-label">닉네임</span>
                    <span className="wish-detail-value">{wishDetail.nickname ?? '익명'}</span>
                  </div>
                  <div className="wish-detail-meta-item">
                    <span className="wish-detail-label">국가</span>
                    <span className="wish-detail-value">
                      {wishDetail.country
                        ? `${wishDetail.country.countryName} (${wishDetail.country.countryCode})`
                        : '-'}
                    </span>
                  </div>
                  <div className="wish-detail-meta-item">
                    <span className="wish-detail-label">작성 시각</span>
                    <span className="wish-detail-value">{formatDateTime(wishDetail.createdAt)}</span>
                  </div>
                  <div className="wish-detail-meta-item">
                    <span className="wish-detail-label">수정 시각</span>
                    <span className="wish-detail-value">{formatDateTime(wishDetail.updatedAt)}</span>
                  </div>
                </div>

                <div className="wish-detail-body">
                  <p className="wish-detail-body-text">{wishDetail.content}</p>
                </div>
              </div>
            ) : (
              <p className="wish-detail-message">{message || '소원 정보를 찾을 수 없습니다.'}</p>
            )}
          </div>
        </section>
      </div>
    </CityBackground>
  );
}
