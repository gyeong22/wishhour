import { useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import GoldButton from '../components/ui/GoldButton';

// ============================================
// SearchPage
// ============================================
// 비율 기준: 데스크톱 35vw → 태블릿 ×1.71(60vw) → 모바일 ×2.43(85vw)
export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  // input 로컬 상태 — URL 쿼리와 별도로 관리 (타이핑 중 URL이 바뀌지 않도록)
  const [inputValue, setInputValue] = useState(query);

  // TODO: query를 이용한 API 검색 연결 필요
  const results: unknown[] = [] as unknown[];

  const handleSearch = () => {
    const trimmed = inputValue.trim();
    if (trimmed === '') return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      {/* 메인 컨텐츠 */}
      <div className="relative z-10 flex flex-col items-center pt-[calc(5vh+20vw)] text-[#f7d9a7] md:pt-[calc(5vh+12vw)] lg:pt-[calc(5vh+6vw)]">

        {/* ============================================ */}
        {/* 검색창 (input + 검색 버튼)                   */}
        {/* ============================================ */}
        <div className="mb-[3vw] flex w-[85vw] gap-[2vw] md:mb-[1.75vw] md:w-[60vw] md:gap-[1.2vw] lg:mb-[1vw] lg:w-[35vw] lg:gap-[0.7vw]">
          {/* 검색 아이콘 + input */}
          <div className="relative flex flex-1 items-center rounded-[1.7vw] border border-white/25 bg-white/10 backdrop-blur-sm md:rounded-[1vw] lg:rounded-[0.6vw]">
            {/* 돋보기 아이콘 */}
            <svg
              className="ml-[2.5vw] h-[3.5vw] w-[3.5vw] shrink-0 text-[rgba(247,217,167,0.5)] md:ml-[1.5vw] md:h-[2vw] md:w-[2vw] lg:ml-[0.9vw] lg:h-[1.2vw] lg:w-[1.2vw]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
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
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="검색어를 입력해줘"
              className="h-[10vw] w-full bg-transparent px-[2vw] text-[3.5vw] text-[#f7d9a7] outline-none placeholder:text-[rgba(247,217,167,0.4)] md:h-[5.5vw] md:px-[1.2vw] md:text-[2vw] lg:h-[2.8vw] lg:px-[0.7vw] lg:text-[1vw]"
            />
          </div>

          {/* 검색 버튼 */}
          <GoldButton
            onClick={handleSearch}
            className="h-[10vw] w-[20vw] shrink-0 rounded-[1.7vw] text-[3.5vw] md:h-[5.5vw] md:w-[12vw] md:rounded-[1vw] md:text-[2vw] lg:h-[2.8vw] lg:w-[7vw] lg:rounded-[0.6vw] lg:text-[1vw]"
          >
            검색
          </GoldButton>
        </div>

        {/* ============================================ */}
        {/* 검색 결과 패널 — 검색어가 있을 때만 표시       */}
        {/* ============================================ */}
        {query !== '' && (
          <div className="flex w-[85vw] max-h-[60vh] flex-col gap-[1.5vh] overflow-y-auto rounded-[1.7vw] border border-white/15 bg-white/7 px-[5.7vw] py-[4vw] backdrop-blur-lg md:w-[60vw] md:rounded-[1vw] md:px-[3.4vw] md:py-[2.4vw] lg:w-[35vw] lg:rounded-[0.6vw] lg:px-[2vw] lg:py-[1.5vw]">
            {/* 검색어 + 결과 수 */}
            <div className="flex items-baseline gap-[1.5vw] border-b border-white/12 pb-[1vh] md:gap-[0.9vw] lg:gap-[0.5vw]">
              <span className="text-[4vw] font-bold md:text-[2.3vw] lg:text-[1.1vw]">
                "{query}"
              </span>
              <span className="text-[3.2vw] text-[rgba(247,217,167,0.6)] md:text-[1.8vw] lg:text-[0.8vw]">
                검색 결과 {results.length}건
              </span>
            </div>

            {/* 결과 목록 or 빈 상태 */}
            {results.length === 0 ? (
              <p className="py-[3vh] text-center text-[3.5vw] text-[rgba(247,217,167,0.6)] md:text-[2vw] lg:text-[0.9vw]">
                검색 결과가 없어...
              </p>
            ) : (
              // TODO: 검색 결과 아이템 컴포넌트 연결
              results.map((_, index) => <div key={index} />)
            )}
          </div>
        )}
      </div>
    </CityBackground>
  );
}