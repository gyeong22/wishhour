/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * 운영/스테이징에서도 stats preview를 잠깐 열어야 할 때 사용하는 플래그.
   *
   * - 로컬 dev에서는 켜지지 않아도 preview route가 열린다.
   * - 배포 환경에서는 이 값이 'true'일 때만 preview route를 등록한다.
   */
  readonly VITE_ENABLE_STATS_PREVIEW?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
