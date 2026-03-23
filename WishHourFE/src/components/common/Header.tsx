import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../../stores/uiStore';

type HeaderProps = {
  showTitle?: boolean;
  titleOpacity?: number;
};

const Header = memo(function Header({
  showTitle = true,
  titleOpacity = 1,
}: HeaderProps) {
  const toggleMenu = useUIStore((state) => state.toggleMenu);
  const navigate = useNavigate();

  return (
    <>
      <header className="relative z-[60] flex items-center justify-between p-[4.5vw] md:p-[2.6vw] lg:p-[1.5vw]">
        {/* 메뉴 토글 버튼 */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-label="메뉴 열기"
          className="fixed z-[60] border-none bg-transparent p-0 top-[4.5vw] left-[4.5vw] w-[6vw] h-[6vw] md:top-[2.6vw] md:left-[2.6vw] md:w-[3.5vw] md:h-[3.5vw] lg:top-[1.5vw] lg:left-[1.5vw] lg:w-[2vw] lg:h-[2vw]"
        >
          {/* 위 선 */}
          <div className="absolute rounded-[1vw] bg-[#f7d9a7] top-0 left-0 w-full h-[0.84vw] md:h-[0.49vw] lg:h-[0.28vw]" />
          {/* 가운데 선 */}
          <div className="absolute rounded-[1vw] bg-[#f7d9a7] left-[15%] w-full top-[calc(0.84vw+1.2vw)] md:top-[calc(0.49vw+0.7vw)] lg:top-[calc(0.28vw+0.4vw)] h-[0.84vw] md:h-[0.49vw] lg:h-[0.28vw]" />
          {/* 아래 선 */}
          <div className="absolute rounded-[1vw] bg-[#f7d9a7] left-[5%] w-full top-[calc(0.84vw*2+1.2vw*2)] md:top-[calc(0.49vw*2+0.7vw*2)] lg:top-[calc(0.28vw*2+0.4vw*2)] h-[0.84vw] md:h-[0.49vw] lg:h-[0.28vw]" />
        </button>
      </header>

      {/* 프로젝트 제목 — header 바깥에 위치해야 z-index가 독립적으로 적용됨 */}
      <button
        type="button"
        id="project-title"
        onClick={() => navigate('/')}
        className="fixed top-[2.5vh] left-1/2 -translate-x-1/2 z-[45] cursor-pointer border-none bg-transparent p-0 whitespace-nowrap text-[12vw] tracking-[0.2vw] font-[300] md:text-[8vw] lg:text-[6vw]"
        style={{
          color: 'inherit',
          opacity: titleOpacity,
          visibility: showTitle ? 'visible' : 'hidden',
          willChange: 'opacity',
        }}
      >
        WISH HOUR
      </button>
    </>
  );
});

export default Header;