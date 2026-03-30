import { useState } from 'react';
import ModalCard, { MODAL_PADDING, MODAL_TITLE, MODAL_DESC } from '../../components/common/Modal';
import { WishButton } from './HomeHero';
import { SHARE_LINK_BUTTON, SHARE_LINK_STAR_IMAGE } from '../../pages/MyPage';
import wishCompleteStar from '../../assets/images/wish_complete_star.svg';
import koalaImage from '../../assets/images/animals/koala.svg';
import shareLinkStarImage from '../../assets/images/찌글별.svg';

// 도움말 모달 페이지 이동 버튼 (← / →)
const NAV_BTN =
  'flex items-center justify-center rounded-full border-none cursor-pointer ' +
  'bg-[#333] text-white transition-colors hover:bg-[#555] ' +
  'w-[7.1vw] h-[7.1vw] text-[3.55vw] ' +
  'md:w-[4.25vw] md:h-[4.25vw] md:text-[2.12vw] ' +
  'lg:w-[2.5vw] lg:h-[2.5vw] lg:text-[1.25vw]';

const HELP_MODAL_CARD =
  '!max-w-[78vw] md:!max-w-[47vw] lg:!max-w-[25vw]';

type HelpModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function HelpModal({ open, onClose }: HelpModalProps) {
  const [page, setPage] = useState(1);

  const handleClose = () => {
    onClose();
    setPage(1);
  };

  return (
    <ModalCard
      open={open}
      onClose={handleClose}
      cardClassName={`${MODAL_PADDING} ${HELP_MODAL_CARD} relative`}
      portal
      zIndex={200}
    >
      {/* X 닫기 버튼 — 우상단 */}
      <button
        type="button"
        className={
          'absolute border-none bg-transparent cursor-pointer text-[#4a4666] hover:opacity-70 ' +
          'top-[3.95vw] right-[3.95vw] text-[4.26vw] leading-none ' +
          'md:top-[2.36vw] md:right-[2.36vw] md:text-[2.55vw] ' +
          'lg:top-[1.39vw] lg:right-[1.39vw] lg:text-[1.5vw]'
        }
        onClick={handleClose}
        aria-label="닫기"
      >
        ✕
      </button>

      {/* 페이지 컨텐츠 — 모든 페이지 동일 높이 유지, justify-between으로 간격 자연 분배 */}
      <div className="flex flex-col justify-between min-h-[73vw] md:min-h-[44vw] lg:min-h-[26vw]">

        {/* ── 1페이지: 소원 빌기 ── */}
        {page === 1 && (
          <>
            <h2 className={MODAL_TITLE}>1. 소원 빌기</h2>

            <p className={MODAL_DESC}>
              누군가, 무언가를 위한<br />
              소원을 작성하는 곳입니다.
            </p>

            {/* 소원빌기 버튼 — 스파클 없는 미리보기, 클릭 비활성화, 75% 축소 */}
            <div className="pointer-events-none scale-[0.75] origin-top -mb-[3.7vw] md:-mb-[3.1vw] lg:-mb-[1.6vw]">
              <WishButton onClick={() => {}} preview />
            </div>

            <p className={MODAL_DESC}>
              페이지 우측 하단의 별을 눌러서<br />
              소원을 작성할 수 있습니다.
            </p>

            <div className="flex justify-center">
              <img src={wishCompleteStar} alt="소원 빌기 별" className="w-[14.2vw] md:w-[8.5vw] lg:w-[5vw]" />
            </div>

            {/* → 다음 페이지 */}
            <div className="flex justify-end">
              <button type="button" className={NAV_BTN} onClick={() => setPage(2)} aria-label="다음">→</button>
            </div>
          </>
        )}

        {/* ── 2페이지: 소원 받기 ── */}
        {page === 2 && (
          <>
            <h2 className={MODAL_TITLE}>2. 소원 받기</h2>

            <p className={MODAL_DESC}>
              회원 가입 후 마이페이지에서<br />
              소원 받기 링크를 만들 수 있습니다.
            </p>

            {/* 소원 받기 링크 생성 버튼 — MyPage에서 가져온 버튼, 클릭 비활성화, 60% 축소 */}
            <div className="pointer-events-none scale-[0.6] origin-top -mb-[7.2vw] md:-mb-[4.1vw] lg:-mb-[2.3vw]">
              <button type="button" className={SHARE_LINK_BUTTON}>
                <img src={shareLinkStarImage} alt="" aria-hidden="true" className={SHARE_LINK_STAR_IMAGE} />
                소원 받기 링크 생성
                <img src={shareLinkStarImage} alt="" aria-hidden="true" className={SHARE_LINK_STAR_IMAGE} />
              </button>
            </div>

            <p className={MODAL_DESC}>
              링크를 주변 사람들에게 공유해서<br />
              다양한 소원들을 받아보세요!
            </p>

            {/* 마이페이지 버튼 — 클릭 비활성화 */}
            <div className="pointer-events-none flex justify-center">
              <button
                type="button"
                className={
                  'flex items-center justify-center gap-[1.42vw] border-none ' +
                  'bg-[#322057] text-white font-ui rounded-[1.19vw] ' +
                  'py-[1.42vw] px-[3.95vw] text-[3.08vw] ' +
                  'md:gap-[0.85vw] md:rounded-[0.71vw] md:py-[0.85vw] md:px-[2.36vw] md:text-[1.6vw] ' +
                  'lg:gap-[0.5vw] lg:rounded-[0.42vw] lg:py-[0.5vw] lg:px-[1.39vw] lg:text-[0.9vw]'
                }
              >
                🎉 마이페이지
              </button>
            </div>

            {/* ← 이전 / → 다음 */}
            <div className="flex justify-between">
              <button type="button" className={NAV_BTN} onClick={() => setPage(1)} aria-label="이전">←</button>
              <button type="button" className={NAV_BTN} onClick={() => setPage(3)} aria-label="다음">→</button>
            </div>
          </>
        )}

        {/* ── 3페이지: 소원 보기 ── */}
        {page === 3 && (
          <>
            <h2 className={MODAL_TITLE}>3. 소원 보기</h2>

            <p className={MODAL_DESC}>
              실시간으로 올라오는 소원을 보려면<br />
              동물 친구를 클릭해보세요.
            </p>

            {/* 코알라 이미지 */}
            <div className="flex justify-center">
              <img
                src={koalaImage}
                alt="코알라 친구"
                className="w-[22vw] md:w-[13vw] lg:w-[8vw]"
              />
            </div>

            <p className={MODAL_DESC}>
              검색을 통해 더 다양한 소원들을<br />
              확인할 수 있습니다.
            </p>

            {/* 검색창 미리보기 — SideMenu 디자인, 클릭 비활성화 */}
            <div className="pointer-events-none relative flex justify-start items-center border border-white bg-white w-full max-w-[65%] mx-auto p-[1.5vw_2.25vw] gap-[1.5vw] md:p-[0.88vw_1.3vw] md:gap-[0.88vw] lg:p-[0.5vw_0.75vw] lg:gap-[0.5vw]">
              <svg
                className="shrink-0 text-[rgb(147,147,147)] w-[3vw] h-[3vw] md:w-[1.75vw] md:h-[1.75vw] lg:w-[1vw] lg:h-[1vw]"
                fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
              </svg>
              <span className="w-full text-[rgb(147,147,147)] text-[3.08vw] md:text-[1.6vw] lg:text-[0.9vw]">
                검색
              </span>
            </div>

            {/* ← 이전 (마지막 페이지에는 다음 버튼 없음) */}
            <div className="flex justify-start">
              <button type="button" className={NAV_BTN} onClick={() => setPage(2)} aria-label="이전">←</button>
            </div>
          </>
        )}

      </div>
    </ModalCard>
  );
}
