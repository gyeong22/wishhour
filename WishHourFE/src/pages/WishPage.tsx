import { useState } from 'react';
import FormCard from '../components/ui/FormCard';

// ============================================
// 카테고리 목록
// ============================================
const CATEGORIES = [
  { code: "PERSON", label: "사람" },
  { code: "ANIMAL", label: "동물" },
  { code: "PLANT_NATURE", label: "식물/자연" },
  { code: "COUNTRY_REGION", label: "국가/지역" },
  { code: "ORGANIZATION_GROUP", label: "조직/집단" },
  { code: "TEAM_SPORTS", label: "팀/스포츠" },
  { code: "EARTH_ENVIRONMENT", label: "지구/환경" },
  { code: "VIRTUAL_CHARACTER", label: "가상 인물/캐릭터" },
  { code: "OBJECT_CONCEPT", label: "사물/개념" },
  { code: "ETC", label: "기타" },
] as const;

// ============================================
// 오버레이 설정
// ============================================
/** 오버레이 z-index — 홈 전체 위에 표시 */
const OVERLAY_Z_INDEX = 100;

// ============================================
// 카드 설정
// ============================================
/** 카드 최대 너비 */
const CARD_MAX_WIDTH = '18vw';
/** 카드 내부 여백 (상하/좌우) */
const CARD_PADDING = '3vh 2vw';
/** 카드 항목 간격 */
const CARD_GAP = '1.2vh';

// ============================================
// 색상
// ============================================
/** 제목 / 입력 텍스트 색상 */
const COLOR_TEXT = '#2a2535';
/** 입력 placeholder 텍스트 색상 */
const COLOR_PLACEHOLDER = 'rgba(61,57,74,0.5)';
/** 카드 배경색 — FormCard 기본값(0.45)보다 불투명하게 */
const COLOR_CARD_BG = 'rgba(255, 255, 255, 0.6)';
/** 입력 / 드롭다운 배경색 */
const COLOR_INPUT_BG = 'rgba(255,255,255,0.6)';
/** 입력 / 드롭다운 테두리 색상 */
const COLOR_INPUT_BORDER = 'rgba(255, 255, 255, 0.8)';
/** 제출 버튼 배경색 */
const COLOR_SUBMIT_BTN = '#efc598';
/** 제출 버튼 텍스트 색상 */
const COLOR_SUBMIT_TEXT = '#4c2d1f';
/** 닫기 버튼 텍스트 색상 */
const COLOR_CLOSE_TEXT = 'rgba(42, 37, 53, 0.5)';

// ============================================
// 입력 / 드롭다운 공통 치수
// ============================================
/** 입력 높이 */
const INPUT_HEIGHT = '5vh';
/** 소원 텍스트 영역 높이 */
const TEXTAREA_HEIGHT = '16vh';
/** 입력 내부 좌우 여백 */
const INPUT_PADDING_X = '1.3vw';
/** 입력 내부 상하 여백 (textarea용) */
const INPUT_PADDING_Y = '1vh';
/** 입력 모서리 둥글기 */
const INPUT_BORDER_RADIUS = '0.3vw';
/** 입력 테두리 두께 */
const INPUT_BORDER_WIDTH = '0.15vw';
/** 입력 폰트 크기 */
const INPUT_FONT_SIZE = '0.9vw';

// ============================================
// 제목 설정
// ============================================
/** 제목 폰트 크기 */
const TITLE_FONT_SIZE = '1.5vw';
/** 제목 줄 간격 */
const TITLE_LINE_HEIGHT = 1.1;
/** 제목 폰트 굵기 */
const TITLE_FONT_WEIGHT = 700;
/** 제목 하단 여백 */
const TITLE_PADDING_BOTTOM = '2vh';

// ============================================
// 버튼 설정
// ============================================
/** 제출 버튼 너비 */
const SUBMIT_BTN_WIDTH = '50%';
/** 제출 버튼 상단 여백 */
const SUBMIT_BTN_MARGIN_TOP = '3vh';
/** 제출 버튼 폰트 크기 */
const SUBMIT_BTN_FONT_SIZE = '1vw';
/** 닫기 버튼 상단 여백 */
const CLOSE_BTN_MARGIN_TOP = '0vh';
/** 닫기 버튼 폰트 크기 */
const CLOSE_BTN_FONT_SIZE = '0.8vw';

// ============================================

type WishPageProps = {
  onClose: () => void;
};

export default function WishPage({ onClose }: WishPageProps) {
  // 1단계: 대상/카테고리 선택, 2단계: 닉네임/소원 입력
  const [step, setStep] = useState<1 | 2>(1);
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('');
  const [nickname, setNickname] = useState('');
  const [wish, setWish] = useState('');

  const handleStep1Submit = () => {
    setStep(2);
  };

  const handleStep2Submit = () => {
    // TODO: 소원 제출 API 연결
    console.log({ target, category, nickname, wish });
    onClose();
  };

  /** 입력/드롭다운 공통 스타일 */
  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: INPUT_HEIGHT,
    borderRadius: INPUT_BORDER_RADIUS,
    border: `${INPUT_BORDER_WIDTH} solid ${COLOR_INPUT_BORDER}`,
    background: COLOR_INPUT_BG,
    padding: `0 ${INPUT_PADDING_X}`,
    fontSize: INPUT_FONT_SIZE,
    color: COLOR_TEXT,
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    /* 반투명 배경 오버레이 — 클릭하면 닫힘 */
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: OVERLAY_Z_INDEX,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* 카드 클릭 시 닫힘 방지 */}
      <div onClick={(e) => e.stopPropagation()}>
        <FormCard
          style={{
            width: '100%',
            maxWidth: CARD_MAX_WIDTH,
            background: COLOR_CARD_BG,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: CARD_GAP,
            padding: CARD_PADDING,
            boxSizing: 'border-box',
          }}
        >
          <style>{`
            .wish-placeholder::placeholder { color: ${COLOR_PLACEHOLDER}; }
          `}</style>

          {step === 1 ? (
            <>
              {/* ===== 1단계: 대상 / 카테고리 ===== */}
              <h2 style={{
                textAlign: 'center',
                color: COLOR_TEXT,
                fontWeight: TITLE_FONT_WEIGHT,
                fontSize: TITLE_FONT_SIZE,
                lineHeight: TITLE_LINE_HEIGHT,
                paddingBottom: TITLE_PADDING_BOTTOM,
              }}>
                무엇을 위한<br />소원이야...?
              </h2>

              {/* 대상 입력 */}
              <input
                type="text"
                placeholder="대상을 입력해줘"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="wish-placeholder"
                style={inputStyle}
              />

              {/* 카테고리 드롭다운 */}
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  ...inputStyle,
                  cursor: 'pointer',
                  appearance: 'none',
                  // 커스텀 화살표 아이콘
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%232a2535' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: `right ${INPUT_PADDING_X} center`,
                  backgroundColor: COLOR_INPUT_BG,
                }}
              >
                <option value="" disabled>카테고리</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.code} value={cat.code}>{cat.label}</option>
                ))}
              </select>
            </>
          ) : (
            <>
              {/* ===== 2단계: 닉네임 / 소원 내용 ===== */}
              <h2 style={{
                textAlign: 'center',
                color: COLOR_TEXT,
                fontWeight: TITLE_FONT_WEIGHT,
                fontSize: TITLE_FONT_SIZE,
                lineHeight: TITLE_LINE_HEIGHT,
                paddingBottom: TITLE_PADDING_BOTTOM,
              }}>
                소원을 빌어봐...
              </h2>

              {/* 닉네임 입력 */}
              <input
                type="text"
                placeholder="닉네임을 입력해줘"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="wish-placeholder"
                style={inputStyle}
              />

              {/* 소원 내용 textarea */}
              <textarea
                placeholder="소원을 입력해줘"
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                className="wish-placeholder"
                style={{
                  width: '100%',
                  height: TEXTAREA_HEIGHT,
                  borderRadius: INPUT_BORDER_RADIUS,
                  border: `${INPUT_BORDER_WIDTH} solid ${COLOR_INPUT_BORDER}`,
                  background: COLOR_INPUT_BG,
                  padding: `${INPUT_PADDING_Y} ${INPUT_PADDING_X}`,
                  fontSize: INPUT_FONT_SIZE,
                  color: COLOR_TEXT,
                  outline: 'none',
                  boxSizing: 'border-box',
                  resize: 'none',       // 크기 조절 비활성화
                  lineHeight: 1.5,
                }}
              />
            </>
          )}

          {/* 제출 버튼 */}
          <button
            type="button"
            onClick={step === 1 ? handleStep1Submit : handleStep2Submit}
            style={{
              width: SUBMIT_BTN_WIDTH,
              height: INPUT_HEIGHT,
              marginTop: SUBMIT_BTN_MARGIN_TOP,
              borderRadius: INPUT_BORDER_RADIUS,
              border: 'none',
              background: COLOR_SUBMIT_BTN,
              color: COLOR_SUBMIT_TEXT,
              fontWeight: TITLE_FONT_WEIGHT,
              fontSize: SUBMIT_BTN_FONT_SIZE,
              cursor: 'pointer',
            }}
          >
            위하여!
          </button>

          {/* 닫기 / 뒤로가기 */}
          <button
            type="button"
            onClick={step === 2 ? () => setStep(1) : onClose}
            style={{
              marginTop: CLOSE_BTN_MARGIN_TOP,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: COLOR_CLOSE_TEXT,
              fontSize: CLOSE_BTN_FONT_SIZE,
            }}
          >
            {step === 2 ? '이전' : '돌아가기'}
          </button>
        </FormCard>
      </div>
    </div>
  );
}
