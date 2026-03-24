import axios from 'axios';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import PaginationNav from '../components/common/PaginationNav';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import GoldButton from '../components/ui/GoldButton';
import type { ApiResponse } from '../features/auth/types';
import {
  getMyProfileApi,
  getWishDetailApi,
  reportWishApi,
  type ReportReasonType,
  type WishDetail,
} from '../features/users/api';
import { searchWishes } from '../features/search/api';
import type { SearchResponseData } from '../features/search/types';

// ============================================
// 날짜 포맷 유틸
// ============================================
function formatDate(isoString: string): string {
  const d = new Date(isoString);
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yy}.${mm}.${dd}. ${hh}:${min}`;
}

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
// ✏️ 색상값 — 여기서 수정하세요
// ============================================
const C = {
  btnBg:      '#2a2142',
  btnBgHover: '#3a2e5a',
  btnText:    '#ffffff',
} as const;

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
// Tailwind 클래스 상수
// ============================================
const CLS = {
  page: [
    'relative z-10 flex flex-col items-center',
    'text-text-white',
    'pt-[calc(5vh+20vw)] md:pt-[calc(5vh+12vw)] lg:pt-[calc(5vh+6vw)]',
  ].join(' '),
  searchRow: [
    'mb-[3vw] flex gap-[2vw]',
    'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]',
    'md:mb-[1.75vw] md:gap-[1.2vw]',
    'lg:mb-[1vw] lg:gap-[0.7vw]',
  ].join(' '),
  inputWrap: [
    'relative flex flex-1 items-center backdrop-blur-sm',
    'rounded-[1.7vw] border border-white/25 bg-white/10',
    'md:rounded-[1vw] lg:rounded-[0.6vw]',
  ].join(' '),
  searchIcon: [
    'shrink-0 text-search-gold-icon',
    'ml-[2.5vw] h-[3.5vw] w-[3.5vw]',
    'md:ml-[1.5vw] md:h-[2vw] md:w-[2vw]',
    'lg:ml-[0.9vw] lg:h-[1.2vw] lg:w-[1.2vw]',
  ].join(' '),
  input: [
    'w-full bg-transparent outline-none',
    'text-text-white placeholder:text-search-gold-placeholder',
    'h-[10vw] px-[2vw] text-[3.5vw]',
    'md:h-[5.5vw] md:px-[1.2vw] md:text-[2vw]',
    'lg:h-[2.8vw] lg:px-[0.7vw] lg:text-[1vw]',
  ].join(' '),
  searchBtn: [
    'shrink-0',
    'h-[10vw] w-[20vw] rounded-[1.7vw] text-[3.5vw]',
    'md:h-[5.5vw] md:w-[12vw] md:rounded-[1vw] md:text-[2vw]',
    'lg:h-[2.8vw] lg:w-[7vw] lg:rounded-[0.6vw] lg:text-[1vw]',
  ].join(' '),
  statusText: [
    'text-text-white/70',
    'mb-[2vw] text-[3vw]',
    'md:mb-[1.2vw] md:text-[1.7vw]',
    'lg:mb-[0.7vw] lg:text-[0.85vw]',
  ].join(' '),
} as const;

// ============================================
// ✏️ 텍스트 크기 토큰
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
const TEXT_SM = 'text-[3.33vw] md:text-[2vw] lg:text-[1.17vw]';
const TEXT_BASE = 'text-[2.84vw] md:text-[1.7vw] lg:text-[1vw]';
const TEXT_LG = 'text-[5.68vw] md:text-[3.4vw] lg:text-[2vw]';

// ============================================
// 패널 + 편지 목록 + 페이지네이션 토큰 (MyPage와 동일)
// ============================================
const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

const PANEL =
  'w-full flex flex-col justify-between overflow-hidden ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

const WISH_LIST = 'flex flex-col min-h-[90vw] max-h-[90vw] overflow-y-auto md:min-h-[50vw] md:max-h-[50vw] lg:min-h-[28vw] lg:max-h-[28vw]';

const LETTER = 'border-b border-dashed border-[rgba(73,68,97,0.45)] py-[2.22vw] md:py-[1.3vw] lg:py-[0.78vw]';
const LETTER_HEADER = `flex items-center justify-between mb-[0.89vw] text-text-main md:mb-[0.53vw] lg:mb-[0.31vw] ${TEXT_XS}`;
const LETTER_MSG = `m-0 text-text-main leading-[1.2] break-keep ${TEXT_XS}`;
const LIST_FOOTER = 'min-h-[8vw] pt-[1.77vw] md:min-h-[4.8vw] md:pt-[1.06vw] lg:min-h-[2.8vw] lg:pt-[0.47vw]';
const TEXT_EMPTY = `m-auto text-center text-[#4a4666] ${TEXT_SM}`;

// ============================================
// 소원 상세 모달 토큰 (WishDetailPage와 동일)
// ============================================
const DETAIL_OVERLAY =
  'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(48,41,68,0.42)] ' +
  'p-[5.68vw] md:p-[3.4vw] lg:p-[2vw]';

const DETAIL_PANEL =
  'w-full max-w-[82vw] flex flex-col ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:max-w-[49vw] md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:max-w-[29vw] lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

const DETAIL_MIN_H = 'min-h-[82vw] md:min-h-[49vw] lg:min-h-[29vw]';

const CLOSE_BTN =
  `border-none bg-transparent font-ui cursor-pointer p-0 self-end text-[#4a4666] ${TEXT_XS} ` +
  'mb-[3.95vw] md:mb-[2.36vw] lg:mb-[1.39vw]';

const META_ROW = 'flex items-center justify-between gap-[4.54vw] md:gap-[2.72vw] lg:gap-[1.6vw]';

const BODY_SECTION =
  'border-t border-dashed border-[rgba(73,68,97,0.45)] flex-1 ' +
  'py-[4.73vw] md:py-[2.83vw] lg:py-[1.67vw]';

const CONTENT_GAP = 'flex flex-col flex-1 gap-[3.55vw] md:gap-[2.12vw] lg:gap-[1.25vw]';

const BODY_TEXT = `m-0 text-[#4a4666] leading-[1.85] whitespace-pre-wrap break-words ${TEXT_XS}`;

const FROM_LINE =
  `mt-auto border-t border-dashed border-[rgba(73,68,97,0.45)] text-right text-[#4a4666] ${TEXT_XS} ` +
  'pt-[4.73vw] md:pt-[2.83vw] lg:pt-[1.67vw]';

const ACTIONS_ROW = 'flex justify-end gap-[2.76vw] md:gap-[1.65vw] lg:gap-[0.97vw]';

const ACTION_BTN =
  `border-none bg-transparent font-ui cursor-pointer p-0 text-[rgba(74,70,102,0.72)] ` +
  `disabled:opacity-[0.7] ${TEXT_XS}`;

const MSG_TEXT =
  `text-center text-[#4a4666] ${TEXT_XS} ` +
  'mt-[15.78vw] md:mt-[9.44vw] lg:mt-[5.56vw]';

// ============================================
// 신고 모달 토큰 (WishDetailPage와 동일, z-index만 상향)
// ============================================
const MODAL_OVERLAY =
  'fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(48,41,68,0.42)] ' +
  'p-[5.68vw] md:p-[3.4vw] lg:p-[2vw]';

const MODAL_CARD =
  'w-full max-w-[82vw] border-[0.4vw] border-[rgba(104,97,125,0.78)] rounded-[1.19vw] ' +
  'bg-[rgba(232,231,234,0.98)] shadow-[0_20px_34px_rgba(20,14,37,0.18)] ' +
  'md:max-w-[49vw] md:border-[0.24vw] md:rounded-[0.71vw] ' +
  'lg:max-w-[29vw] lg:border-[0.14vw] lg:rounded-[0.42vw]';

const MODAL_PADDING =
  'px-[4.73vw] pt-[3.95vw] pb-[4.44vw] ' +
  'md:px-[2.83vw] md:pt-[2.36vw] md:pb-[2.65vw] ' +
  'lg:px-[1.67vw] lg:pt-[1.39vw] lg:pb-[1.56vw]';

const CONFIRM_CONTENT =
  'flex flex-col items-center gap-[3.55vw] px-[4.73vw] pt-[5.51vw] pb-[3.95vw] ' +
  'md:gap-[2.12vw] md:px-[2.83vw] md:pt-[3.3vw] md:pb-[2.36vw] ' +
  'lg:gap-[1.25vw] lg:px-[1.67vw] lg:pt-[1.94vw] lg:pb-[1.39vw]';

const MODAL_TITLE = `m-0 text-center text-[#4a4666] ${TEXT_LG}`;
const MODAL_DESC =
  `m-0 text-[#4a4666] text-center leading-[1.3] ${TEXT_XS} ` +
  'mt-[1.84vw] md:mt-[1.1vw] lg:mt-[0.69vw]';
const CONFIRM_MSG = 'text-[3.95vw] md:text-[2.36vw] lg:text-[1.39vw] m-0 text-[#4a4666] text-center';

const MODAL_LABEL =
  `block text-[#4a4666] ${TEXT_SM} ` +
  'mt-[3.95vw] mb-[1.13vw] md:mt-[2.36vw] md:mb-[0.68vw] lg:mt-[0.97vw] lg:mb-[0.42vw]';

const MODAL_SELECT =
  `w-full border-[0.4vw] border-white/[0.92] rounded-[1.58vw] ` +
  `bg-[rgba(245,245,247,0.98)] text-[#4a4666] font-ui ${TEXT_SM} ` +
  'min-h-[9.07vw] px-[1.97vw] ' +
  'md:border-[0.24vw] md:rounded-[0.94vw] md:min-h-[5.42vw] md:px-[1.18vw] ' +
  'lg:border-[0.14vw] lg:rounded-[0.56vw] lg:min-h-[3.19vw] lg:px-[0.69vw]';

const MODAL_TEXTAREA =
  `w-full border-[0.4vw] border-white/[0.92] rounded-[1.58vw] ` +
  `bg-[rgba(245,245,247,0.98)] text-[#4a4666] font-ui resize-none leading-[1.7] ${TEXT_SM} ` +
  'min-h-[23.3vw] py-[2.76vw] px-[3.15vw] ' +
  'md:border-[0.24vw] md:rounded-[0.94vw] md:min-h-[13.9vw] md:py-[1.65vw] md:px-[1.89vw] ' +
  'lg:border-[0.14vw] lg:rounded-[0.56vw] lg:min-h-[8.19vw] lg:py-[0.97vw] lg:px-[1.11vw]';

const MODAL_HELP = `m-0 text-[#4a4666] text-right ${TEXT_XS} mt-[1.42vw] md:mt-[0.85vw] lg:mt-[0.5vw]`;
const MODAL_ERROR = `m-0 text-[#8b3554] text-center ${TEXT_XS} mt-[1.42vw] md:mt-[0.85vw] lg:mt-[0.5vw]`;

const MODAL_ACTIONS =
  'flex justify-center gap-[2.42vw] mt-[3.97vw] ' +
  'md:gap-[1.45vw] md:mt-[2.38vw] ' +
  'lg:gap-[0.83vw] lg:mt-[1.4vw]';

const MODAL_BTN =
  `min-w-[19.7vw] border-none rounded-[1.19vw] bg-[#e4c28f] text-[#4a4666] font-ui cursor-pointer ` +
  `py-[2.16vw] px-[3.15vw] disabled:opacity-[0.72] disabled:cursor-wait ${TEXT_BASE} ` +
  'md:min-w-[11.8vw] md:rounded-[0.71vw] md:py-[1.29vw] md:px-[1.89vw] ' +
  'lg:min-w-[6.94vw] lg:rounded-[0.42vw] lg:py-[0.76vw] lg:px-[1.11vw]';

const MODAL_BTN_SECONDARY = `${MODAL_BTN} bg-[rgba(120,112,138,0.82)] text-[#f8f6ff]`;

// ============================================
// 페이지네이션 헬퍼
// ============================================
function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 0) return [];
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i);
  const start = Math.min(Math.max(currentPage - 2, 0), totalPages - 5);
  return Array.from({ length: 5 }, (_, i) => start + i);
}


// ============================================
// SearchPage
// ============================================
export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const [inputValue, setInputValue] = useState(query);
  const [searchData, setSearchData] = useState<SearchResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);

  // 소원 상세 모달
  const [selectedWishId, setSelectedWishId] = useState<number | null>(null);
  const [wishDetail, setWishDetail] = useState<WishDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailMessage, setDetailMessage] = useState('');
  const sharePanelRef = useRef<HTMLDivElement | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isShareCompleteOpen, setIsShareCompleteOpen] = useState(false);

  // 신고 모달
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isReportCompleteOpen, setIsReportCompleteOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<ReportReasonType | ''>('');
  const [reportDetailReason, setReportDetailReason] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const prevQueryRef = useRef(query);
  useEffect(() => {
    if (prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setPage(0);
    }
  }, [query]);

  useEffect(() => {
    if (query === '') { setSearchData(null); return; }

    setIsLoading(true);
    searchWishes({ keyword: query, page, size: 10, searchField: 'content', sortField: 'createdAt', sortType: 'DESC' })
      .then((res) => {
        if (res.success) setSearchData(res.data);
        else setSearchData({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, hasNext: false });
      })
      .catch(() => setSearchData({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, hasNext: false }))
      .finally(() => setIsLoading(false));
  }, [query, page]);

  // 소원 상세 로드
  useEffect(() => {
    if (selectedWishId === null) { setWishDetail(null); return; }
    const load = async () => {
      setDetailLoading(true);
      setDetailMessage('');
      try {
        const result = await getWishDetailApi(selectedWishId);
        if (!result.success || !result.data) {
          setDetailMessage(result.message ?? '소원 정보를 불러오지 못했습니다.');
          return;
        }
        setWishDetail(result.data);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          if (error.response?.status === 403) { setDetailMessage('이 소원은 작성자 또는 수신자만 조회할 수 있습니다.'); return; }
          if (error.response?.status === 404) { setDetailMessage('존재하지 않는 소원입니다.'); return; }
        }
        setDetailMessage(extractErrorMessage(error, '소원 정보를 불러오지 못했습니다.'));
      } finally {
        setDetailLoading(false);
      }
    };
    void load();
  }, [selectedWishId]);

  // 내 프로필 (공유 기능용)
  useEffect(() => {
    const load = async () => {
      try { await getMyProfileApi(); } catch { /* 무시 */ }
    };
    void load();
  }, []);

  const handleOpenDetail = (wishId: number) => {
    setSelectedWishId(wishId);
    setWishDetail(null);
    setDetailMessage('');
  };

  const handleCloseDetail = () => {
    if (isSubmittingReport) return;
    setSelectedWishId(null);
    setWishDetail(null);
    setDetailMessage('');
    setIsReportModalOpen(false);
    setSelectedReason('');
    setReportDetailReason('');
    setReportMessage('');
  };

  const handleSearch = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed === '') return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }, [inputValue, navigate]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReportModal = () => {
    setReportMessage('');
    setIsReportModalOpen(true);
  };

  const handleCloseReportModal = () => {
    if (isSubmittingReport) return;
    setIsReportModalOpen(false);
    setSelectedReason('');
    setReportDetailReason('');
    setReportMessage('');
  };

  const handleSubmitReport = async () => {
    if (!selectedWishId) { setReportMessage('신고할 소원 정보를 확인할 수 없습니다.'); return; }
    if (!selectedReason) { setReportMessage('신고 사유를 선택해 주세요.'); return; }
    const trimmed = reportDetailReason.trim();
    if (selectedReason === 'OTHER' && !trimmed) { setReportMessage('기타 사유를 선택한 경우 상세 내용을 입력해 주세요.'); return; }
    if (trimmed.length > 200) { setReportMessage('상세 신고 사유는 200자 이하로 입력해 주세요.'); return; }
    setIsSubmittingReport(true);
    setReportMessage('');
    try {
      const result = await reportWishApi(selectedWishId, {
        reasonType: selectedReason,
        detailReason: selectedReason === 'OTHER' ? trimmed : null,
      });
      if (!result.success) { setReportMessage(result.message ?? '신고를 접수하지 못했습니다.'); return; }
      setIsReportModalOpen(false);
      setSelectedReason('');
      setReportDetailReason('');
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
      downloadBlob(blob, `wish-${selectedWishId ?? 'detail'}.png`);
      setIsShareCompleteOpen(true);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    } finally {
      setIsSharing(false);
    }
  };

  const visiblePages = getVisiblePages(page, searchData?.totalPages ?? 0);
  const totalElements = searchData?.totalElements ?? 0;

  const detailRecipientLabel =
    wishDetail?.recipientTarget?.trim() || wishDetail?.recipientUser?.trim() || '-';
  const isUserWish = wishDetail?.recipientType === 'USER';

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header />
      <SideMenu />

      <div className={CLS.page}>

        {/* 검색창 */}
        <div className={CLS.searchRow}>
          <div className={CLS.inputWrap}>
            <svg className={CLS.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="검색어를 입력해줘"
              className={CLS.input}
            />
          </div>
          <GoldButton onClick={handleSearch} className={CLS.searchBtn} color={C.btnBg} hoverColor={C.btnBgHover} textColor={C.btnText}>검색</GoldButton>
        </div>

        {/* 검색 결과 */}
        {query !== '' && (
          <div className={BOARD_MAX_W}>
            <p className={CLS.statusText}>
              {isLoading ? '검색 중...' : `"${query}"를 위해 빈 소원 ${totalElements}개`}
            </p>

            <div className={PANEL}>
              <div className={WISH_LIST}>
                {isLoading ? (
                  <p className={TEXT_EMPTY}>검색 중입니다.</p>
                ) : !searchData || searchData.content.length === 0 ? (
                  <p className={TEXT_EMPTY}>
                    "{query}"를 위해{'\n'}첫 소원을 빌어봐...!
                  </p>
                ) : (
                  searchData.content.map((result, index) => (
                    <article
                      key={result.wishId}
                      className={`${LETTER}${index === searchData.content.length - 1 ? ' border-b-0' : ''} cursor-pointer`}
                      onClick={() => handleOpenDetail(result.wishId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpenDetail(result.wishId); }}
                      aria-label={`${result.nickname || '익명'}의 소원 상세 보기`}
                    >
                      <header className={LETTER_HEADER}>
                        <span>FROM. {result.nickname || '-'}</span>
                        <time>{formatDate(result.createdAt)}</time>
                      </header>
                      <p className={LETTER_MSG}>{result.preview || '소원 내용이 없습니다.'}</p>
                    </article>
                  ))
                )}
              </div>

              {/* 페이지네이션 */}
              <div className={LIST_FOOTER}>
                <PaginationNav
                  page={page}
                  totalPages={searchData?.totalPages ?? 0}
                  visiblePages={visiblePages}
                  onPageChange={handlePageChange}
                  ariaLabel="검색 결과 페이지네이션"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 소원 상세 모달 ── */}
      {selectedWishId !== null && (
        <div
          className={DETAIL_OVERLAY}
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) handleCloseDetail(); }}
        >
          <div className={`${DETAIL_PANEL} ${DETAIL_MIN_H}`} ref={sharePanelRef}>

            {/* 닫기 버튼 */}
            <button
              type="button"
              className={CLOSE_BTN}
              onClick={handleCloseDetail}
              data-share-exclude="true"
            >
              {'<-'} 닫기
            </button>

            {detailLoading ? (
              <p className={MSG_TEXT}>소원 정보를 불러오는 중입니다.</p>
            ) : wishDetail ? (
              <div className={CONTENT_GAP}>

                {/* TO + 날짜 */}
                <div className={META_ROW}>
                  <p className={`m-0 text-[#4a4666] ${TEXT_XS}`}>TO. {detailRecipientLabel}</p>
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
                  <button type="button" className={ACTION_BTN} onClick={handleShare} disabled={isSharing}>공유하기</button>
                  <button type="button" className={ACTION_BTN} onClick={handleOpenReportModal}>신고하기</button>
                </div>

              </div>
            ) : (
              <p className={MSG_TEXT}>{detailMessage || '소원 정보를 찾을 수 없습니다.'}</p>
            )}

          </div>
        </div>
      )}

      {/* ── 신고 모달 ── */}
      {isReportModalOpen && (
        <div className={MODAL_OVERLAY} role="presentation">
          <div
            className={`${MODAL_CARD} ${MODAL_PADDING}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-report-title"
          >
            <h2 id="search-report-title" className={MODAL_TITLE}>소원 신고하기</h2>
            <p className={MODAL_DESC}>
              더 나은 소원 공간을 위해 신고 사유를 선택해 주세요.<br />
              신고가 접수되면 운영 정책에 따라 순차적으로 검토됩니다.<br />
              {isUserWish && <>신고가 접수된 소원은 목록에서 바로 숨김 처리됩니다.<br /></>}
              기타 사유를 선택한 경우에는 상세 내용을 입력해 주세요.
            </p>
            <label className={MODAL_LABEL} htmlFor="search-report-reason">신고 사유 선택</label>
            <select
              id="search-report-reason"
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
                <label className={MODAL_LABEL} htmlFor="search-report-detail">상세 신고 사유</label>
                <textarea
                  id="search-report-detail"
                  className={MODAL_TEXTAREA}
                  value={reportDetailReason}
                  onChange={(e) => setReportDetailReason(e.target.value)}
                  maxLength={200}
                  placeholder="상세 신고 사유를 입력해 주세요."
                  disabled={isSubmittingReport}
                />
                <p className={MODAL_HELP}>{reportDetailReason.trim().length}/200</p>
              </>
            )}
            <p className={`${MODAL_ERROR} ${reportMessage ? 'visible' : 'invisible'}`}>
              {reportMessage || '\u00A0'}
            </p>
            <div className={MODAL_ACTIONS}>
              <button type="button" className={MODAL_BTN_SECONDARY} onClick={handleCloseReportModal} disabled={isSubmittingReport}>취소</button>
              <button type="button" className={MODAL_BTN} onClick={() => void handleSubmitReport()} disabled={isSubmittingReport}>
                {isSubmittingReport ? '접수 중...' : '신고하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 신고 완료 모달 ── */}
      {isReportCompleteOpen && (
        <div className={MODAL_OVERLAY} role="presentation">
          <div className={MODAL_CARD} role="dialog" aria-modal="true">
            <div className={CONFIRM_CONTENT}>
              <p className={CONFIRM_MSG}>신고가 정상적으로 접수되었습니다.</p>
              <button type="button" className={MODAL_BTN} onClick={() => setIsReportCompleteOpen(false)}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 공유 완료 모달 ── */}
      {isShareCompleteOpen && (
        <div className={MODAL_OVERLAY} role="presentation">
          <div className={MODAL_CARD} role="dialog" aria-modal="true">
            <div className={CONFIRM_CONTENT}>
              <p className={CONFIRM_MSG}>소원 이미지가 저장되었습니다.</p>
              <button type="button" className={MODAL_BTN} onClick={() => setIsShareCompleteOpen(false)}>확인</button>
            </div>
          </div>
        </div>
      )}

    </CityBackground>
  );
}
