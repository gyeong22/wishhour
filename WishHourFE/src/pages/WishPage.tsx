import { useState } from 'react';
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

type CategoryCode = (typeof CATEGORIES)[number]['code'];

// ============================================
// Props 타입
// ============================================
type WishPageProps = {
    onClose: () => void;
    eventId?: number | null;
};

type RecipientMode = 'direct' | 'id';

type Step1Props = {
    mode: RecipientMode;
    target: string;
    targetId: string;
    category: CategoryCode | '';
    onChangeMode: (v: RecipientMode) => void;
    onChangeTarget: (v: string) => void;
    onChangeTargetId: (v: string) => void;
    onChangeCategory: (v: CategoryCode | '') => void;
    errors: { target?: string; targetId?: string; category?: string };
};

type Step2Props = {
    nickname: string;
    wish: string;
    onChangeNickname: (v: string) => void;
    onChangeWish: (v: string) => void;
    errors: { nickname?: string; wish?: string };
};

// ============================================
// 레이아웃 크기 — 여기서 한 번에 조정
// ============================================
const CARD_WIDTH   = 'w-[83vw] md:w-[50vw] lg:w-[23vw]';
const CARD_INNER   = 'flex flex-col items-center gap-[2.8vw] px-[8vw] py-[10vw] md:gap-[1.8vw] md:px-[5vw] md:py-[6.3vw] lg:gap-[0.7vw] lg:px-[2vw] lg:py-[2.5vw]';
const CLOSE_X_SIZE = 'top-[12vw] right-[12vw] h-[12vw] w-[12vw] p-[3.2vw] md:top-[7.5vw] md:right-[7.5vw] md:h-[10vw] md:w-[10vw] md:p-[2vw] lg:top-[3vw] lg:right-[3vw] lg:h-[4vw] lg:w-[4vw] lg:p-[0.8vw]';

// ============================================
// inline style 전용 상수 (Tailwind 표현 불가한 것만)
// ============================================
const CLOSE_BTN = {
    bgDefault: '#5a437c',
    bgHover:   '#7a5fa0',
    bgActive:  '#3e2f5a',
    shadowDefault: '2px 2px 0 rgba(0,0,0,0.5), inset -2px -2px 0 rgba(0,0,0,0.3), inset 2px 2px 0 rgba(255,255,255,0.2)',
    shadowActive:  'inset 2px 2px 0 rgba(0,0,0,0.5)',
} as const;

// ============================================
// 공통 Tailwind 필드 클래스
// 비율: 모바일(×4) → md(×2.5) → lg(×1, 기준)
// ============================================
const FIELD =
    'w-full box-border outline-none ' +
    'bg-[rgba(255,255,255,0.6)] text-[#2a2535] ' +
    'border-[0.6vw] border-white/80 rounded-[1.2vw] text-[3.6vw] ' +
    'md:border-[0.4vw] md:rounded-[0.75vw] md:text-[2.3vw] ' +
    'lg:border-[0.15vw] lg:rounded-[0.3vw]  lg:text-[0.9vw]';

const INPUT =
    FIELD +
    ' h-[11vw] px-[5.2vw]' +
    ' md:h-[7vw] md:px-[3.3vw]' +
    ' lg:h-[3vw]  lg:px-[1.3vw]';

const TEXTAREA =
    FIELD +
    ' resize-none leading-relaxed' +
    ' h-[36vw]  px-[5.2vw] py-[2.8vw]' +
    ' md:h-[15vw] md:px-[3.3vw] md:py-[1.8vw]' +
    ' lg:h-[9vw]  lg:px-[1.3vw] lg:py-[0.7vw]';

const SELECT =
    FIELD +
    ' appearance-none cursor-pointer' +
    ' h-[11vw] px-[5.2vw]' +
    ' md:h-[7vw] md:px-[3.3vw]' +
    ' lg:h-[3vw]  lg:px-[1.3vw]';

// 모드 라디오 버튼 — 노란색 원형
const RADIO_DOT = 'h-[4vw] w-[4vw] rounded-full border-[0.5vw] border-[#efc598] md:h-[2.5vw] md:w-[2.5vw] md:border-[0.3vw] lg:h-[1vw] lg:w-[1vw] lg:border-[0.12vw]';
const RADIO_LABEL = 'text-[3.2vw] font-bold text-[#2a2535] md:text-[2vw] lg:text-[0.8vw]';

// ============================================
// WishFooter — 에러 메시지 + 글자 수 카운터
// ============================================
function WishFooter({
    error,
    count,
    max,
    maxError,
}: {
    error?: string;
    count: number;
    max: number;
    maxError: string;
}) {
    const atMax = count >= max;
    const msg = error ?? (atMax ? maxError : '');
    return (
        <div className="-mt-[1.6vw] flex w-full items-center justify-between md:-mt-[1vw] lg:-mt-[0.4vw]">
            <span
                className={`overflow-hidden text-[3vw] leading-[1.2em] text-[#e05c5c] md:text-[1.9vw] lg:text-[0.75vw] ${msg ? 'visible' : 'invisible'}`}
            >
                {msg || '\u00A0'}
            </span>
            <span
                className={`shrink-0 text-[2.8vw] md:text-[1.8vw] lg:text-[0.7vw] ${atMax ? 'text-[#e05c5c]' : 'text-[rgba(61,57,74,0.5)]'}`}
            >
                {count}/{max}
            </span>
        </div>
    );
}

// ============================================
// SelectWrapper — 드롭다운 화살표 SVG 오버레이
// ============================================
function SelectWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative w-full">
            {children}
            <svg
                className="pointer-events-none absolute right-[5.2vw] top-1/2 -translate-y-1/2 h-[2.5vw] w-[2.5vw] md:right-[3.3vw] md:h-[1.5vw] md:w-[1.5vw] lg:right-[1.3vw] lg:h-[0.8vw] lg:w-[0.8vw]"
                viewBox="0 0 12 8"
                fill="none"
            >
                <path d="M1 1l5 5 5-5" stroke="#2a2535" strokeWidth="1.5" />
            </svg>
        </div>
    );
}

// ============================================
// SubmitButton — 제출 버튼 + 에러 토스트
// ============================================
function SubmitButton({
    onClick,
    disabled,
    errorToast,
    label = '위하여!',
}: {
    onClick: () => void;
    disabled: boolean;
    errorToast: string;
    label?: string;
}) {
    return (
        <div className="relative mt-[3.2vw] w-1/2 md:mt-[2vw] lg:mt-[0.8vw]">
            {errorToast && (
                <div className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[1.2vw] bg-black/60 px-[5.2vw] py-[1.4vw] text-[3.6vw] text-[#f7a0a0] bottom-[calc(100%+2vw)] md:rounded-[0.75vw] md:px-[3.3vw] md:py-[0.9vw] md:text-[2.3vw] md:bottom-[calc(100%+1.2vw)] lg:rounded-[0.3vw] lg:px-[1.2vw] lg:py-[0.4vw] lg:text-[0.9vw] lg:bottom-[calc(100%+0.8vw)]">
                    {errorToast}
                </div>
            )}
            <GoldButton
                onClick={onClick}
                disabled={disabled}
                className="h-[9.2vw] w-full rounded-[1.2vw] text-[4vw] md:h-[5.8vw] md:rounded-[0.75vw] md:text-[2.5vw] lg:h-[2.3vw] lg:rounded-[0.3vw] lg:text-[1vw]"
            >
                {disabled ? '전송 중...' : label}
            </GoldButton>
        </div>
    );
}

// ============================================
// Step 1: 소원 대상 + 카테고리
// ============================================
function WishStep1({ mode, target, targetId, category, onChangeMode, onChangeTarget, onChangeTargetId, onChangeCategory, errors }: Step1Props) {
    return (
        <>
            <h2 className="pb-[1.3vw] text-center text-[6vw] font-bold leading-tight text-[#2a2535] md:pb-[0.8vw] md:text-[3.8vw] lg:pb-[0.5vw] lg:text-[1.5vw]">
                지구의 모든 것을
                <br />
                위하여...!
            </h2>

            <p className="pb-[3.2vw] text-center text-[3.2vw] leading-snug text-[rgba(30,30,30,0.5)] md:pb-[2vw] md:text-[2vw] lg:pb-[0.8vw] lg:text-[0.8vw]">
                이곳에서는 나를 위한 소원보다
                지구 위의 다른 존재를 위한 소원을 빌어 볼래?
                <br />
                누군가, 혹은 무언가를 떠올려 줘...
            </p>

            {/* 모드 토글 — 라디오 버튼 형태 */}
            <div className="flex w-full gap-[5vw] md:gap-[3vw] lg:gap-[1.2vw]">
                {(['direct', 'id'] as RecipientMode[]).map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => onChangeMode(m)}
                        className="flex cursor-pointer items-center gap-[2vw] border-none bg-transparent md:gap-[1.2vw] lg:gap-[0.5vw]"
                    >
                        <div
                            className={RADIO_DOT}
                            style={{ backgroundColor: mode === m ? '#efc598' : 'transparent' }}
                        />
                        <span className={RADIO_LABEL}>
                            {m === 'direct' ? '직접 입력' : 'ID 입력'}
                        </span>
                    </button>
                ))}
            </div>

            {mode === 'direct' ? (
                <>
                    <input
                        type="text"
                        placeholder="누구를, 무엇을 위해...?"
                        value={target}
                        onChange={(e) => onChangeTarget(e.target.value)}
                        maxLength={8}
                        className={`${INPUT} wish-placeholder`}
                    />

                    <SelectWrapper>
                        <select
                            value={category}
                            onChange={(e) => onChangeCategory(e.target.value as CategoryCode | '')}
                            className={SELECT}
                        >
                            <option value="" disabled>카테고리</option>
                            {CATEGORIES.map((c) => (
                                <option key={c.code} value={c.code}>{c.label}</option>
                            ))}
                        </select>
                    </SelectWrapper>
                    <span
                        className={`w-full -mt-[1vw] text-[3vw] leading-[1.2em] text-[#e05c5c] md:-mt-[0.6vw] md:text-[1.9vw] lg:-mt-[0.3vw] lg:text-[0.75vw] ${errors.target || errors.category ? 'visible' : 'invisible'}`}
                    >
                        {errors.target || errors.category || '\u00A0'}
                    </span>
                </>
            ) : (
                <>
                    <input
                        type="text"
                        placeholder="누구를 위해...?"
                        value={targetId}
                        onChange={(e) => onChangeTargetId(e.target.value)}
                        className={`${INPUT} wish-placeholder`}
                    />
                    <span
                        className={`w-full -mt-[1vw] text-[3vw] leading-[1.2em] text-[#e05c5c] md:-mt-[0.6vw] md:text-[1.9vw] lg:-mt-[0.3vw] lg:text-[0.75vw] ${errors.targetId ? 'visible' : 'invisible'}`}
                    >
                        {errors.targetId || '\u00A0'}
                    </span>
                </>
            )}
        </>
    );
}

// ============================================
// Step 2: 닉네임 + 소원 내용
// ============================================
function WishStep2({ nickname, wish, onChangeNickname, onChangeWish, errors }: Step2Props) {
    return (
        <>
            <h2 className="pb-[1.3vw] text-center text-[6vw] font-bold leading-tight text-[#2a2535] md:pb-[0.8vw] md:text-[3.8vw] lg:pb-[0.5vw] lg:text-[1.5vw]">
                소원을 빌어봐...
            </h2>

            <input
                type="text"
                placeholder="닉네임을 입력해줘"
                value={nickname}
                onChange={(e) => onChangeNickname(e.target.value)}
                maxLength={8}
                className={`${INPUT} wish-placeholder`}
            />
            <WishFooter error={errors.nickname} count={nickname.length} max={8} maxError="최대 8자까지 입력할 수 있어" />

            <textarea
                placeholder="소원을 입력해줘"
                value={wish}
                onChange={(e) => onChangeWish(e.target.value)}
                maxLength={1000}
                className={`${TEXTAREA} wish-placeholder`}
            />
            <WishFooter error={errors.wish} count={wish.length} max={1000} maxError="최대 1,000자까지 입력할 수 있어" />
        </>
    );
}

// ============================================
// 메인 컴포넌트
// ============================================
export default function WishPage({ onClose, eventId = null }: WishPageProps) {
    const [step, setStep] = useState<1 | 2>(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isCloseHovered, setIsCloseHovered] = useState(false);
    const [isCloseActive, setIsCloseActive] = useState(false);

    const [recipientMode, setRecipientMode] = useState<RecipientMode>('direct');
    const [target, setTarget] = useState('');
    const [targetId, setTargetId] = useState('');
    const [category, setCategory] = useState<CategoryCode | ''>('');
    const [nickname, setNickname] = useState('');
    const [wish, setWish] = useState('');

    const [step1Errors, setStep1Errors] = useState<{ target?: string; targetId?: string; category?: string }>({});
    const [step2Errors, setStep2Errors] = useState<{ nickname?: string; wish?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isCloseButtonHovered, setIsCloseButtonHovered] = useState(false);
    const [errorToast, setErrorToast] = useState('');

    const handleStep1Submit = () => {
        if (recipientMode === 'direct') {
            const errors: { target?: string; category?: string } = {};
            if (target.trim() === '') errors.target = '한 글자 이상 입력해야 해';
            if (target.length > 8) errors.target = '최대 8자까지 입력할 수 있어';
            if (category === '') errors.category = '카테고리를 선택해줘';
            if (Object.keys(errors).length > 0) { setStep1Errors(errors); return; }
        } else {
            const errors: { targetId?: string } = {};
            if (targetId.trim() === '') errors.targetId = '공유 토큰을 입력해야 해';
            if (Object.keys(errors).length > 0) { setStep1Errors(errors); return; }
        }
        setStep1Errors({});
        setStep(2);
    };

    const handleStep2Submit = async () => {
        const errors: { nickname?: string; wish?: string } = {};
        if (nickname.trim() === '') errors.nickname = '한 글자 이상 입력해야 해';
        if (nickname.length > 8) errors.nickname = '최대 8자까지 입력할 수 있어';
        if (wish.trim() === '') errors.wish = '소원을 입력해줘';
        if (wish.length > 1000) errors.wish = '최대 1,000자까지 입력할 수 있어';
        if (Object.keys(errors).length > 0) { setStep2Errors(errors); return; }
        setStep2Errors({});
        setIsSubmitting(true);
        try {
            const wishBody = recipientMode === 'direct'
                ? {
                    recipientType: 'TARGET' as const,
                    content: wish.trim(),
                    nickname: nickname.trim(),
                    recipientTarget: target.trim(),
                    eventId,
                    categoryId: CATEGORIES.find((c) => c.code === category)?.id ?? null,
                }
                : {
                    recipientType: 'USER' as const,
                    content: wish.trim(),
                    nickname: nickname.trim(),
                    shareToken: targetId.trim(),
                    eventId,
                };
            await createWish(wishBody);
            setIsSubmitted(true);
        } catch {
            setErrorToast('소원을 전하지 못했어... 다시 시도해줘');
            setTimeout(() => setErrorToast(''), 3000);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async () => {
        if (step === 1) { handleStep1Submit(); return; }
        await handleStep2Submit();
    };

    const handleSecondaryButtonClick = () => {
        if (step === 2) { setStep(1); return; }
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45">
            {/* 우상단 닫기 버튼 */}
            <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className={`fixed z-[101] flex cursor-pointer items-center justify-center text-white transition-colors ${CLOSE_X_SIZE}`}
                style={{
                    background: isCloseActive ? CLOSE_BTN.bgActive : isCloseHovered ? CLOSE_BTN.bgHover : CLOSE_BTN.bgDefault,
                    border: '2px solid #ffffff',
                    boxShadow: isCloseActive ? CLOSE_BTN.shadowActive : CLOSE_BTN.shadowDefault,
                }}
                onMouseEnter={() => setIsCloseHovered(true)}
                onMouseLeave={() => { setIsCloseHovered(false); setIsCloseActive(false); }}
                onMouseDown={() => setIsCloseActive(true)}
                onMouseUp={() => setIsCloseActive(false)}
            >
                <svg width="100%" height="100%" viewBox="0 0 20 20" fill="none">
                    <rect x="3"  y="3"  width="2" height="2" fill="currentColor" />
                    <rect x="5"  y="5"  width="2" height="2" fill="currentColor" />
                    <rect x="7"  y="7"  width="2" height="2" fill="currentColor" />
                    <rect x="9"  y="9"  width="2" height="2" fill="currentColor" />
                    <rect x="11" y="11" width="2" height="2" fill="currentColor" />
                    <rect x="13" y="13" width="2" height="2" fill="currentColor" />
                    <rect x="15" y="15" width="2" height="2" fill="currentColor" />
                    <rect x="15" y="3"  width="2" height="2" fill="currentColor" />
                    <rect x="13" y="5"  width="2" height="2" fill="currentColor" />
                    <rect x="11" y="7"  width="2" height="2" fill="currentColor" />
                    <rect x="7"  y="11" width="2" height="2" fill="currentColor" />
                    <rect x="5"  y="13" width="2" height="2" fill="currentColor" />
                    <rect x="3"  y="15" width="2" height="2" fill="currentColor" />
                </svg>
            </button>

            {/* 폼 카드 */}
            <div onClick={(e) => e.stopPropagation()} data-no-cursor className="relative">
                <FormCard
                    className={CARD_WIDTH}
                    style={{ padding: 0 }}
                >
                    <style>{`.wish-placeholder::placeholder { color: rgba(61,57,74,0.5); }`}</style>

                    {/* ── 제출 완료 화면 ── */}
                    {isSubmitted ? (
                        <div className="flex flex-col items-start gap-[3.2vw] px-[8vw] py-[10vw] md:gap-[2vw] md:px-[5vw] md:py-[6.3vw] lg:gap-[0.7vw] lg:px-[2vw] lg:py-[2.5vw]">
                            <img
                                src={wishCompleteStarImage}
                                alt="star"
                                className="absolute z-[1] h-auto w-[24vw] -top-[8.8vw] -left-[8.8vw] md:w-[15vw] md:-top-[5.5vw] md:-left-[5.5vw] lg:w-[6vw] lg:-top-[2.2vw] lg:-left-[2.2vw]"
                            />
                            <div className="w-full pb-[2.5vw] text-center text-[6vw] font-bold leading-none text-[#2a2535] md:pb-[1.6vw] md:text-[3.8vw] lg:pb-[1vw] lg:text-[1.5vw]">
                                별에게 보내는<br />소원이 접수됐어...
                            </div>
                            <div className="text-[3.6vw] leading-snug text-[#2a2535] md:text-[2.3vw] lg:text-[0.9vw]">
                                <span className="font-bold text-[4vw] md:text-[2.5vw] lg:text-[1vw]">
                                    친구에게 보내는 소원은
                                </span>
                                <br />
                                <span className="font-bold text-[9.2vw] text-[#efc598] md:text-[5.8vw] lg:text-[2.3vw]">
                                    Earth Hour
                                </span>가<br />
                                끝난 뒤 전달돼...
                            </div>
                            <div className="text-[3.6vw] leading-snug text-[#2a2535] md:text-[2.3vw] lg:text-[0.9vw]">
                                별이 더 밝게 빛날 수 있도록<br />
                                3/28 오후 8시 반부터<br />
                                1시간 동안 전등을 꺼줄래...?
                            </div>
                            <div className="text-[3.6vw] leading-snug text-[#2a2535] md:text-[2.3vw] lg:text-[0.9vw]">
                                p.s. 만약 너를 위한 소원을 받고 싶다면 로그인 후 친구들에게 링크를 공유해줘...
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="mt-[3.2vw] h-[9.2vw] w-full self-center cursor-pointer rounded-[1.2vw] bg-[#efc598] text-[4vw] font-bold text-[#4c2d1f] md:mt-[2vw] md:h-[5.8vw] md:rounded-[0.75vw] md:text-[2.5vw] lg:mt-[0.8vw] lg:h-[2.3vw] lg:rounded-[0.3vw] lg:text-[1vw]"
                            >
                                오케이!
                            </button>
                        </div>
                    ) : (
                        /* ── 입력 폼 ── */
                        <div className={CARD_INNER}>
                            {step === 1 ? (
                                <WishStep1
                                    mode={recipientMode}
                                    target={target}
                                    targetId={targetId}
                                    category={category}
                                    onChangeMode={setRecipientMode}
                                    onChangeTarget={setTarget}
                                    onChangeTargetId={setTargetId}
                                    onChangeCategory={setCategory}
                                    errors={step1Errors}
                                />
                            ) : (
                                <WishStep2
                                    nickname={nickname}
                                    wish={wish}
                                    onChangeNickname={setNickname}
                                    onChangeWish={setWish}
                                    errors={step2Errors}
                                />
                            )}

                            <SubmitButton
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                errorToast={errorToast}
                                label={step === 1 ? '정했다!' : '위하여!'}
                            />

                            <button
                                type="button"
                                onClick={handleSecondaryButtonClick}
                                onMouseEnter={() => setIsCloseButtonHovered(true)}
                                onMouseLeave={() => setIsCloseButtonHovered(false)}
                                className="cursor-pointer rounded-[1.2vw] px-[2.4vw] py-[1.6vw] text-[3.6vw] text-[rgba(42,37,53,0.7)] transition-colors md:rounded-[0.75vw] md:px-[1.5vw] md:py-[1vw] md:text-[2.3vw] lg:rounded-[0.3vw] lg:px-[0.6vw] lg:py-[0.4vw] lg:text-[0.9vw]"
                                style={{ background: isCloseButtonHovered ? 'rgb(58,46,90)' : 'none',
                                         color: isCloseButtonHovered ? '#ffffff' : undefined }}
                            >
                                {step === 2 ? '이전으로' : '돌아가기'}
                            </button>
                        </div>
                    )}
                </FormCard>
            </div>
        </div>
    );
}
