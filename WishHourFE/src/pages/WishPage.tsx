import { useState, type CSSProperties } from 'react';
import FormCard from '../components/ui/FormCard';
import GoldButton from '../components/ui/GoldButton';
import wishCompleteStarImage from '../assets/images/wish_complete_star.svg';
import { createWish } from '../features/wishes/api';

// ============================================
// 카테고리 목록
// ============================================
const CATEGORIES = [
    { id: 1,  code: 'PERSON',             label: '사람' },
    { id: 2,  code: 'ANIMAL',             label: '동물' },
    { id: 3,  code: 'PLANT_NATURE',       label: '식물/자연' },
    { id: 4,  code: 'COUNTRY_REGION',     label: '국가/지역' },
    { id: 5,  code: 'ORGANIZATION_GROUP', label: '조직/집단' },
    { id: 6,  code: 'TEAM_SPORTS',        label: '팀/스포츠' },
    { id: 7,  code: 'EARTH_ENVIRONMENT',  label: '지구/환경' },
    { id: 8,  code: 'VIRTUAL_CHARACTER',  label: '가상 인물/캐릭터' },
    { id: 9,  code: 'OBJECT_CONCEPT',     label: '사물/개념' },
    { id: 10, code: 'ETC',                label: '기타' },
] as const;

// CATEGORIES의 code 필드만 추출하여 타입 생성
// 예: 'PERSON' | 'ANIMAL' | 'PLANT_NATURE' | ...
type CategoryCode = (typeof CATEGORIES)[number]['code'];

// ============================================
// Props 타입
// ============================================
type WishPageProps = {
    onClose: () => void;
    eventId?: number | null;
};

type Step1Props = {
    target: string;
    category: CategoryCode | '';
    onChangeTarget: (value: string) => void;
    onChangeCategory: (value: CategoryCode | '') => void;
    errors: { target?: string; category?: string };
};

type Step2Props = {
    nickname: string;
    wish: string;
    onChangeNickname: (value: string) => void;
    onChangeWish: (value: string) => void;
    errors: { nickname?: string; wish?: string };
};

// ============================================
// 디자인 토큰
// ============================================
const TOKENS = {
    zIndex: {
        overlay: 100, // 모달 오버레이가 다른 요소 위에 표시되는 우선순위
    },

    color: {
        text: '#2a2535', // 기본 텍스트 색상
        placeholder: 'rgba(61,57,74,0.5)', // input/textarea placeholder 텍스트 색상
        subtitle: 'rgba(30,30,30,0.5)', // 이곳에서는 ~ 텍스트색상
        cardBackground: 'rgba(255, 255, 255, 0.75)', // 폼 카드 배경 (반투명 흰색)
        inputBackground: 'rgba(255,255,255,0.6)', // input/textarea/select 배경 색상
        inputBorder: 'rgba(255, 255, 255, 0.8)', // input/textarea/select 테두리 색상
        submitButton: '#efc598', // "위하여!" 버튼 배경 색상
        submitButtonText: '#4c2d1f', // "위하여!" 버튼 텍스트 색상
        closeButtonText: 'rgba(42, 37, 53, 0.7)', // "이전으로" / "돌아가기" 버튼 텍스트 색상
    },

    size: {
        cardMaxWidth: '20vw', // 폼 카드의 최대 너비
        cardPadding: '3vh 2vw', // 카드 내부 여백 (위아래 3vh, 좌우 2vw)
        cardGap: '1vh', // 카드 내 요소들 사이의 간격

        inputHeight: '5vh', // input/select의 높이
        textareaHeight: '16vh', // textarea의 높이

        inputPaddingX: '1.3vw', // input 좌우 내부 여백
        inputPaddingY: '1vh', // input 위아래 내부 여백

        borderRadius: '0.3vw', // input/textarea/select/button의 모서리 둥글기
        borderWidth: '0.15vw', // input/textarea/select의 테두리 두께

        titleFontSize: '1.5vw', // 페이지 제목 폰트 크기
        inputFontSize: '0.9vw', // input/textarea 폰트 크기
        submitButtonFontSize: '1vw', // 제출 버튼 폰트 크기
        closeButtonFontSize: '0.9vw', // 돌아가기/이전으로 버튼 폰트 크기

        submitButtonWidth: '50%', // 제출 버튼의 너비 (카드 너비의 50%)
    },

    spacing: {
        titlePaddingBottom: '2vh', // 제목 하단 여백
        submitButtonMarginTop: '1vh', // 제출 버튼 상단 여백
        closeButtonMarginTop: '0vh', // 닫기/이전 버튼 상단 여백 (없음)
    },

    typo: {
        titleLineHeight: 1.1, // 제목 줄 높이 (글자 간 세로 거리)
        textareaLineHeight: 1.5, // textarea 줄 높이
        bold: 700, // 굵은 폰트 두께 (font-weight)
    },

    error: {
        color: '#e05c5c', // 오류 메시지 텍스트 색상
        fontSize: '0.75vw', // 오류 메시지 폰트 크기
    },
} as const;

// ============================================
// 공통 스타일 조립
// ============================================
// 모든 input 필드 공통 스타일 (DRY: input/textarea/select가 공유)
const baseFieldStyle: CSSProperties = {
    width: '100%',
    borderRadius: TOKENS.size.borderRadius,
    border: `${TOKENS.size.borderWidth} solid ${TOKENS.color.inputBorder}`,
    background: TOKENS.color.inputBackground,
    fontSize: TOKENS.size.inputFontSize,
    color: TOKENS.color.text,
    outline: 'none', // focus 시 기본 outline 제거
    boxSizing: 'border-box',
};

// input 태그 전용 스타일
const inputStyle: CSSProperties = {
    ...baseFieldStyle,
    height: TOKENS.size.inputHeight,
    padding: `0 ${TOKENS.size.inputPaddingX}`, // 좌우만 패딩 (높이 조절을 위해 위아래 패딩 없음)
};

// select 태그 전용 스타일 (드롭다운 화살표 커스터마이징)
const selectStyle: CSSProperties = {
    ...inputStyle,
    cursor: 'pointer',
    appearance: 'none', // 기본 select 스타일 제거
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%232a2535' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`, // 드롭다운 화살표 SVG
    backgroundRepeat: 'no-repeat',
    backgroundPosition: `right ${TOKENS.size.inputPaddingX} center`, // 우측에 화살표 배치
    backgroundColor: TOKENS.color.inputBackground,
};

// textarea 태그 전용 스타일
const textareaStyle: CSSProperties = {
    ...baseFieldStyle,
    height: TOKENS.size.textareaHeight,
    padding: `${TOKENS.size.inputPaddingY} ${TOKENS.size.inputPaddingX}`, // 상하좌우 패딩
    resize: 'none', // 사용자가 크기 조절 불가
    lineHeight: TOKENS.typo.textareaLineHeight,
};

const CLOSE_BTN = {
    bgDefault: '#5a437c',
    bgHover: '#7a5fa0',
    bgActive: '#3e2f5a',
    shadowDefault: '2px 2px 0 rgba(0,0,0,0.5), inset -2px -2px 0 rgba(0,0,0,0.3), inset 2px 2px 0 rgba(255,255,255,0.2)',
    shadowActive: 'inset 2px 2px 0 rgba(0,0,0,0.5)',
} as const;

const styles = {
    overlay: {
        position: 'fixed',
        inset: 0,
        zIndex: TOKENS.zIndex.overlay,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.45)',
    } satisfies CSSProperties,

    cardContainer: {
        position: 'relative',
    } satisfies CSSProperties,

    card: {
        width: '100%',
        maxWidth: TOKENS.size.cardMaxWidth,
        background: TOKENS.color.cardBackground,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: TOKENS.size.cardGap,
        padding: TOKENS.size.cardPadding,
        boxSizing: 'border-box',
    } satisfies CSSProperties,

    // 제출 완료 카드 - 폼 카드와 동일한 배경, 좌측 정렬
    completionCard: {
        width: '100%',
        maxWidth: TOKENS.size.cardMaxWidth,
        background: TOKENS.color.cardBackground,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '1.5vh',
        padding: TOKENS.size.cardPadding,
        boxSizing: 'border-box',
    } satisfies CSSProperties,

    // 별 아이콘 - 카드 위쪽에 겹치게 배치
    completionStar: {
        position: 'absolute',
        top: '-2.2vw',
        left: '-2.2vw',
        width: '6vw',
        height: 'auto',
        zIndex: 1,
    } satisfies CSSProperties,

    // 완료 제목 - 중앙 정렬, 굵은 폰트
    completionTitle: {
        width: '100%',
        textAlign: 'center',
        color: TOKENS.color.text,
        fontWeight: TOKENS.typo.bold,
        fontSize: '1.5vw',
        lineHeight: 1,
        paddingBottom: '1vh',
    } satisfies CSSProperties,

    // 완료 본문 텍스트 - 좌측 정렬
    completionBody: {
        color: TOKENS.color.text,
        fontSize: '0.9vw',
        lineHeight: 1,
    } satisfies CSSProperties,

    // 완료 본문 내 굵은 텍스트
    completionBodyBold: {
        fontWeight: TOKENS.typo.bold,
        fontSize: '1vw',
    } satisfies CSSProperties,

    // "Earth Hour" 강조 텍스트
    completionHighlight: {
        color: TOKENS.color.submitButton,
        fontWeight: TOKENS.typo.bold,
        fontSize: '2.3vw',
    } satisfies CSSProperties,

    title: {
        textAlign: 'center',
        color: TOKENS.color.text,
        fontWeight: TOKENS.typo.bold,
        fontSize: TOKENS.size.titleFontSize,
        lineHeight: TOKENS.typo.titleLineHeight,
        paddingBottom: '0.5vh',
    } satisfies CSSProperties,

    subtitle: {
        textAlign: 'center',
        color: TOKENS.color.subtitle,
        fontSize: '0.8vw',
        lineHeight: 1.2,
        margin: 0,
        paddingBottom: TOKENS.spacing.titlePaddingBottom,
    } satisfies CSSProperties,

    input: inputStyle,
    select: selectStyle,
    textarea: textareaStyle,

    submitButton: {
        width: '100%', // wrapper div가 submitButtonWidth를 담당
        height: TOKENS.size.inputHeight,
        marginTop: TOKENS.spacing.submitButtonMarginTop,
        borderRadius: TOKENS.size.borderRadius,
        border: 'none',
        background: TOKENS.color.submitButton,
        color: TOKENS.color.submitButtonText,
        fontWeight: TOKENS.typo.bold,
        fontSize: TOKENS.size.submitButtonFontSize,
        position: 'relative',
        transition: 'opacity 0.3s ease',
    } satisfies CSSProperties,

    toast: {
        position: 'absolute',
        bottom: 'calc(100% + 10vh)',
        left: '50%',
        transform: 'translateX(-50%)',
        whiteSpace: 'nowrap',
        background: 'rgba(0,0,0,0.6)',
        color: '#f7a0a0',
        fontSize: TOKENS.size.closeButtonFontSize,
        padding: '0.6vh 1.2vw',
        borderRadius: TOKENS.size.borderRadius,
        pointerEvents: 'none',
        zIndex: 10,
    } satisfies CSSProperties,

    closeButton: {
        marginTop: TOKENS.spacing.closeButtonMarginTop,
        background: 'none',
        border: 'none',
        color: TOKENS.color.closeButtonText,
        fontSize: TOKENS.size.closeButtonFontSize,
        cursor: 'pointer',
        position: 'relative',
    } satisfies CSSProperties,

    wishFooter: {
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '-0.7vh',
    } satisfies CSSProperties,

    charCount: {
        fontSize: '0.7vw',
        color: TOKENS.color.placeholder,
        flexShrink: 0,
    } satisfies CSSProperties,

    errorText: {
        width: '100%',
        color: TOKENS.error.color,
        fontSize: TOKENS.error.fontSize,
        height: '1.2em',
        lineHeight: '1.2em',
        overflow: 'hidden',
    } satisfies CSSProperties,

    closeXButton: {
        position: 'fixed',
        top: '3vw',
        right: '3vw',
        background: CLOSE_BTN.bgDefault,
        border: '2px solid #ffffff',
        color: '#ffffff',
        cursor: 'pointer',
        zIndex: TOKENS.zIndex.overlay + 1,
        lineHeight: 1,
        padding: '0.8vw',
        width: '4vw',
        height: '4vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: CLOSE_BTN.shadowDefault,
        transition: 'background 0.2s, box-shadow 0.2s',
    } satisfies CSSProperties,
} as const;

// ============================================
// 동적 스타일
// ============================================
// hover 상태에 따라 닫기/이전 버튼의 배경을 동적으로 조정
const getCloseButtonStyle = (hovered: boolean): CSSProperties => ({
    ...styles.closeButton,
    background: hovered ? 'rgb(58,46,90)' : 'none',
    padding: '0.6vw',
    paddingTop: '0.4vw',
    paddingBottom: '0.4vw',
    borderRadius: 'inherit',
});

// ============================================
// 제출 버튼 컴포넌트 — 토스트 관리 + GoldButton 조합
// ============================================
type SubmitButtonProps = {
    onClick: () => void;
    disabled: boolean;
    errorToast: string;
    label?: string;
};

function SubmitButton({ onClick, disabled, errorToast, label = '위하여!' }: SubmitButtonProps) {
    return (
        <div style={{ position: 'relative', width: TOKENS.size.submitButtonWidth }}>
            {errorToast && <div style={styles.toast}>{errorToast}</div>}
            <GoldButton
                onClick={onClick}
                disabled={disabled}
                style={{
                    width: '100%',
                    height: TOKENS.size.inputHeight,
                    marginTop: TOKENS.spacing.submitButtonMarginTop,
                    borderRadius: TOKENS.size.borderRadius,
                    fontSize: TOKENS.size.submitButtonFontSize,
                }}
            >
                {disabled ? '전송 중...' : label}
            </GoldButton>
        </div>
    );
}

// ============================================
// Step 1: 소원 대상과 카테고리 입력
// ============================================
function WishStep1({
                       target,
                       category,
                       onChangeTarget,
                       onChangeCategory,
                       errors,
                   }: Step1Props) {
    return (
        <>
            <h2 style={styles.title}>
                지구의 모든 것을
                <br />
                위하여...!
            </h2>

            <p style={styles.subtitle}>
                이곳에서는 나를 위한 소원보다
                지구 위의 다른 존재를 위한 소원을 빌어 볼래?
                <br />
                누군가, 혹은 무언가를 떠올려 줘...
            </p>

            {/* 소원 대상 입력 필드 */}
            <input
                type="text"
                placeholder="누구를, 무엇을 위해...?"
                value={target}
                onChange={(e) => onChangeTarget(e.target.value)}
                maxLength={8}
                className="wish-placeholder"
                style={styles.input}
            />
            <div style={styles.wishFooter}>
                <span style={styles.errorText}>
                    {errors.target ?? (target.length >= 8 ? '최대 8자까지 입력할 수 있어' : '')}
                </span>
                <span style={{ ...styles.charCount, color: target.length >= 8 ? TOKENS.error.color : TOKENS.color.placeholder }}>
                    {target.length}/8
                </span>
            </div>

            {/* 카테고리 선택 드롭다운 */}
            <select
                value={category}
                onChange={(e) => onChangeCategory(e.target.value as CategoryCode | '')}
                style={styles.select}
            >
                <option value="" disabled>
                    카테고리
                </option>

                {CATEGORIES.map((categoryItem) => (
                    <option key={categoryItem.code} value={categoryItem.code}>
                        {categoryItem.label}
                    </option>
                ))}
            </select>
            <span style={{ ...styles.errorText, marginTop: '-0.4vh' }}>{errors.category ?? ''}</span>
        </>
    );
}

// ============================================
// Step 2: 닉네임과 소원 내용 입력
// ============================================
function WishStep2({
                       nickname,
                       wish,
                       onChangeNickname,
                       onChangeWish,
                       errors,
                   }: Step2Props) {
    return (
        <>
            <h2 style={styles.title}>소원을 빌어봐...</h2>

            {/* 사용자 닉네임 입력 필드 */}
            <input
                type="text"
                placeholder="닉네임을 입력해줘"
                value={nickname}
                onChange={(e) => onChangeNickname(e.target.value)}
                maxLength={8}
                className="wish-placeholder"
                style={styles.input}
            />
            <div style={styles.wishFooter}>
                <span style={styles.errorText}>
                    {errors.nickname ?? (nickname.length >= 8 ? '최대 8자까지 입력할 수 있어' : '')}
                </span>
                <span style={{ ...styles.charCount, color: nickname.length >= 8 ? TOKENS.error.color : TOKENS.color.placeholder }}>
                    {nickname.length}/8
                </span>
            </div>

            {/* 소원 내용 입력 필드 (여러 줄) */}
            <textarea
                placeholder="소원을 입력해줘"
                value={wish}
                onChange={(e) => onChangeWish(e.target.value)}
                maxLength={1000}
                className="wish-placeholder"
                style={styles.textarea}
            />
            <div style={styles.wishFooter}>
                <span style={styles.errorText}>
                    {errors.wish ?? (wish.length >= 1000 ? '최대 1,000자까지 입력할 수 있어' : '')}
                </span>
                <span style={{ ...styles.charCount, color: wish.length >= 1000 ? TOKENS.error.color : TOKENS.color.placeholder }}>
                    {wish.length}/1000
                </span>
            </div>
        </>
    );
}

// ============================================
// 메인 컴포넌트
// ============================================
export default function WishPage({ onClose, eventId = null }: WishPageProps) {
    // ===== 상태 관리 =====
    const [step, setStep] = useState<1 | 2>(1); // 현재 단계 (1단계: 대상/카테고리 입력, 2단계: 닉네임/소원 입력)
    const [isSubmitted, setIsSubmitted] = useState(false); // 제출 완료 여부 (완료 이미지 표시용)
    const [isCloseHovered, setIsCloseHovered] = useState(false);
    const [isCloseActive, setIsCloseActive] = useState(false);

    const [target, setTarget] = useState(''); // 소원 대상 (예: "엄마", "지구")
    const [category, setCategory] = useState<CategoryCode | ''>(''); // 소원 대상 카테고리
    const [nickname, setNickname] = useState(''); // 사용자 닉네임
    const [wish, setWish] = useState(''); // 소원 내용

    const [step1Errors, setStep1Errors] = useState<{ target?: string; category?: string }>({});
    const [step2Errors, setStep2Errors] = useState<{ nickname?: string; wish?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false); // API 호출 중 중복 제출 방지
    const [isCloseButtonHovered, setIsCloseButtonHovered] = useState(false);
    const [errorToast, setErrorToast] = useState(''); // 일시적 오류 팝업 메시지

    // ===== 핸들러 함수들 =====
    const goToPreviousStep = () => {
        setStep(1);
    };

    // Step 1에서 "위하여!" 버튼 클릭 시 → 유효성 검사 후 Step 2로 이동
    const handleStep1Submit = () => {
        const errors: { target?: string; category?: string } = {};
        if (target.trim() === '') errors.target = '한 글자 이상 입력해야 해';
        if (target.length > 8) errors.target = '최대 8자까지 입력할 수 있어';
        if (category === '') errors.category = '카테고리를 선택해줘';
        if (Object.keys(errors).length > 0) {
            setStep1Errors(errors);
            return;
        }
        setStep1Errors({});
        setStep(2);
    };

    // Step 2에서 "위하여!" 버튼 클릭 시 → 완료 상태로 변경 후 자동으로 모달 닫음
    const handleStep2Submit = async () => {
        const errors: { nickname?: string; wish?: string } = {};
        if (nickname.trim() === '') errors.nickname = '한 글자 이상 입력해야 해';
        if (nickname.length > 8) errors.nickname = '최대 8자까지 입력할 수 있어';
        if (wish.trim() === '') errors.wish = '소원을 입력해줘';
        if (wish.length > 1000) errors.wish = '최대 1,000자까지 입력할 수 있어';
        if (Object.keys(errors).length > 0) {
            setStep2Errors(errors);
            return;
        }
        setStep2Errors({});
        setIsSubmitting(true);

        try {
            await createWish({
                recipientType: 'TARGET',
                content: wish.trim(),
                nickname: nickname.trim(),
                recipientTarget: target.trim(),
                eventId,
                categoryId: CATEGORIES.find((c) => c.code === category)?.id ?? null,
            });
            setIsSubmitted(true);
        } catch {
            // API 실패 시 토스트로 알림 후 3초 뒤 자동 제거
            setErrorToast('소원을 전하지 못했어... 다시 시도해줘');
            setTimeout(() => setErrorToast(''), 3000);
        } finally {
            setIsSubmitting(false);
        }
    };

    // "위하여!" 버튼 클릭 시 → 현재 단계에 맞는 제출 함수 실행
    const handleSubmit = async () => {
        if (step === 1) {
            handleStep1Submit();
            return;
        }

        await handleStep2Submit();
    };

    // "이전" 또는 "돌아가기" 버튼 클릭 시
    // - Step 2에서는 Step 1로 돌아감
    // - Step 1에서는 모달 닫음
    const handleSecondaryButtonClick = () => {
        if (step === 2) {
            goToPreviousStep();
            return;
        }

        onClose();
    };

    return (
        // 배경 영역 (오버레이)
        <div style={styles.overlay}>
            {/* 화면 우상단 닫기 버튼 */}
            <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                style={{
                    ...styles.closeXButton,
                    background: isCloseActive ? CLOSE_BTN.bgActive : isCloseHovered ? CLOSE_BTN.bgHover : CLOSE_BTN.bgDefault,
                    boxShadow: isCloseActive ? CLOSE_BTN.shadowActive : CLOSE_BTN.shadowDefault,
                }}
                onMouseEnter={() => setIsCloseHovered(true)}
                onMouseLeave={() => { setIsCloseHovered(false); setIsCloseActive(false); }}
                onMouseDown={() => setIsCloseActive(true)}
                onMouseUp={() => setIsCloseActive(false)}
            >
                <svg width="100%" height="100%" viewBox="0 0 20 20" fill="none">
                    {/* 픽셀 X 아이콘 */}
                    <rect x="3" y="3" width="2" height="2" fill="currentColor" />
                    <rect x="5" y="5" width="2" height="2" fill="currentColor" />
                    <rect x="7" y="7" width="2" height="2" fill="currentColor" />
                    <rect x="9" y="9" width="2" height="2" fill="currentColor" />
                    <rect x="11" y="11" width="2" height="2" fill="currentColor" />
                    <rect x="13" y="13" width="2" height="2" fill="currentColor" />
                    <rect x="15" y="15" width="2" height="2" fill="currentColor" />

                    <rect x="15" y="3" width="2" height="2" fill="currentColor" />
                    <rect x="13" y="5" width="2" height="2" fill="currentColor" />
                    <rect x="11" y="7" width="2" height="2" fill="currentColor" />
                    <rect x="9" y="9" width="2" height="2" fill="currentColor" />
                    <rect x="7" y="11" width="2" height="2" fill="currentColor" />
                    <rect x="5" y="13" width="2" height="2" fill="currentColor" />
                    <rect x="3" y="15" width="2" height="2" fill="currentColor" />
                </svg>
            </button>
            {/* 폼 카드 컨테이너 - 클릭 이벤트가 부모(overlay)로 전파되지 않도록 차단 */}
            <div onClick={(e) => e.stopPropagation()} data-no-cursor style={styles.cardContainer}>
                <FormCard style={isSubmitted ? styles.completionCard : styles.card}>
                    {/* placeholder 색상을 동적으로 주입 */}
                    <style>{`
            .wish-placeholder::placeholder {
              color: ${TOKENS.color.placeholder};
            }
          `}</style>

                    {/* 제출 완료 화면 */}
                    {isSubmitted ? (
                        <>
                            {/* 별 아이콘 - 카드 위에 겹치게 배치 */}
                            <img
                                src={wishCompleteStarImage}
                                alt="star"
                                style={styles.completionStar}
                            />

                            {/* 완료 제목 */}
                            <div style={styles.completionTitle}>
                                별에게 보내는<br />
                                소원이 접수됐어...
                            </div>

                            {/* 본문: 대상 안내 */}
                            <div style={styles.completionBody}>
                                <span style={styles.completionBodyBold}>
                                    친구에게 보내는 소원은
                                </span>
                                <br />
                                <span style={styles.completionHighlight}>
                                    Earth Hour
                                </span>
                                가<br />
                                끝난 뒤 전달돼...
                            </div>

                            {/* 본문: Earth Hour 안내 */}
                            <div style={styles.completionBody}>
                                별이 더 밝게 빛날 수 있도록<br />
                                3/28 오후 8시 반부터<br />
                                1시간 동안 전등을 꺼줄래...?
                            </div>

                            {/* 본문: p.s. */}
                            <div style={styles.completionBody}>
                                p.s. 만약 너를 위한 소원을 받고 싶다면 로그인 후 친구들에게 링크를 공유해줘...
                            </div>

                            {/* 오케이! 버튼 */}
                            <button
                                type="button"
                                onClick={onClose}
                                style={{
                                    ...styles.submitButton,
                                    cursor: 'pointer',
                                    alignSelf: 'center',
                                }}
                            >
                                오케이!
                            </button>
                        </>
                    ) : (
                        <>
                            {/* 현재 단계에 따라 다른 폼 렌더링 */}
                            {step === 1 ? (
                                // Step 1: 소원 대상과 카테고리 입력
                                <WishStep1
                                    target={target}
                                    category={category}
                                    onChangeTarget={setTarget}
                                    onChangeCategory={setCategory}
                                    errors={step1Errors}
                                />
                            ) : (
                                // Step 2: 닉네임과 소원 내용 입력
                                <WishStep2
                                    nickname={nickname}
                                    wish={wish}
                                    onChangeNickname={setNickname}
                                    onChangeWish={setWish}
                                    errors={step2Errors}
                                />
                            )}

                            {/* 제출 버튼 */}
                            <SubmitButton
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                errorToast={errorToast}
                                label={step === 1 ? '정했다!' : '위하여!'}
                            />

                            {/* 보조 버튼 (이전/돌아가기) */}
                            <button
                                type="button"
                                onClick={handleSecondaryButtonClick}
                                onMouseEnter={() => setIsCloseButtonHovered(true)}
                                onMouseLeave={() => setIsCloseButtonHovered(false)}
                                style={getCloseButtonStyle(isCloseButtonHovered)}
                            >
                                {step === 2 ? '이전으로' : '돌아가기'}
                            </button>
                        </>
                    )}
                </FormCard>
            </div>
        </div>
    );
}
