import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import WishConfirmModal from '../features/wishes/components/WishConfirmModal';
import WishDetailCard from '../features/wishes/components/WishDetailCard';
import WishReportModal from '../features/wishes/components/WishReportModal';
import { useWishImageShare } from '../features/wishes/hooks/useWishImageShare';
import { useWishReportFlow } from '../features/wishes/hooks/useWishReportFlow';
import { extractWishErrorMessage } from '../features/wishes/utils/wishDetail';
import { getMyProfileApi, getWishDetailApi, type WishDetail } from '../features/users/api';

// ============================================
// 타입 / 상수 데이터
// ============================================
type TabKey = 'sent' | 'inbox' | 'settings';

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent', label: '보낸 소원' },
  { key: 'inbox', label: '받은 소원' },
  { key: 'settings', label: '설정' },
];

// ============================================
// 크기 토큰
// ============================================
const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';

const TAB_COMMON =
  'border border-b-0 border-[#59506f] font-ui cursor-pointer transition-all ' +
  'w-[24.4vw] rounded-t-[2.22vw] ' +
  'md:w-[14.6vw] md:rounded-t-[1.3vw] ' +
  'lg:w-[8.59vw] lg:rounded-t-[0.78vw]';

const TAB_INACTIVE =
  'bg-[rgba(125,116,141,0.82)] text-white h-[7.1vw] md:h-[4.25vw] lg:h-[2.5vw]';

const TAB_ACTIVE = 'bg-[#e4c28f] text-[#3e3959] h-[8.875vw] md:h-[5.31vw] lg:h-[3.125vw]';

const PANEL =
  'w-full flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

const PANEL_MIN_H = 'min-h-[89vw] md:min-h-[53vw] lg:min-h-[31.25vw]';

// ============================================
// WishDetailPage
// ============================================
export default function WishDetailPage() {
  const navigate = useNavigate();
  const { wishId } = useParams();
  const sharePanelRef = useRef<HTMLDivElement | null>(null);

  const [activeTab] = useState<TabKey>(() => {
    const savedTab = window.sessionStorage.getItem(MYPAGE_TAB_STORAGE_KEY);

    if (savedTab === 'sent' || savedTab === 'inbox' || savedTab === 'settings') {
      return savedTab;
    }

    return 'sent';
  });

  const [wishDetail, setWishDetail] = useState<WishDetail | null>(null);
  const [viewerNickname, setViewerNickname] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const numericWishId = Number(wishId);
  const resolvedWishId = Number.isFinite(numericWishId) ? numericWishId : null;

  const {
    isReportModalOpen,
    isReportCompleteOpen,
    selectedReason,
    detailReason,
    reportMessage,
    isSubmittingReport,
    setSelectedReason,
    setDetailReason,
    openReportModal: handleOpenReportModal,
    closeReportModal: handleCloseReportModal,
    closeReportCompleteModal,
    submitReport: handleSubmitReport,
  } = useWishReportFlow({ wishId: resolvedWishId });

  const {
    isSharing,
    isShareCompleteOpen,
    handleShare,
    closeShareCompleteModal,
  } = useWishImageShare({
    panelRef: sharePanelRef,
    fileName: `wish-${wishId ?? 'detail'}.png`,
    canShare: Boolean(wishDetail),
  });

  const detailRecipientLabel =
    wishDetail?.recipientTarget?.trim() || wishDetail?.recipientUser?.trim() || '-';
  const detailToLabel = activeTab === 'sent' ? detailRecipientLabel : viewerNickname || '익명';
  const isUserWish = wishDetail?.recipientType === 'USER';

  // ============================================
  // 데이터 로드
  // ============================================
  useEffect(() => {
    if (!resolvedWishId) {
      setMessage('유효하지 않은 소원 ID입니다.');
      setIsLoading(false);
      return;
    }

    const loadWishDetail = async () => {
      setIsLoading(true);
      setMessage('');

      try {
        const result = await getWishDetailApi(resolvedWishId);

        if (!result.success || !result.data) {
          setMessage(result.message ?? '소원 정보를 불러오지 못했습니다.');
          return;
        }

        setWishDetail(result.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (error.response?.status === 403) {
            setMessage('이 소원은 작성자 또는 수신자만 조회할 수 있습니다.');
            return;
          }

          if (error.response?.status === 404) {
            setMessage('존재하지 않는 소원입니다.');
            return;
          }
        }

        setMessage(extractWishErrorMessage(error, '소원 정보를 불러오지 못했습니다.'));
      } finally {
        setIsLoading(false);
      }
    };

    void loadWishDetail();
  }, [resolvedWishId]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const result = await getMyProfileApi();

        if (result.success && result.data?.nickname) {
          setViewerNickname(result.data.nickname);
        }
      } catch {
        // 상세 페이지에서 프로필 실패는 무시
      }
    };

    void loadProfile();
  }, []);

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header />
      <SideMenu />

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">
        <section className={BOARD_MAX_W} aria-label="소원 상세 조회">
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
                onClick={() => {
                  window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, tab.key);
                  navigate('/mypage');
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <WishDetailCard
            containerClassName={`${PANEL} ${PANEL_MIN_H}`}
            closeButtonLabel="뒤로가기"
            closeButtonClassName="self-start"
            onClose={() => navigate(-1)}
            panelRef={sharePanelRef}
            wishDetail={wishDetail}
            isLoading={isLoading}
            message={message}
            toLabel={detailToLabel}
            onShare={() => void handleShare()}
            onReport={handleOpenReportModal}
            isSharing={isSharing}
          />
        </section>
      </div>

      <WishReportModal
        open={isReportModalOpen}
        isUserWish={isUserWish}
        selectedReason={selectedReason}
        detailReason={detailReason}
        reportMessage={reportMessage}
        isSubmittingReport={isSubmittingReport}
        onClose={handleCloseReportModal}
        onReasonChange={setSelectedReason}
        onDetailReasonChange={setDetailReason}
        onSubmit={() => void handleSubmitReport()}
        titleId="wish-report-title"
      />

      <WishConfirmModal
        open={isReportCompleteOpen}
        message="신고가 정상적으로 접수되었습니다."
        onClose={closeReportCompleteModal}
      />

      <WishConfirmModal
        open={isShareCompleteOpen}
        message="소원 이미지가 저장되었습니다."
        onClose={closeShareCompleteModal}
      />
    </CityBackground>
  );
}
