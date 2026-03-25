import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { getShareLinkApi } from '../features/users/api';
import { createWish } from '../features/wishes/api';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import SubmitButton from '../components/ui/SubmitButton';
import GoldButton from '../components/ui/GoldButton';
import CityBackground from '../sections/home/CityBackground';
import wishCompleteStarImage from '../assets/images/wish_complete_star.svg';
import { useErrorToast } from '../hooks/useErrorToast';
import axios from 'axios';
import type { ApiResponse } from '../features/auth/types';
// ============================================
// 레이아웃 크기
// ============================================
const CARD_WIDTH = 'w-[83vw] md:w-[50vw] lg:w-[23vw]';
const CARD_INNER =
    'flex flex-col items-center gap-[2.8vw] px-[8vw] py-[10vw] md:gap-[1.8vw] md:px-[5vw] md:py-[6.3vw] lg:gap-[0.7vw] lg:px-[2vw] lg:py-[2.5vw]';

const FIELD =
    'w-full box-border outline-none ' +
    'bg-[rgba(255,255,255,0.6)] text-[#2a2535] ' +
    'border-[0.6vw] border-white/80 rounded-[1.2vw] text-[3.6vw] ' +
    'md:border-[0.4vw] md:rounded-[0.75vw] md:text-[2.3vw] ' +
    'lg:border-[0.15vw] lg:rounded-[0.3vw] lg:text-[0.9vw]';

const INPUT =
    FIELD +
    ' h-[11vw] px-[5.2vw]' +
    ' md:h-[7vw] md:px-[3.3vw]' +
    ' lg:h-[3vw] lg:px-[1.3vw]';

const RECIPIENT_COLOR = '#efc598';

const CARD_BLUR_STYLE: CSSProperties = {
    padding: 0,
    background: 'rgba(255, 255, 255, 0.38)',
    backdropFilter: 'blur(0.3vw)',
    WebkitBackdropFilter: 'blur(0.3vw)',
};

const TEXTAREA =
    FIELD +
    ' resize-none leading-relaxed' +
    ' h-[36vw] px-[5.2vw] py-[2.8vw]' +
    ' md:h-[15vw] md:px-[3.3vw] md:py-[1.8vw]' +
    ' lg:h-[9vw] lg:px-[1.3vw] lg:py-[0.7vw]';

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
    const isOverMax = count > max;
    const isAtMax = count === max;
    const msg = error ?? (isOverMax ? maxError : '');
    return (
        <div className="-mt-[1.6vw] flex w-full items-center justify-between md:-mt-[1vw] lg:-mt-[0.4vw]">
            <span
                className={`overflow-hidden text-[3vw] leading-[1.2em] text-[#e05c5c] md:text-[1.9vw] lg:text-[0.75vw] ${msg ? 'visible' : 'invisible'}`}
            >
                {msg || '\u00A0'}
            </span>
            <span
                className={`shrink-0 text-[2.8vw] md:text-[1.8vw] lg:text-[0.7vw] ${isOverMax ? 'text-[#e05c5c]' : 'text-[rgba(61,57,74,0.5)]'}`}
            >
                {count}/{max}
            </span>
        </div>
    );
}

// ============================================
// 메인 컴포넌트
// ============================================
export default function ShareWishPage() {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [isInvalid, setIsInvalid] = useState(false);
    const [eventId, setEventId] = useState<number | null>(null);
    const [recipientNickname, setRecipientNickname] = useState<string | null>(null);

    const [nickname, setNickname] = useState('');
    const [wish, setWish] = useState('');
    const [errors, setErrors] = useState<{ nickname?: string; wish?: string }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { errorToast, showErrorToast: setErrorToast } = useErrorToast();

    useEffect(() => {
        if (!token) {
            setIsInvalid(true);
            setIsLoading(false);
            return;
        }

        getShareLinkApi(token)
            .then((res) => {
                if (!res.success || !res.data || res.data.expired || !res.data.isActive) {
                    setIsInvalid(true);
                    return;
                }
                setEventId(res.data.eventId);
                setRecipientNickname(res.data.nickname);
            })
            .catch(() => setIsInvalid(true))
            .finally(() => setIsLoading(false));
    }, [token]);

    const handleSubmit = async () => {
        const newErrors: { nickname?: string; wish?: string } = {};
        if (nickname.trim() === '') newErrors.nickname = '한 글자 이상 입력해야 해';
        if (nickname.length > 8) newErrors.nickname = '최대 8자까지 입력할 수 있어';
        if (wish.trim() === '') newErrors.wish = '소원을 입력해줘';
        if (wish.length > 300) newErrors.wish = '최대 300자까지 입력할 수 있어';
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        setErrors({});
        setIsSubmitting(true);
        try {
            await createWish({
                recipientType: 'USER',
                content: wish.trim(),
                nickname: nickname.trim(),
                shareToken: token,
                eventId,
            });
            setIsSubmitted(true);
        } catch (error: any) {
            if (axios.isAxiosError<ApiResponse<null>>(error)) {
                const serverMessage = error.response?.data?.message;
                setErrorToast(serverMessage ?? '소원을 전하지 못했어... 다시 시도해줘');
            } else {
                setErrorToast('소원을 전하지 못했어... 다시 시도해줘');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            style={{
                width: '100%',
                minHeight: '100dvh',
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(to bottom, #453967 24%, #8A688D 100%)',
            }}
        >
            <Header showTitle={false} />
            <SideMenu />
            <CityBackground />

            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {isLoading ? (
                    <p className="text-[4vw] text-white md:text-[2.5vw] lg:text-[1.2vw]">
                        불러오는 중...
                    </p>
                ) : isInvalid ? (
                    <FormCard className={CARD_WIDTH} style={CARD_BLUR_STYLE}>
                        <div className={CARD_INNER}>
                            <h2 className="text-center text-[6vw] font-bold text-[#2a2535] md:text-[3.8vw] lg:text-[1.5vw]">
                                유효하지 않은 링크야...
                            </h2>
                            <p className="text-center text-[3.2vw] text-[rgba(30,30,30,0.6)] md:text-[2vw] lg:text-[0.8vw]">
                                링크가 만료되었거나 존재하지 않아..
                            </p>
                        </div>
                    </FormCard>
                ) : isSubmitted ? (
                    <FormCard className={CARD_WIDTH} style={CARD_BLUR_STYLE}>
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
                            <GoldButton
                                onClick={() => navigate('/')}
                                className="mt-[3.2vw] h-[9.2vw] w-full rounded-[1.2vw] text-[4vw] md:mt-[2vw] md:h-[5.8vw] md:rounded-[0.75vw] md:text-[2.5vw] lg:mt-[0.8vw] lg:h-[2.3vw] lg:rounded-[0.3vw] lg:text-[1vw]"
                            >
                                메인화면으로
                            </GoldButton>
                        </div>
                    </FormCard>
                ) : (
                    <FormCard className={CARD_WIDTH} style={CARD_BLUR_STYLE}>
                        <style>{`.share-placeholder::placeholder { color: rgba(61,57,74,0.5); }`}</style>
                        <div className={CARD_INNER}>
                            <h2 className="pb-[1.3vw] text-center text-[6.5vw] font-bold leading-tight text-[#2a2535] md:pb-[0.8vw] md:text-[4vw] lg:pb-[0.5vw] lg:text-[2vw]">
                                {recipientNickname
                                    ? <><span style={{ color: RECIPIENT_COLOR }}>{recipientNickname}</span>를 위한 <br/>소원을 빌어봐...</>
                                    : '소원을 빌어봐...'
                                }
                            </h2>

                            <input
                                type="text"
                                placeholder="닉네임을 입력해줘"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                onBlur={(e) => setNickname(e.target.value.slice(0, 8))}
                                className={`${INPUT} share-placeholder`}
                            />
                            <WishFooter
                                error={errors.nickname}
                                count={nickname.length}
                                max={8}
                                maxError="최대 8자까지 입력할 수 있어"
                            />

                            <textarea
                                placeholder="소원을 입력해줘"
                                value={wish}
                                onChange={(e) => setWish(e.target.value)}
                                maxLength={300}
                                className={`${TEXTAREA} share-placeholder`}
                            />
                            <WishFooter
                                error={errors.wish}
                                count={wish.length}
                                max={300}
                                maxError="최대 300자까지 입력할 수 있어"
                            />

                            <SubmitButton
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                errorToast={errorToast}
                                label="작성했어!"
                            />
                        </div>
                    </FormCard>
                )}
            </div>
        </div>
    );
}
