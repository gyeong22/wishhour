import { useNavigate } from 'react-router-dom';

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 패널 상단 뒤로가기 버튼 */
const BACK_BTN =
  'border-none bg-transparent font-ui cursor-pointer p-0 self-start text-[#4a4666] ' +
  'text-[3.08vw] mb-[3.95vw] ' +
  'md:text-[1.6vw] md:mb-[2.36vw] ' +
  'lg:text-[0.9vw] lg:mb-[1.39vw]';

type CardBackButtonProps = {
  /** 클릭 시 이동할 경로. 생략하면 브라우저 히스토리 뒤로 이동 */
  to?: string | number;
};

export default function CardBackButton({ to }: CardBackButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (typeof to === 'string') {
      navigate(to);
    } else if (typeof to === 'number') {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button type="button" className={BACK_BTN} onClick={handleClick}>
      {'<-'} 뒤로가기
    </button>
  );
}
