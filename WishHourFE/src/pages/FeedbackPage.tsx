import axios from 'axios';
import { useState } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import GoldButton from '../components/ui/GoldButton';
import SubmitButton from '../components/ui/SubmitButton';
import type { ApiResponse } from '../features/auth/types';
import apiClient from '../lib/axios';

type InquiryCreateRequest = {
  content: string;
  email?: string;
};

type InquiryCreateResponse = {
  inquiryId: number;
  content: string;
  status: 'PENDING' | 'ANSWERED';
  createdAt: string;
};

function extractErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

// ============================================
// ✏️ 크기 조절 — 여기서 수정하세요
// 비율 기준: 데스크톱(lg) → 태블릿(md ×1.7) → 모바일(×2.84)
// ============================================

/** 카드 최대 너비 */
const CARD_MAX_W = 'w-full max-w-[83vw] md:max-w-[50vw] lg:max-w-[26vw]';
/** 카드 내부 패딩 */
const CARD_PADDING = 'px-[4.7vw] py-[6.3vw] md:px-[2.8vw] md:py-[3.8vw] lg:px-[1.67vw] lg:py-[2.22vw]';

/** 제목 텍스트 크기 */
const TEXT_TITLE = 'text-[6vw] md:text-[3.6vw] lg:text-[2vw]';
/** 본문 안내 텍스트 크기 */
const TEXT_BODY = 'text-[3.3vw] md:text-[2.1vw] lg:text-[0.9vw]';
/** 소제목(레이블) 텍스트 크기 */
const TEXT_LABEL = 'text-[3.3vw] md:text-[2.1vw] lg:text-[0.9vw]';
/** 카운터 텍스트 크기 */
const TEXT_COUNTER = 'text-[2.8vw] md:text-[1.7vw] lg:text-[0.8vw]';
/** 에러 메시지 텍스트 크기 */
const TEXT_ERROR = 'text-[2.8vw] md:text-[1.7vw] lg:text-[0.8vw]';

/** 텍스트에어리어 높이 */
const TEXTAREA_H = 'min-h-[36vw] md:min-h-[22vw] lg:min-h-[9vw]';
/** 이메일 인풋 높이 */
const INPUT_H = 'h-[10vw] md:h-[5.8vw] lg:h-[2.9vw]';
/** 확인/완료 버튼 크기 */
const BTN_CLASS =
  'h-[9.2vw] w-[23vw] rounded-[1.2vw] text-[4vw] ' +
  'md:h-[5.8vw] md:w-[14.5vw] md:rounded-[0.75vw] md:text-[1.4vw] ' +
  'lg:h-[2.5vw] lg:w-[6vw] lg:rounded-[0.3vw] lg:text-[1.1vw]';

/** 공통 입력 필드 스타일 (테두리·배경·포커스) */
const FIELD_BASE =
  'rounded-[2vw] border-[0.5vw] border-white/80 bg-[rgba(243,240,247,0.52)] text-[#362f4f] outline-none ' +
  'placeholder:text-[#978ea3] focus:border-[#f0d09e] ' +
  'md:rounded-[1.2vw] md:border-[0.3vw] ' +
  'lg:rounded-[0.5vw] lg:border-[0.15vw]';

/** 힌트 레이블 스타일 (textarea 뒤에 깔리는 placeholder 역할) */
const HINT_BASE =
  `block ${TEXTAREA_H} rounded-[2vw] border-[0.5vw] border-white/80 ` +
  `bg-[rgba(243,240,247,0.58)] p-[3.5vw] ${TEXT_LABEL} font-semibold leading-[1.04] ` +
  `md:rounded-[1.2vw] md:border-[0.3vw] md:p-[2vw] ` +
  `lg:rounded-[0.5vw] lg:border-[0.15vw] lg:p-[0.9vw]`;

/** 텍스트에어리어 스타일 (힌트 위에 겹침) */
const TEXTAREA_CLASS =
  `block ${TEXTAREA_H} -mt-[36vw] md:-mt-[22vw] lg:-mt-[9vw] ` +
  `w-full resize-none bg-transparent p-[3.5vw] leading-[1.2] ` +
  `md:p-[2vw] lg:p-[0.9vw] ` +
  `${TEXT_LABEL} ` +
  FIELD_BASE;

/** 성공 모달 패널 스타일 */
const MODAL_PANEL =
  'flex w-full max-w-[83vw] flex-col items-center gap-[4.5vw] shadow-xl ' +
  'rounded-[1.5vw] border-[0.3vw] border-[rgba(104,97,125,0.78)] bg-[rgba(232,231,234,0.98)] ' +
  'px-[6vw] pb-[4.5vw] pt-[7vw] ' +
  'md:max-w-[50vw] md:gap-[2.7vw] md:rounded-[0.9vw] md:border-[0.18vw] md:px-[3.6vw] md:pb-[2.7vw] md:pt-[4.2vw] ' +
  'lg:max-w-[22vw] lg:gap-[1.25vw] lg:rounded-[0.42vw] lg:border-[0.083vw] lg:px-[1.67vw] lg:pb-[1.25vw] lg:pt-[1.95vw]';

// ============================================
// FeedbackPage
// ============================================
export default function FeedbackPage() {
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const handleSubmit = async () => {
    const trimmedContent = content.trim();
    const trimmedEmail = email.trim();

    if (!trimmedContent) {
      setMessage('문의 내용을 입력해 주세요.');
      return;
    }

    if (trimmedContent.length > 200) {
      setMessage('문의 내용은 200자 이하로 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const payload: InquiryCreateRequest = { content: trimmedContent };
      if (trimmedEmail) payload.email = trimmedEmail;

      const response = await apiClient.post<ApiResponse<InquiryCreateResponse | null>>(
        '/api/v1/support/inquiries',
        payload
      );

      if (!response.data.success) {
        setMessage(response.data.message ?? '문의 전송에 실패했습니다.');
        return;
      }

      setContent('');
      setEmail('');
      setMessage('');
      setIsSuccessModalOpen(true);
    } catch (error) {
      setMessage(extractErrorMessage(error, '문의 전송에 실패했습니다.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col pb-[12.22vw]">
    <CityBackground fixedToViewport contentClassName="flex min-h-dvh flex-col pb-[12.22vw]">
      <Header />
      <SideMenu />

      <main className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center px-[4.7vw] pt-[calc(5vh+17vw)] md:px-[2.8vw] md:pt-[calc(5vh+10vw)] lg:px-[1.67vw] lg:pt-[calc(5vh+6vw)]">
        <FormCard className={`${CARD_MAX_W} border border-white/70 bg-white/55`} style={{ padding: 0 }}>
          <section aria-label="문의 및 피드백 보내기" className={`flex flex-col items-center ${CARD_PADDING}`}>

            {/* 제목 */}
            <h1 className={`m-0 text-center font-semibold tracking-tight text-[#362f4f] ${TEXT_TITLE}`}>
              문의 / 피드백 보내기
            </h1>

            {/* 안내 문구 */}
            <p className={`mt-[3.0vw] text-center leading-snug text-[#362f4f] md:mt-[2.1vw] lg:mt-[0.9vw] ${TEXT_BODY}`}>
              서비스 이용 중 불편한 점이나 개선 의견이 있다면 자유롭게 남겨주세요.
              남겨주신 내용은 더 나은 서비스를 만드는 데 소중하게 반영됩니다.
            </p>

            {/* 텍스트에어리어 + 힌트 오버레이 */}
            <div className="mt-[3.5vw] w-full md:mt-[2.1vw] lg:mt-[0.95vw]">
              {/* 힌트 — 내용 없을 때만 텍스트 표시, textarea 뒤에 깔림 */}
              <label
                htmlFor="feedback-content"
                className={`${HINT_BASE} ${content.trim() ? 'text-transparent' : 'text-[#958ca0]'}`}
              >
                궁금한 점이나 불편했던 점,<br />바라는 점을 자유롭게 적어주세요.
              </label>

              {/* textarea — 힌트 위에 겹쳐서 투명 배경으로 힌트가 비침 */}
              <textarea
                id="feedback-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={200}
                disabled={isSubmitting}
                className={TEXTAREA_CLASS}
              />
            </div>

            {/* 글자 수 카운터 */}
            <div className={`mt-[2vw] w-full text-right text-[#362f4f] md:mt-[2.1vw] lg:mt-[0.5vw] ${TEXT_COUNTER}`}>
              {content.trim().length}/200
            </div>

            {/* 이메일 안내 */}
            <p className={`mt-[3.5vw] text-center leading-snug text-[#362f4f] md:mt-[2.1vw] lg:mt-[0.9vw] ${TEXT_BODY}`}>
              답변이 필요한 경우 이메일을 남겨주세요.
            </p>

            {/* 이메일 입력 행 */}
            <div className="mt-[3vw] flex w-full items-center gap-[3vw] md:mt-[1.8vw] md:gap-[1.8vw] lg:mt-[0.75vw] lg:gap-[0.75vw]">
              <label
                htmlFor="feedback-email"
                className={`shrink-0 font-semibold text-[#362f4f] ${TEXT_LABEL}`}
              >
                이메일
              </label>
              <input
                id="feedback-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                placeholder="선택"
                className={`${INPUT_H} w-full px-[4vw] md:px-[2.4vw] lg:px-[1vw] ${TEXT_LABEL} ${FIELD_BASE}`}
              />
            </div>

            {/* 에러/안내 메시지 — 항상 공간 확보 */}
            <p
              className={`mt-[3.5vw] text-center text-[#8b2f43] md:mt-[2.1vw] lg:mt-[0.9vw] ${TEXT_ERROR} ${message ? 'visible' : 'invisible'}`}
              aria-live="polite"
            >
              {message || '\u00A0'}
            </p>

            {/* 제출 버튼 */}
            <SubmitButton
              onClick={() => void handleSubmit()}
              disabled={isSubmitting}
              label="완료"
              className={BTN_CLASS}
              wrapperClassName="relative mt-[4vw] md:mt-[2.4vw] lg:mt-[1vw]"
            />
          </section>
        </FormCard>
      </main>

      {/* 성공 모달 */}
      {isSuccessModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(48,41,68,0.42)] p-[4.7vw] md:p-[2.8vw] lg:p-[1.67vw]"
          role="presentation"
        >
          <div className={MODAL_PANEL} role="dialog" aria-modal="true">
            <p className={`m-0 text-center text-[#4a4666] ${TEXT_TITLE}`}>
              문의 접수가 완료되었습니다.
            </p>
            <GoldButton
              onClick={() => setIsSuccessModalOpen(false)}
              className={BTN_CLASS}
            >
              확인
            </GoldButton>
          </div>
        </div>
      )}
    </CityBackground>
  );
}
