import axios from 'axios';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import PaginationNav from '../components/common/PaginationNav';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import GoldButton from '../components/ui/GoldButton';
import WishConfirmModal from '../features/wishes/components/WishConfirmModal';
import WishDetailModal from '../features/wishes/components/WishDetailModal';
import WishReportModal from '../features/wishes/components/WishReportModal';
import { useWishImageShare } from '../features/wishes/hooks/useWishImageShare';
import { useWishReportFlow } from '../features/wishes/hooks/useWishReportFlow';
import { extractWishErrorMessage } from '../features/wishes/utils/wishDetail';
import { getWishDetailApi, type WishDetail } from '../features/users/api';
import { searchWishes } from '../features/search/api';
import type { SearchResponseData } from '../features/search/types';
import { fetchTargetSuggestions, type TargetSuggestion } from '../features/wishes/api';

// ============================================
// 날짜 포맷 유틸
// ============================================
function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');

  return `${yy}.${mm}.${dd}. ${hh}:${min}`;
}

// ============================================
// 색상값
// ============================================
const C = {
  btnBg: '#2a2142',
  btnBgHover: '#3a2e5a',
  btnText: '#ffffff',
} as const;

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
// 텍스트/리스트 토큰
// ============================================
const TEXT_XS = 'text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]';
const TEXT_SM = 'text-[3.33vw] md:text-[2vw] lg:text-[1.17vw]';

const BOARD_MAX_W = 'w-full max-w-[89vw] md:max-w-[53vw] lg:max-w-[31.25vw]';

const PANEL =
  'w-full flex flex-col justify-between overflow-hidden ' +
  'border-[0.5vw] border-[#4a435d] rounded-[2.22vw] ' +
  'bg-[rgba(243,242,245,0.96)] shadow-[0_8px_18px_rgba(34,27,54,0.12)] ' +
  'px-[5.33vw] pt-[3.97vw] pb-[4.44vw] ' +
  'md:border-[0.3vw] md:rounded-[1.3vw] md:px-[3.19vw] md:pt-[2.38vw] md:pb-[2.65vw] ' +
  'lg:border-[0.156vw] lg:rounded-[0.625vw] lg:px-[1.875vw] lg:pt-[1.4vw] lg:pb-[1.56vw]';

const WISH_LIST =
  'flex flex-col min-h-[90vw] max-h-[90vw] overflow-y-auto ' +
  'md:min-h-[50vw] md:max-h-[50vw] lg:min-h-[28vw] lg:max-h-[28vw]';

const LETTER =
  'border-b border-dashed border-[rgba(73,68,97,0.45)] py-[2.22vw] md:py-[1.3vw] lg:py-[0.78vw]';
const LETTER_HEADER =
  `flex items-center justify-between mb-[0.89vw] text-text-main md:mb-[0.53vw] lg:mb-[0.31vw] ${TEXT_XS}`;
const LETTER_MSG = `m-0 text-text-main leading-[1.2] break-keep ${TEXT_XS}`;
const LIST_FOOTER = 'min-h-[8vw] pt-[1.77vw] md:min-h-[4.8vw] md:pt-[1.06vw] lg:min-h-[2.8vw] lg:pt-[0.47vw]';
const TEXT_EMPTY = `m-auto text-center text-[#4a4666] ${TEXT_SM}`;

// ============================================
// 페이지네이션 헬퍼
// ============================================
function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 0) return [];
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index);

  const startPage = Math.min(Math.max(currentPage - 2, 0), totalPages - 5);
  return Array.from({ length: 5 }, (_, index) => startPage + index);
}

// ============================================
// SearchPage
// ============================================
export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  const [inputValue, setInputValue] = useState(query);
  const [suggestions, setSuggestions] = useState<TargetSuggestion[]>([]);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [searchData, setSearchData] = useState<SearchResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(0);

  const [selectedWishId, setSelectedWishId] = useState<number | null>(null);
  const [wishDetail, setWishDetail] = useState<WishDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailMessage, setDetailMessage] = useState('');

  const sharePanelRef = useRef<HTMLDivElement | null>(null);
  const suggestWrapRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<number | null>(null);
  const requestSeqRef = useRef(0);
  const skipSuggestOnceRef = useRef(false);

  const {
    isReportModalOpen,
    isReportCompleteOpen,
    selectedReason,
    detailReason: reportDetailReason,
    reportMessage,
    isSubmittingReport,
    setSelectedReason,
    setDetailReason: setReportDetailReason,
    openReportModal: handleOpenReportModal,
    closeReportModal: handleCloseReportModal,
    closeReportCompleteModal,
    submitReport: handleSubmitReport,
    resetReportFlow,
  } = useWishReportFlow({ wishId: selectedWishId });

  const {
    isSharing,
    isShareCompleteOpen,
    handleShare,
    closeShareCompleteModal,
    resetShareState,
  } = useWishImageShare({
    panelRef: sharePanelRef,
    fileName: `wish-${selectedWishId ?? 'detail'}.png`,
    canShare: Boolean(wishDetail),
  });

  const prevQueryRef = useRef(query);

  useEffect(() => {
    if (prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setPage(0);
    }
  }, [query]);

  useEffect(() => {
    if (query === '') {
      setSearchData(null);
      return;
    }

    setIsLoading(true);

    searchWishes({
      keyword: query,
      page,
      size: 10,
      searchField: 'content',
      sortField: 'createdAt',
      sortType: 'DESC',
    })
      .then((result) => {
        if (result.success) {
          setSearchData(result.data);
          return;
        }

        setSearchData({
          content: [],
          page: 0,
          size: 10,
          totalElements: 0,
          totalPages: 0,
          hasNext: false,
        });
      })
      .catch(() => {
        setSearchData({
          content: [],
          page: 0,
          size: 10,
          totalElements: 0,
          totalPages: 0,
          hasNext: false,
        });
      })
      .finally(() => setIsLoading(false));
  }, [page, query]);

  useEffect(() => {
    if (skipSuggestOnceRef.current) {
      skipSuggestOnceRef.current = false;
      return;
    }

    const keyword = inputValue.trim();
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    if (!keyword) {
      setSuggestions([]);
      setIsSuggestOpen(false);
      setActiveSuggestionIndex(-1);
      setIsSuggestLoading(false);
      return;
    }

    debounceRef.current = window.setTimeout(async () => {
      const seq = ++requestSeqRef.current;
      setIsSuggestLoading(true);
      try {
        const list = await fetchTargetSuggestions(keyword, 3);
        if (seq !== requestSeqRef.current) return;
        setSuggestions(list);
        setIsSuggestOpen(list.length > 0);
        setActiveSuggestionIndex(list.length > 0 ? 0 : -1);
      } finally {
        if (seq === requestSeqRef.current) setIsSuggestLoading(false);
      }
    }, 250);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [inputValue]);

  useEffect(() => {
    const onDocMouseDown = (e: MouseEvent) => {
      if (!suggestWrapRef.current) return;
      if (!suggestWrapRef.current.contains(e.target as Node)) {
        setIsSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, []);

  useEffect(() => {
    if (selectedWishId === null) {
      setWishDetail(null);
      return;
    }

    const loadWishDetail = async () => {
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
          if (error.response?.status === 403) {
            setDetailMessage('이 소원은 작성자 또는 수신자만 조회할 수 있습니다.');
            return;
          }

          if (error.response?.status === 404) {
            setDetailMessage('존재하지 않는 소원입니다.');
            return;
          }
        }

        setDetailMessage(extractWishErrorMessage(error, '소원 정보를 불러오지 못했습니다.'));
      } finally {
        setDetailLoading(false);
      }
    };

    void loadWishDetail();
  }, [selectedWishId]);

  const handleOpenDetail = (wishId: number) => {
    resetReportFlow();
    resetShareState();
    setSelectedWishId(wishId);
    setWishDetail(null);
    setDetailMessage('');
  };

  const handleCloseDetail = () => {
    if (isSubmittingReport) return;

    resetReportFlow();
    resetShareState();
    setSelectedWishId(null);
    setWishDetail(null);
    setDetailMessage('');
  };

  const handleSearch = useCallback(() => {
    const trimmedValue = inputValue.trim();

    if (trimmedValue === '') return;

    navigate(`/search?q=${encodeURIComponent(trimmedValue)}`);
  }, [inputValue, navigate]);

  const handleSelectSuggestion = useCallback((item: TargetSuggestion) => {
    skipSuggestOnceRef.current = true;
    setInputValue(item.name);
    setIsSuggestOpen(false);
    setActiveSuggestionIndex(-1);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && suggestions.length > 0) {
      event.preventDefault();
      setIsSuggestOpen(true);
      setActiveSuggestionIndex((prev) => {
        if (prev < 0) return 0;
        if (event.key === 'ArrowDown') return (prev + 1) % suggestions.length;
        return prev <= 0 ? suggestions.length - 1 : prev - 1;
      });
      return;
    }

    if (event.key === 'Enter') {
      if (isSuggestOpen && activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]) {
        event.preventDefault();
        const selected = suggestions[activeSuggestionIndex];
        handleSelectSuggestion(selected);
        navigate(`/search?q=${encodeURIComponent(selected.name)}`);
        return;
      }
      handleSearch();
      return;
    }

    if (event.key === 'Escape') setIsSuggestOpen(false);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        <div className={CLS.searchRow}>
          <div ref={suggestWrapRef} className={CLS.inputWrap}>
            <svg className={CLS.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
  <input                                                                                                                                      
    type="text"                                                                                                                               
    value={inputValue}                                                                                                                        
    onChange={(event) => setInputValue(event.target.value)}                                                                                   
    onKeyDown={handleKeyDown}                                                                                                                 
    onFocus={() => {                                                                                                                          
      if (suggestions.length > 0) setIsSuggestOpen(true);                                                                                     
    }}                                                                                                                                        
    placeholder="검색어를 입력해줘"                                                                                                           
    className={CLS.input}                                                                                                                     
  />
            {isSuggestOpen && (isSuggestLoading || suggestions.length > 0) && (
              <div className="absolute top-full left-0 right-0 z-30 mt-[1vw] bg-white border-[0.6vw] border-white/80 rounded-[1.2vw] text-[3.6vw] md:mt-[0.6vw] md:border-[0.4vw] md:rounded-[0.75vw] md:text-[2.3vw] lg:mt-[0.3vw] lg:border-[0.15vw] lg:rounded-[0.3vw] lg:text-[0.9vw] max-h-[36vw] md:max-h-[24vw] lg:max-h-[10vw] overflow-y-auto">
                {isSuggestLoading ? (
                  <div className="w-full text-left px-[2.25vw] py-[1.5vw] text-[4vw] md:px-[1.3vw] md:py-[0.88vw] md:text-[2vw] lg:px-[0.75vw] lg:py-[0.28vw] lg:text-[0.9vw] text-[#2a2535]">
                    ???? ?...
                  </div>
                ) : suggestions.length === 0 ? null : (
                  suggestions.map((item, idx) => (
                    <button
                      key={`${item.targetId}-${item.name}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(item);
                      }}
                      onMouseEnter={() => setActiveSuggestionIndex(idx)}
                      className={`w-full text-left px-[5.2vw] py-[2.2vw] md:px-[3.3vw] md:py-[1.4vw] lg:px-[1.3vw] lg:py-[0.55vw] text-[#2a2535] ${
                        idx === activeSuggestionIndex ? 'bg-gray-200' : ''
                      }`}
                    >
                      {item.name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <GoldButton
            onClick={handleSearch}
            className={CLS.searchBtn}
            color={C.btnBg}
            hoverColor={C.btnBgHover}
            textColor={C.btnText}
          >
            검색
          </GoldButton>
        </div>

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
                    "{query}"를 위해
                    {'\n'}
                    첫 소원을 빌어봐...!
                  </p>
                ) : (
                  searchData.content.map((result, index) => (
                    <article
                      key={result.wishId}
                      className={`${LETTER}${index === searchData.content.length - 1 ? ' border-b-0' : ''} cursor-pointer`}
                      onClick={() => handleOpenDetail(result.wishId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') handleOpenDetail(result.wishId);
                      }}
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

      <WishDetailModal
        open={selectedWishId !== null}
        onClose={handleCloseDetail}
        panelRef={sharePanelRef}
        wishDetail={wishDetail}
        isLoading={detailLoading}
        message={detailMessage}
        toLabel={detailRecipientLabel}
        onShare={() => void handleShare()}
        onReport={handleOpenReportModal}
        isSharing={isSharing}
      />

      <WishReportModal
        open={isReportModalOpen}
        isUserWish={isUserWish}
        selectedReason={selectedReason}
        detailReason={reportDetailReason}
        reportMessage={reportMessage}
        isSubmittingReport={isSubmittingReport}
        onClose={handleCloseReportModal}
        onReasonChange={setSelectedReason}
        onDetailReasonChange={setReportDetailReason}
        onSubmit={() => void handleSubmitReport()}
        titleId="search-report-title"
        zIndex={60}
      />

      <WishConfirmModal
        open={isReportCompleteOpen}
        message="신고가 정상적으로 접수되었습니다."
        onClose={closeReportCompleteModal}
        zIndex={60}
      />

      <WishConfirmModal
        open={isShareCompleteOpen}
        message="소원 이미지가 저장되었습니다."
        onClose={closeShareCompleteModal}
        zIndex={60}
      />
    </CityBackground>
  );
}

