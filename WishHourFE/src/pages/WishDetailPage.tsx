import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import ModalCard, {
  MODAL_PADDING,
  MODAL_CONFIRM_CONTENT,
  MODAL_TITLE,
  MODAL_DESC,
  MODAL_CONFIRM_MSG,
  MODAL_LABEL,
  MODAL_SELECT,
  MODAL_TEXTAREA,
  MODAL_HELP,
  MODAL_ERROR,
  MODAL_ACTIONS,
  MODAL_BTN,
  MODAL_BTN_SECONDARY,
} from '../components/common/Modal';
import SideMenu from '../components/common/SideMenu';
import type { ApiResponse } from '../features/auth/types';
import {
  getMyProfileApi,
  getWishDetailApi,
  reportWishApi,
  type ReportReasonType,
  type WishDetail,
} from '../features/users/api';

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

// ============================================
// ✏️ 크기 토큰 — 여기서 수정하세요
// MyPage/SearchPage와 동일한 배율 적용
// 모바일(×2.84) / 태블릿(×1.70) / 데스크톱(×1)
// ============================================

/** 게시판 컨테이너 최대 너비 — MyPage와 동일 */
const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

/** 텍스트 — 소형 (MyPage TEXT_XS) */
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';

// ============================================
// 탭 — MyPage와 동일
// ============================================

/** 탭 버튼 — 공통 */
const TAB_COMMON =
  'border border-b-0 border-[#59506f] font-ui cursor-pointer transition-all ' +
  'w-[24.4vw] rounded-t-[2.22vw] ' +
  'md:w-[14.6vw] md:rounded-t-[1.3vw] ' +
  'lg:w-[8.59vw] lg:rounded-t-[0.78vw]';

/** 탭 버튼 — 비활성 */
const TAB_INACTIVE = 'bg-[rgba(125,116,141,0.82)] text-white h-[7.1vw] md:h-[4.25vw] lg:h-[2.5vw]';

/** 탭 버튼 — 활성 */
const TAB_ACTIVE = 'bg-[#e4c28f] text-[#3e3959] h-[8.875vw] md:h-[5.31vw] lg:h-[3.125vw]';

// ============================================
// 패널 — MyPage와 동일
// ============================================

/** 패널 카드 */
const PANEL =
  'w-full flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

/** 패널 최소 높이 (BOARD_MAX_W 비율 유지) */
const PANEL_MIN_H = 'min-h-[89vw] md:min-h-[53vw] lg:min-h-[31.25vw]';

// ============================================
// 상세 내용 요소
// ============================================

/** 뒤로가기 버튼 */
const BACK_BTN =
  `border-none bg-transparent font-ui cursor-pointer p-0 self-start text-[#4a4666] ${TEXT_XS} ` +
  'mb-[3.95vw] md:mb-[2.36vw] lg:mb-[1.39vw]';

/** 메타 행 (TO + 날짜) */
const META_ROW = 'flex items-center justify-between gap-[4.54vw] md:gap-[2.72vw] lg:gap-[1.6vw]';

/** 소원 본문 영역 (위아래 점선 구분선) */
const BODY_SECTION =
  'border-t border-dashed border-[rgba(73,68,97,0.45)] flex-1 ' +
  'py-[4.73vw] md:py-[2.83vw] lg:py-[1.67vw]';

/** 콘텐츠 영역 갭 */
const CONTENT_GAP = 'flex flex-col flex-1 gap-[3.55vw] md:gap-[2.12vw] lg:gap-[1.25vw]';

/** 본문 텍스트 */
const BODY_TEXT = `m-0 text-[#4a4666] leading-[1.85] whitespace-pre-wrap break-words ${TEXT_XS}`;

/** FROM 서명 행 */
const FROM_LINE =
  `mt-auto border-t border-dashed border-[rgba(73,68,97,0.45)] text-right text-[#4a4666] ${TEXT_XS} ` +
  'pt-[4.73vw] md:pt-[2.83vw] lg:pt-[1.67vw]';

/** 액션 버튼 행 (공유/신고) */
const ACTIONS_ROW = 'flex justify-end gap-[2.76vw] md:gap-[1.65vw] lg:gap-[0.97vw]';

/** 액션 버튼 (공유/신고) */
const ACTION_BTN =
  `border-none bg-transparent font-ui cursor-pointer p-0 text-[rgba(74,70,102,0.72)] ` +
  `disabled:opacity-[0.7] ${TEXT_XS}`;

/** 로딩/에러 메시지 */
const MSG_TEXT =
  `text-center text-[#4a4666] ${TEXT_XS} ` +
  'mt-[15.78vw] md:mt-[9.44vw] lg:mt-[5.56vw]';

// ============================================
// 유틸 함수
// ============================================

function formatDateTime(value?: string | null) {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const formatted = parsed.toLocaleString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
  const match = formatted.match(/^(.+?\.)\s+(\d{2}:\d{2})$/);
  if (!match) return formatted;
  const [, datePart, timePart] = match;
  return `${datePart.replace(/\. /g, '.')} ${timePart}`;
}

function extractErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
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

// ============================================
// WishDetailPage
// ============================================

export default function WishDetailPage() {
  const navigate = useNavigate();
  const { wishId } = useParams();
  const sharePanelRef = useRef<HTMLDivElement | null>(null);

  const [activeTab] = useState<TabKey>(() => {
    const saved = window.sessionStorage.getItem(MYPAGE_TAB_STORAGE_KEY);
    if (saved === 'sent' || saved === 'inbox' || saved === 'settings') return saved;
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
  const isUserWish = wishDetail?.recipientType === 'USER';

  // 소원 상세 로드
  useEffect(() => {
    const numericWishId = Number(wishId);
    if (!Number.isFinite(numericWishId)) {
      setMessage('유효하지 않은 소원 ID입니다.');
      setIsLoading(false);
      return;
    }

    const load = async () => {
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

    void load();
  }, [wishId]);

  // 내 프로필 로드
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const result = await getMyProfileApi();
        if (result.success && result.data?.nickname) setViewerNickname(result.data.nickname);
      } catch {
        // 상세 페이지에서 프로필 실패는 무시
      }
    };
    void loadProfile();
  }, []);

  useEffect(() => {
    setMyNickname(detailToLabel);
  }, [detailToLabel]);

  // ============================================
  // 핸들러
  // ============================================

  const handleOpenReportModal = () => {
    setReportMessage('');
    setIsReportModalOpen(true);
  };

  const handleCloseReportModal = () => {
    if (isSubmittingReport) return;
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
    const trimmed = detailReason.trim();
    if (selectedReason === 'OTHER' && !trimmed) {
      setReportMessage('기타 사유를 선택한 경우 상세 내용을 입력해 주세요.');
      return;
    }
    if (trimmed.length > 200) {
      setReportMessage('상세 신고 사유는 200자 이하로 입력해 주세요.');
      return;
    }

    setIsSubmittingReport(true);
    setReportMessage('');
    try {
      const result = await reportWishApi(numericWishId, {
        reasonType: selectedReason,
        detailReason: selectedReason === 'OTHER' ? trimmed : null,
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
    if (!sharePanelRef.current || !wishDetail || isSharing) return;
    setIsSharing(true);
    try {
      const { toBlob } = await import('html-to-image');
      await document.fonts?.ready;
      const pixelRatio = typeof window === 'undefined' ? 2 : Math.max(2, window.devicePixelRatio || 1);
      const blob = await toBlob(sharePanelRef.current, {
        backgroundColor: 'rgba(243, 242, 245, 0.96)',
        cacheBust: true,
        pixelRatio,
        filter: (node) => !(node instanceof HTMLElement && node.dataset.shareExclude === 'true'),
      });
      if (!blob) throw new Error('Failed to create wish image.');
      downloadBlob(blob, `wish-${wishId ?? 'detail'}.png`);
      setIsShareCompleteOpen(true);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    } finally {
      setIsSharing(false);
    }
  };

  // ============================================
  // JSX
  // ============================================

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header />
      <SideMenu />

      {/* 메인 콘텐츠 */}
      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">
        <section className={BOARD_MAX_W} aria-label="소원 상세 조회">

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
                onClick={() => {
                  window.sessionStorage.setItem(MYPAGE_TAB_STORAGE_KEY, tab.key);
                  navigate('/mypage');
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 패널 */}
          <div className={`${PANEL} ${PANEL_MIN_H}`} ref={sharePanelRef}>

            {/* 뒤로가기 */}
            <button
              type="button"
              className={BACK_BTN}
              onClick={() => navigate(-1)}
              data-share-exclude="true"
            >
              {'<-'} 뒤로가기
            </button>

            {/* 상태별 콘텐츠 */}
            {isLoading ? (
              <p className={MSG_TEXT}>소원 정보를 불러오는 중입니다.</p>
            ) : wishDetail ? (
              <div className={CONTENT_GAP}>

                {/* TO + 날짜 */}
                <div className={META_ROW}>
                  <p className={`m-0 text-[#4a4666] ${TEXT_XS}`}>TO. {myNickname || '익명'}</p>
                  <p className={`m-0 text-[#4a4666] ${TEXT_XS}`}>{formatDateTime(wishDetail.createdAt)}</p>
                </div>

                {/* 본문 */}
                <div className={BODY_SECTION}>
                  <p className={BODY_TEXT}>
                    {wishDetail.status === 'REPORTED' ? '신고된 소원입니다.' : wishDetail.content}
                  </p>
                </div>

                {/* FROM */}
                <p className={FROM_LINE}>FROM. {wishDetail.nickname ?? '익명'}</p>

                {/* 액션 버튼 */}
                <div className={ACTIONS_ROW} data-share-exclude="true">
                  <button
                    type="button"
                    className={ACTION_BTN}
                    onClick={handleShare}
                    disabled={isSharing}
                  >
                    공유하기
                  </button>
                  <button
                    type="button"
                    className={ACTION_BTN}
                    onClick={handleOpenReportModal}
                  >
                    신고하기
                  </button>
                </div>

              </div>
            ) : (
              <p className={MSG_TEXT}>{message || '소원 정보를 찾을 수 없습니다.'}</p>
            )}

          </div>
        </section>
      </div>

      {/* ── 신고 모달 ── */}
      <ModalCard open={isReportModalOpen} onClose={handleCloseReportModal} cardClassName={MODAL_PADDING}>
        <h2 id="wish-report-title" className={MODAL_TITLE}>소원 신고하기</h2>
        <p className={MODAL_DESC}>
          더 나은 소원 공간을 위해 신고 사유를 선택해 주세요.<br />
          신고가 접수되면 운영 정책에 따라 순차적으로 검토됩니다.<br />
          {isUserWish && <>신고가 접수된 소원은 목록에서 바로 숨김 처리됩니다.<br /></>}
          기타 사유를 선택한 경우에는 상세 내용을 입력해 주세요.
        </p>

        <label className={MODAL_LABEL} htmlFor="wish-report-reason">신고 사유 선택</label>
        <select
          id="wish-report-reason"
          className={MODAL_SELECT}
          value={selectedReason}
          onChange={(e) => setSelectedReason(e.target.value as ReportReasonType | '')}
          disabled={isSubmittingReport}
        >
          <option value="">신고 사유를 선택해 주세요.</option>
          {REPORT_REASON_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {selectedReason === 'OTHER' && (
          <>
            <label className={MODAL_LABEL} htmlFor="wish-report-detail">상세 신고 사유</label>
            <textarea
              id="wish-report-detail"
              className={MODAL_TEXTAREA}
              value={detailReason}
              onChange={(e) => setDetailReason(e.target.value)}
              maxLength={200}
              placeholder="상세 신고 사유를 입력해 주세요."
              disabled={isSubmittingReport}
            />
            <p className={MODAL_HELP}>{detailReason.trim().length}/200</p>
          </>
        )}

        {/* 에러 메시지 — 공간 항상 확보 */}
        <p className={`${MODAL_ERROR} ${reportMessage ? 'visible' : 'invisible'}`}>
          {reportMessage || '\u00A0'}
        </p>

        <div className={MODAL_ACTIONS}>
          <button
            type="button"
            className={MODAL_BTN_SECONDARY}
            onClick={handleCloseReportModal}
            disabled={isSubmittingReport}
          >
            취소
          </button>
          <button
            type="button"
            className={MODAL_BTN}
            onClick={() => void handleSubmitReport()}
            disabled={isSubmittingReport}
          >
            {isSubmittingReport ? '접수 중...' : '신고하기'}
          </button>
        </div>
      </ModalCard>

      {/* ── 신고 완료 모달 ── */}
      <ModalCard open={isReportCompleteOpen} onClose={() => setIsReportCompleteOpen(false)}>
        <div className={MODAL_CONFIRM_CONTENT}>
          <p className={MODAL_CONFIRM_MSG}>신고가 정상적으로 접수되었습니다.</p>
          <button
            type="button"
            className={MODAL_BTN}
            onClick={() => setIsReportCompleteOpen(false)}
          >
            확인
          </button>
        </div>
      </ModalCard>

      {/* ── 공유 완료 모달 ── */}
      <ModalCard open={isShareCompleteOpen} onClose={() => setIsShareCompleteOpen(false)}>
        <div className={MODAL_CONFIRM_CONTENT}>
          <p className={MODAL_CONFIRM_MSG}>소원 이미지가 저장되었습니다.</p>
          <button
            type="button"
            className={MODAL_BTN}
            onClick={() => setIsShareCompleteOpen(false)}
          >
            확인
          </button>
        </div>
      </ModalCard>

    </CityBackground>
  );
}
