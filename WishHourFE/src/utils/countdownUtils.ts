const TARGET_DATE = new Date('2026-03-28T20:30:00');

// 8:30 PM 이후 — EarthHour 전용 모드 활성화 여부
export function isEarthHourActive(): boolean {
  return new Date() >= TARGET_DATE;
}

export function getTimeLeft() {
  const now = new Date();
  const diff = TARGET_DATE.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}