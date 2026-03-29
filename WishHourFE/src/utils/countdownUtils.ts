// 어스아워 시작 (8:30 PM KST = UTC+9) — +09:00 명시로 해외 접속자도 한국 시간 기준 적용
const EARTH_HOUR_START = new Date('2026-03-31T20:30:00+09:00');
// 어스아워 종료 (9:30 PM KST = UTC+9)
const EARTH_HOUR_END = new Date('2026-03-28T21:30:00+09:00');

export type EarthHourPhase = 'before' | 'during' | 'ended';

export function getPhase(): EarthHourPhase {
  const now = new Date();
  if (now < EARTH_HOUR_START) return 'before';
  if (now < EARTH_HOUR_END) return 'during';
  return 'ended';
}

// 8:30 이후 — EarthHour 전용 모드 활성화 여부
export function isEarthHourActive(): boolean {
  return new Date() >= EARTH_HOUR_START;
}

function calcTimeLeft(target: Date) {
  const diff = target.getTime() - new Date().getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

// 8:30까지 남은 시간 (before 단계)
export function getTimeLeft() {
  return calcTimeLeft(EARTH_HOUR_START);
}

// 9:30까지 남은 시간 (during 단계)
export function getTimeLeftToEnd() {
  return calcTimeLeft(EARTH_HOUR_END);
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}
