import { useEffect } from 'react';

// ================================
// 커서 설정 — 여기서 조정하세요
// ================================
const CURSOR_WIDTH    = 22;        // 커서 너비 (px)
const CURSOR_FILL     = '#ffffff'; // 기본 커서 내부 색
const CURSOR_OUTLINE  = '#ffe090'; // 기본 커서 외곽선 색
const POINTER_FILL    = '#ffe090'; // 포인터 커서 내부 색 (버튼/링크 hover)
const POINTER_OUTLINE = '#ffffff'; // 포인터 커서 외곽선 색
// ================================

const CURSOR_HEIGHT = Math.round(CURSOR_WIDTH * 1.58);

const PATH_FILL    = 'M 0,0 0,850 100,850 100,800 150,800 150,750 200,750 200,700 250,700 250,800 300,800 300,900 350,900 350,950 450,950 450,900 500,900 500,800 450,800 450,700 400,700 400,600 600,600 600,550 600,500 550,500 550,450 500,450 500,400 450,400 450,350 400,350 400,300 350,300 350,250 300,250 300,200 250,200 250,150 200,150 200,100 150,100 150,50 100,50 100,0 Z';
const PATH_OUTLINE = 'M 50,100 50,800 100,800 100,750 150,750 150,700 200,700 200,650 250,650 250,700 300,700 300,800 350,800 350,900 450,900 450,800 400,800 400,700 350,700 350,600 550,600 550,550 500,550 500,500 450,500 450,450 400,450 400,400 350,400 350,350 300,350 300,300 250,300 250,250 200,250 200,200 150,200 150,150 100,150 100,100 Z';

function makeCursor(fill: string, outline: string, fallback: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 950" width="${CURSOR_WIDTH}" height="${CURSOR_HEIGHT}"><path fill="${fill}" d="${PATH_FILL}"/><path fill="${outline}" d="${PATH_OUTLINE}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0, ${fallback}`;
}

const NATIVE_CLICKABLE = new Set(['a', 'button', 'select', 'label', 'input[type=button]', 'input[type=submit]']);

/** el 또는 가까운 조상(최대 MAX_DEPTH 단계) 중에 클릭 핸들러가 있는지 확인
 *  깊이 제한: backdrop 같은 먼 조상의 onClick은 무시 */
const MAX_DEPTH = 5;

function isClickable(el: Element | null): boolean {
  for (let depth = 0; depth < MAX_DEPTH && el && el !== document.documentElement; depth++) {
    if (NATIVE_CLICKABLE.has(el.tagName.toLowerCase())) return true;
    if (el.getAttribute('role') === 'button') return true;
    // data-no-cursor가 있는 요소에서 탐색 중단 (stopPropagation 전용 onClick 등 오탐 방지)
    if (el.hasAttribute('data-no-cursor')) break;
    const propsKey = Object.keys(el).find(k => k.startsWith('__reactProps'));
    if (propsKey) {
      const props = (el as unknown as Record<string, Record<string, unknown>>)[propsKey];
      if (typeof props?.onClick === 'function') return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function useClickableCursor() {
  useEffect(() => {
    const defaultCursor = makeCursor(CURSOR_FILL, CURSOR_OUTLINE, 'default');
    const pointerCursor = makeCursor(POINTER_FILL, POINTER_OUTLINE, 'pointer');

    const root = document.documentElement;
    root.style.setProperty('--app-cursor', defaultCursor);

    const onMouseOver = (e: MouseEvent) => {
      root.style.setProperty(
        '--app-cursor',
        isClickable(e.target as Element) ? pointerCursor : defaultCursor,
      );
    };

    document.addEventListener('mouseover', onMouseOver);
    return () => {
      document.removeEventListener('mouseover', onMouseOver);
      root.style.removeProperty('--app-cursor');
    };
  }, []);
}