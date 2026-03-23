import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import CityBackground from '../components/common/CityBackground';
import type { ApiResponse } from '../features/auth/types';
import {
  getMyProfileApi,
  getWishDetailApi,
  reportWishApi,
  type ReportReasonType,
  type WishDetail,
} from '../features/users/api';
import './WishDetailPage.css';

type TabKey = 'sent' | 'inbox' | 'settings';

const MYPAGE_TAB_STORAGE_KEY = 'myPageActiveTab';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'sent', label: '보낸 소원' },
  { key: 'inbox', label: '받은 소원' },
  { key: 'settings', label: '설정' },
];

const REPORT_REASON_OPTIONS: Array<{ value: ReportReasonType; label: string }> = [
  { value: 'SPAM', label: '낚시/놀람/도배' },
  { value: 'ADVERTISEMENT', label: '상업적 광고 및 판매' },
  { value: 'POLITICAL', label: '정당/정치인 비하 및 선거운동' },
  { value: 'ILLEGAL_CONTENT', label: '불법촬영물 등의 유통' },
  { value: 'SEXUAL', label: '음란물/불건전한 만남 및 대화' },
  { value: 'ABUSE', label: '욕설/비하' },
  { value: 'FRAUD', label: '유출/사칭/사기' },
  { value: 'OTHER', label: '기타' },
];

function formatDateTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const formatted = parsed.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateTimeMatch = formatted.match(/^(.+?\.)\s+(\d{2}:\d{2})$/);

  if (!dateTimeMatch) {
    return formatted;
  }

  const [, datePart, timePart] = dateTimeMatch;
  return `${datePart.replace(/\. /g, '.')} ${timePart}`;
}

function extractErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function downloadBlob(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(objectUrl);
}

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
  const [myNickname, setMyNickname] = useState('');
  const [viewerNickname, setViewerNickname] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isReportCompleteOpen, setIsReportCompleteOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<ReportReasonType | ''>('');
  const [detailReason, setDetailReason] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isShareCompleteOpen, setIsShareCompleteOpen] = useState(false);
  const detailRecipientLabel =
    wishDetail?.recipientTarget?.trim() || wishDetail?.recipientUser?.trim() || '-';
  const detailToLabel = activeTab === 'sent' ? detailRecipientLabel : viewerNickname;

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

        setMessage(extractErrorMessage(error, '소원 정보를 불러오지 못했습니다.'));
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
          setViewerNickname(result.data.nickname);
        }
      } catch {
        // Ignore profile lookup failures in detail view.
      }
    };

    void loadMyProfile();
  }, []);

  useEffect(() => {
    setMyNickname(detailToLabel);
  }, [detailToLabel]);

  const handleOpenReportModal = () => {
    setReportMessage('');
    setIsReportModalOpen(true);
  };

  const handleCloseReportModal = () => {
    if (isSubmittingReport) {
      return;
    }

    setIsReportModalOpen(false);
    setSelectedReason('');
    setDetailReason('');
    setReportMessage('');
  };

  const handleSubmitReport = async () => {
    const numericWishId = Number(wishId);

    if (!Number.isFinite(numericWishId)) {
      setReportMessage('신고할 소원 정보를 확인할 수 없습니다.');
      return;
    }

    if (!selectedReason) {
      setReportMessage('신고 사유를 선택해 주세요.');
      return;
    }

    const trimmedDetailReason = detailReason.trim();

    if (selectedReason === 'OTHER' && !trimmedDetailReason) {
      setReportMessage('기타 사유를 선택한 경우 상세 내용을 입력해 주세요.');
      return;
    }

    if (trimmedDetailReason.length > 200) {
      setReportMessage('상세 신고 사유는 200자 이하로 입력해 주세요.');
      return;
    }

    setIsSubmittingReport(true);
    setReportMessage('');

    try {
      const result = await reportWishApi(numericWishId, {
        reasonType: selectedReason,
        detailReason: selectedReason === 'OTHER' ? trimmedDetailReason : null,
      });

      if (!result.success) {
        setReportMessage(result.message ?? '신고를 접수하지 못했습니다.');
        return;
      }

      setIsReportModalOpen(false);
      setSelectedReason('');
      setDetailReason('');
      setIsReportCompleteOpen(true);
    } catch (error) {
      if (axios.isAxiosError<ApiResponse<null>>(error)) {
        setReportMessage(error.response?.data?.message ?? '신고를 접수하지 못했습니다.');
        return;
      }

      setReportMessage('신고를 접수하지 못했습니다.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleShare = async () => {
    if (!sharePanelRef.current || !wishDetail || isSharing) {
      return;
    }

    setIsSharing(true);

    try {
      const { toBlob } = await import('html-to-image');

      await document.fonts?.ready;

      const pixelRatio =
        typeof window === 'undefined' ? 2 : Math.max(2, window.devicePixelRatio || 1);

      const blob = await toBlob(sharePanelRef.current, {
        backgroundColor: 'rgba(243, 242, 245, 0.96)',
        cacheBust: true,
        pixelRatio,
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset.shareExclude === 'true'),
      });

      if (!blob) {
        throw new Error('Failed to create wish image.');
      }

      const fileName = `wish-${wishId ?? 'detail'}.png`;
      downloadBlob(blob, fileName);
      setIsShareCompleteOpen(true);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-44">
      <Header />
      <SideMenu />
      <button type="button" aria-label="메뉴 열기" className="hidden">
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="ml-[5px] block h-[4px] w-[27px] rounded-full bg-text-accent" />
        <span className="block h-[4px] w-[27px] rounded-full bg-text-accent" />
      </button>

      <div className="wish-detail-layout px-4 sm:px-6">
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

          <div className="wish-detail-panel" ref={sharePanelRef}>
            <button
              type="button"
              className="wish-detail-back"
              onClick={() => navigate(-1)}
              data-share-exclude="true"
            >
              {'<-'} 뒤로가기
            </button>
            {isLoading ? (
              <p className="wish-detail-message">소원 정보를 불러오는 중입니다.</p>
            ) : wishDetail ? (
              <div className="wish-detail-content">
                <div className="wish-detail-meta-row">
                  <p className="wish-detail-to">TO. {myNickname || '익명'}</p>
                  <p className="wish-detail-date">{formatDateTime(wishDetail.createdAt)}</p>
                </div>
                <div className="wish-detail-body">
                  <p className="wish-detail-body-text">
                    {wishDetail.status === 'REPORTED' ? '신고된 소원입니다.' : wishDetail.content}
                  </p>
                </div>
                <p className="wish-detail-from">FROM. {wishDetail.nickname ?? '익명'}</p>
                <div className="wish-detail-actions" data-share-exclude="true">
                  <button
                    type="button"
                    className="wish-detail-action"
                    onClick={handleShare}
                    disabled={isSharing}
                  >
                    공유하기
                  </button>
                  <button
                    type="button"
                    className="wish-detail-action"
                    onClick={handleOpenReportModal}
                  >
                    신고하기
                  </button>
                </div>
              </div>
            ) : (
              <p className="wish-detail-message">{message || '소원 정보를 찾을 수 없습니다.'}</p>
            )}
          </div>
        </section>
      </div>

      {isReportModalOpen ? (
        <div className="wish-detail-modal-overlay" role="presentation">
          <div
            className="wish-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wish-report-title"
          >
            <h2 id="wish-report-title" className="wish-detail-modal-title">
              소원 신고하기
            </h2>
            <p className="wish-detail-modal-description">
              더 나은 소원 공간을 위해 신고 사유를 선택해 주세요.
              <br />
              신고가 접수되면 운영 정책에 따라 순차적으로 검토됩니다.
              <br />
              기타 사유를 선택한 경우에만 상세 내용을 입력해 주세요.
            </p>

            <label className="wish-detail-modal-label" htmlFor="wish-report-reason">
              신고 사유 선택
            </label>
            <select
              id="wish-report-reason"
              className="wish-detail-modal-select"
              value={selectedReason}
              onChange={(event) => setSelectedReason(event.target.value as ReportReasonType | '')}
              disabled={isSubmittingReport}
            >
              <option value="">신고 사유를 선택해 주세요.</option>
              {REPORT_REASON_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {selectedReason === 'OTHER' ? (
              <>
                <label className="wish-detail-modal-label" htmlFor="wish-report-detail">
                  상세 신고 사유
                </label>
                <textarea
                  id="wish-report-detail"
                  className="wish-detail-modal-textarea"
                  value={detailReason}
                  onChange={(event) => setDetailReason(event.target.value)}
                  maxLength={200}
                  placeholder="상세 신고 사유를 입력해 주세요."
                  disabled={isSubmittingReport}
                />
                <p className="wish-detail-modal-help">{detailReason.trim().length}/200</p>
              </>
            ) : null}

            {reportMessage ? <p className="wish-detail-modal-error">{reportMessage}</p> : null}

            <div className="wish-detail-modal-actions">
              <button
                type="button"
                className="wish-detail-modal-button is-secondary"
                onClick={handleCloseReportModal}
                disabled={isSubmittingReport}
              >
                취소
              </button>
              <button
                type="button"
                className="wish-detail-modal-button"
                onClick={handleSubmitReport}
                disabled={isSubmittingReport}
              >
                {isSubmittingReport ? '접수 중...' : '신고하기'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isReportCompleteOpen ? (
        <div className="wish-detail-modal-overlay" role="presentation">
          <div className="wish-detail-confirm-modal" role="dialog" aria-modal="true">
            <p className="wish-detail-confirm-message">신고가 정상적으로 접수되었습니다.</p>
            <button
              type="button"
              className="wish-detail-modal-button"
              onClick={() => setIsReportCompleteOpen(false)}
            >
              확인
            </button>
          </div>
        </div>
      ) : null}
      {isShareCompleteOpen ? (
        <div className="wish-detail-modal-overlay" role="presentation">
          <div className="wish-detail-confirm-modal" role="dialog" aria-modal="true">
            <p className="wish-detail-confirm-message">소원 이미지가 저장되었습니다.</p>
            <button
              type="button"
              className="wish-detail-modal-button"
              onClick={() => setIsShareCompleteOpen(false)}
            >
              확인
            </button>
          </div>
        </div>
      ) : null}
    </CityBackground>
  );
}
