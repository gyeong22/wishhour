// ============================================
// pixelScroll — 픽셀 아트 스타일 커스텀 스크롤바 공통 유틸
// 사용법:
//   1. 스크롤 가능 div에 PIXEL_SCROLL_CLASS 클래스 추가
//   2. <style>{PIXEL_SCROLL_CSS}</style> 를 JSX에 주입
// ============================================

const SCROLLBAR_FIREFOX_THUMB = '#5f5080';
const SCROLLBAR_FIREFOX_TRACK = 'rgba(104, 88, 140, 0.18)';
const SCROLLBAR_WIDTH = '10px';
const SCROLLBAR_TRACK_TOP = 'rgba(203, 184, 242, 0.18)';
const SCROLLBAR_TRACK_BOTTOM = 'rgba(104, 88, 140, 0.2)';
const SCROLLBAR_TRACK_BORDER = 'rgba(120, 98, 170, 0.28)';
const SCROLLBAR_THUMB_COLOR = '#cbb8f2';
const SCROLLBAR_THUMB_BORDER = '#7f68ac';
const SCROLLBAR_THUMB_HOVER_COLOR = '#dbc7ff';
const SCROLLBAR_THUMB_SHADOW_DARK = 'rgba(111, 89, 154, 0.7)';
const SCROLLBAR_THUMB_SHADOW_LIGHT = 'rgba(247, 242, 255, 0.55)';

/** 스크롤 가능 영역에 추가할 CSS 클래스명 */
export const PIXEL_SCROLL_CLASS = 'pixel-scroll';

/** JSX <style> 태그에 주입할 픽셀 스크롤바 CSS */
export const PIXEL_SCROLL_CSS = `
  .pixel-scroll {
    scrollbar-width: thin;
    scrollbar-color: ${SCROLLBAR_FIREFOX_THUMB} ${SCROLLBAR_FIREFOX_TRACK};
  }
  .pixel-scroll::-webkit-scrollbar {
    width: ${SCROLLBAR_WIDTH};
  }
  .pixel-scroll::-webkit-scrollbar-track {
    background: linear-gradient(
      180deg,
      ${SCROLLBAR_TRACK_TOP} 0,
      ${SCROLLBAR_TRACK_TOP} 50%,
      ${SCROLLBAR_TRACK_BOTTOM} 50%,
      ${SCROLLBAR_TRACK_BOTTOM} 100%
    );
    border: 1px solid ${SCROLLBAR_TRACK_BORDER};
    border-radius: 0;
  }
  .pixel-scroll::-webkit-scrollbar-thumb {
    background: ${SCROLLBAR_THUMB_COLOR};
    border: 1px solid ${SCROLLBAR_THUMB_BORDER};
    border-radius: 0;
    box-shadow:
      inset -1px -1px 0 ${SCROLLBAR_THUMB_SHADOW_DARK},
      inset 1px 1px 0 ${SCROLLBAR_THUMB_SHADOW_LIGHT};
  }
  .pixel-scroll::-webkit-scrollbar-thumb:hover {
    background: ${SCROLLBAR_THUMB_HOVER_COLOR};
  }
`;
