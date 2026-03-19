import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';

// ============================================
// 디자인 토큰
// ============================================
const TOKENS = {
    color: {
        text: '#f7d9a7',                          // 기본 텍스트 색상 (헤더 아이콘과 통일)
        subText: 'rgba(247, 217, 167, 0.6)',       // 보조 텍스트 색상
        panelBackground: 'rgba(255, 255, 255, 0.07)', // 결과 패널 반투명 배경
        panelBorder: 'rgba(255, 255, 255, 0.15)', // 패널 테두리
        spotlightTop: 'rgba(255, 255, 255, 0.12)', // 스포트라이트 상단
        spotlightBottom: 'rgba(255, 255, 255, 0)', // 스포트라이트 하단 (투명)
        divider: 'rgba(255, 255, 255, 0.12)',      // 구분선 색상
        inputBackground: 'rgba(255, 255, 255, 0.1)', // 검색 input 배경
        inputBorder: 'rgba(255, 255, 255, 0.25)',  // 검색 input 테두리
        inputPlaceholder: 'rgba(247, 217, 167, 0.4)', // 검색 input placeholder
        searchButton: '#782478',                   // 검색 버튼 배경 (Countdown SEARCH 버튼과 통일)
        searchButtonBorder: '#d36fd3',             // 검색 버튼 테두리
    },

    size: {
        spotlightWidth: '18vw',    // 중앙 스포트라이트 너비
        spotlightHeight: '55vh',   // 스포트라이트 높이
        panelWidth: '40vw',        // 검색 결과 패널 너비
        panelMaxHeight: '60vh',    // 패널 최대 높이 (스크롤)
        borderRadius: '0.6vw',     // 패널/검색창 모서리 둥글기
        borderWidth: '1px',        // 패널 테두리 두께
        searchBarHeight: '5vh',    // 검색창 높이
        searchButtonWidth: '6vw',  // 검색 버튼 너비
    },

    spacing: {
        contentTop: 'calc(5vh + 6vw)', // 헤더 아래 여백 (MyPage 기준 통일)
        panelPadding: '2.5vw 2vw',     // 패널 내부 여백
        itemGap: '1.5vh',              // 검색 결과 항목 간격
        searchBarGap: '1.5vh',         // 검색창과 결과 패널 사이 간격
    },

    typography: {
        queryFontSize: '1.1vw',    // 검색어 표시 폰트 크기
        queryFontWeight: 700,      // 검색어 굵기
        countFontSize: '0.8vw',    // 검색 결과 수 폰트 크기
        emptyFontSize: '0.9vw',    // 빈 상태 메시지 폰트 크기
        inputFontSize: '1vw',      // 검색 input 폰트 크기
        searchButtonFontSize: '0.9vw', // 검색 버튼 폰트 크기
    },

    zIndex: {
        spotlight: 0,  // 배경보다 위, 콘텐츠보다 아래
        content: 10,   // 결과 패널 z-index
    },
} as const;

// ============================================
// 정적 스타일
// ============================================
const styles = {
    // 전체 레이아웃 컨테이너 — 헤더 포함 전체 높이
    container: {
        position: 'relative',
        zIndex: TOKENS.zIndex.content,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minHeight: '100vh',
        paddingTop: TOKENS.spacing.contentTop,
        color: TOKENS.color.text,
    } satisfies CSSProperties,


    // 검색 결과 패널 — 유리창 느낌의 반투명 카드
    panel: {
        width: TOKENS.size.panelWidth,
        maxHeight: TOKENS.size.panelMaxHeight,
        background: TOKENS.color.panelBackground,
        border: `${TOKENS.size.borderWidth} solid ${TOKENS.color.panelBorder}`,
        borderRadius: TOKENS.size.borderRadius,
        padding: TOKENS.spacing.panelPadding,
        display: 'flex',
        flexDirection: 'column',
        gap: TOKENS.spacing.itemGap,
        overflowY: 'auto',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
    } satisfies CSSProperties,

    // 패널 상단 — 검색어와 결과 수 표시 행
    panelHeader: {
        display: 'flex',
        alignItems: 'baseline',
        gap: '0.5vw',
        paddingBottom: '1vh',
        borderBottom: `1px solid ${TOKENS.color.divider}`,
    } satisfies CSSProperties,

    // 검색어 텍스트
    queryText: {
        fontSize: TOKENS.typography.queryFontSize,
        fontWeight: TOKENS.typography.queryFontWeight,
        color: TOKENS.color.text,
    } satisfies CSSProperties,

    // 검색 결과 수 텍스트
    countText: {
        fontSize: TOKENS.typography.countFontSize,
        color: TOKENS.color.subText,
    } satisfies CSSProperties,

    // 빈 결과 상태 메시지
    emptyText: {
        fontSize: TOKENS.typography.emptyFontSize,
        color: TOKENS.color.subText,
        textAlign: 'center',
        padding: '3vh 0',
    } satisfies CSSProperties,

    // 검색창 감싸는 행 (input + 버튼)
    searchBar: {
        width: TOKENS.size.panelWidth,
        display: 'flex',
        gap: '0.8vw',
        marginBottom: TOKENS.spacing.searchBarGap,
    } satisfies CSSProperties,

    // 검색 input
    searchInput: {
        flex: 1,
        height: TOKENS.size.searchBarHeight,
        background: TOKENS.color.inputBackground,
        border: `1px solid ${TOKENS.color.inputBorder}`,
        borderRadius: TOKENS.size.borderRadius,
        padding: '0 1.2vw',
        fontSize: TOKENS.typography.inputFontSize,
        color: TOKENS.color.text,
        outline: 'none',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        boxSizing: 'border-box',
    } satisfies CSSProperties,

    // 검색 버튼
    searchButton: {
        width: TOKENS.size.searchButtonWidth,
        height: TOKENS.size.searchBarHeight,
        background: TOKENS.color.searchButton,
        border: `1px solid ${TOKENS.color.searchButtonBorder}`,
        borderRadius: TOKENS.size.borderRadius,
        color: TOKENS.color.text,
        fontSize: TOKENS.typography.searchButtonFontSize,
        fontWeight: 700,
        letterSpacing: '0.05vw',
        cursor: 'pointer',
        flexShrink: 0,
    } satisfies CSSProperties,
} as const;

// ============================================
// SearchPage
// ============================================
export default function SearchPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') ?? '';

    // input 로컬 상태 — URL 쿼리와 별도로 관리 (타이핑 중 URL이 바뀌지 않도록)
    const [inputValue, setInputValue] = useState(query);

    // TODO: query를 이용한 API 검색 연결 필요
    const results: unknown[] = [];

    const handleSearch = () => {
        const trimmed = inputValue.trim();
        if (trimmed === '') return;
        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleSearch();
    };

    return (
        <CityBackground fixedToViewport>


            <Header />
            <SideMenu />

            <div style={styles.container}>
                {/* 검색창 */}
                <div style={styles.searchBar}>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="검색어를 입력해줘"
                        style={styles.searchInput}
                    />
                    <button
                        type="button"
                        onClick={handleSearch}
                        style={styles.searchButton}
                    >
                        SEARCH
                    </button>
                </div>

                {/* 검색어가 있을 때만 결과 패널 표시 */}
                {query !== '' && (
                    <div style={styles.panel}>
                        {/* 검색어 + 결과 수 */}
                        <div style={styles.panelHeader}>
                            <span style={styles.queryText}>"{query}"</span>
                            <span style={styles.countText}>검색 결과 {results.length}건</span>
                        </div>

                        {/* 결과 목록 or 빈 상태 */}
                        {results.length === 0 ? (
                            <p style={styles.emptyText}>검색 결과가 없어...</p>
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
