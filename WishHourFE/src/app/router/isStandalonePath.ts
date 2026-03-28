export function isStandalonePath(pathname: string) {
  return (
    pathname === '/login' ||
    pathname === '/auth/kakao/callback' ||
    pathname === '/auth/google/callback' ||
    pathname === '/auth/naver/callback' ||
    pathname === '/password-reset' ||
    pathname === '/signup' ||
    pathname === '/mypage' ||
    pathname === '/earthhour' ||
    pathname === '/feedback' ||
    pathname === '/search' ||
    pathname === '/stats' ||
    pathname === '/analysis' ||
    pathname.startsWith('/__preview/') ||
    pathname.startsWith('/wish/') ||
    pathname.startsWith('/w/')
  );
}
