import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import wishCompleteStar from '../../assets/images/wish_complete_star.svg';
import { useUIStore } from '../../stores/uiStore';
import SpeechBubble from './SpeechBubble';

// ============================================
// WishFloatingButton 컴포넌트
// ============================================
/**
 * 홈페이지 외 모든 페이지 우하단에 고정되는 소원빌기 플로팅 버튼
 * - 클릭 시 홈으로 이동 후 소원빌기 모달을 연다 (사이드 메뉴 소원 빌기와 동일한 동작)
 */
export default function WishFloatingButton() {
  const navigate = useNavigate();
  const { setSkipTransition, setLightsOff, setIsDroppingScene } = useUIStore();

  // 애니메이션 스킵 + 최종 상태 세팅 후 홈으로 이동 (모달은 HomeHero 마운트 시 열림)
  const handleClick = useCallback(() => {
    setSkipTransition(true);
    setLightsOff(true);
    setIsDroppingScene(true);
    navigate('/');
  }, [navigate, setSkipTransition, setLightsOff, setIsDroppingScene]);

  return (
    // 화면 우하단에 fixed 고정
    <div className="fixed bottom-[6vw] right-[3vw] z-50 flex flex-col items-center md:bottom-[4vw] md:right-[2vw] lg:bottom-[3vw] lg:right-[1.5vw]">
      {/* 말풍선 — 꼬리가 아래를 향해 별 버튼을 가리킨다
          별 버튼 배율(모바일 22vw / 태블릿 13vw / 데스크톱 8vw) 기준으로 폰트 환산 */}
      <SpeechBubble
        text={
          <span className="text-[2.8vw] md:text-[1.6vw] lg:text-[1vw]">
            소원... 빌어볼래...?
          </span>
        }
      />

      {/* 말풍선 꼬리 끝과 별 사이 여백 */}
      <div className="h-[1.2vw]" />

      {/* 별 이미지 버튼 */}
      <button
        onClick={handleClick}
        className="w-[22vw] cursor-pointer transition-transform hover:scale-110 active:scale-95 md:w-[13vw] lg:w-[8vw]"
        aria-label="소원 빌기"
      >
        <img src={wishCompleteStar} alt="소원 빌기 버튼" className="w-full" />
      </button>
    </div>
  );
}