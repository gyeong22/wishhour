import HomeHero from '../sections/home/HomeHero';
import Countdown from '../components/common/Countdown';

export default function HomePage() {
  return (
    // 모바일: min-w-[1024px]로 데스크톱 레이아웃 유지 + 가로 스크롤
    // transform: translateZ(0) → fixed 자식이 이 컨테이너 기준으로 배치됨
    <div className="h-screen overflow-x-auto overflow-y-hidden lg:overflow-x-hidden">
      <div className="relative min-h-full min-w-[1024px] lg:min-w-0">
        <HomeHero />
        <Countdown />
      </div>
    </div>
  );
}
