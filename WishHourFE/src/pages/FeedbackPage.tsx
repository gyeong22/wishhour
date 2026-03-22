import axios from 'axios';
import { useState } from 'react';
import CityBackground from '../components/common/CityBackground';
import Header from '../components/common/Header';
import SideMenu from '../components/common/SideMenu';
import FormCard from '../components/ui/FormCard';
import type { ApiResponse } from '../features/auth/types';
import apiClient from '../lib/axios';
import './FeedbackPage.css';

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
      const payload: InquiryCreateRequest = {
        content: trimmedContent,
      };

      if (trimmedEmail) {
        payload.email = trimmedEmail;
      }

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

  const handleCloseSuccessModal = () => {
    setIsSuccessModalOpen(false);
  };

  return (
    <CityBackground fixedToViewport contentClassName="flex min-h-screen flex-col">
      <Header />
      <SideMenu />

      <main className="feedback-page">
        <FormCard className="feedback-window" style={{ padding: 0 }}>
          <section className="feedback-card" aria-label="문의 및 피드백 보내기">
            <h1 className="feedback-title">문의 / 피드백 보내기</h1>

            <p className="feedback-description">
              서비스 이용 중 불편한 점이나 개선 의견이 있다면 자유롭게 남겨주세요.
              남겨주신 내용은 더 나은 서비스를 만드는 데 소중하게 반영됩니다.
            </p>

            <div className="feedback-field">
              <label
                htmlFor="feedback-content"
                className={`feedback-field-hint ${content.trim() ? 'is-hidden' : ''}`}
              >
                궁금한 점이나 불편했던 점,
                <br />
                바라는 점을 자유롭게 적어주세요.
              </label>
              <textarea
                id="feedback-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={200}
                disabled={isSubmitting}
                className="feedback-textarea"
              />
            </div>

            <div className="feedback-counter">{content.trim().length}/200</div>

            <p className="feedback-email-guide">답변이 필요한 경우 이메일을 남겨주세요.</p>

            <div className="feedback-email-row">
              <label htmlFor="feedback-email" className="feedback-email-label">
                이메일
              </label>
              <input
                id="feedback-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                placeholder="선택"
                className="feedback-input"
              />
            </div>

            {message ? (
              <p className="feedback-message is-error" aria-live="polite">
                {message}
              </p>
            ) : null}

            <div className="feedback-submit-row">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="feedback-submit"
              >
                {isSubmitting ? '전송 중...' : '완료'}
              </button>
            </div>
          </section>
        </FormCard>
      </main>

      {isSuccessModalOpen ? (
        <div className="feedback-modal-overlay" role="presentation">
          <div className="feedback-confirm-modal" role="dialog" aria-modal="true">
            <p className="feedback-confirm-message">문의 접수가 완료되었습니다.</p>
            <button
              type="button"
              className="feedback-confirm-button"
              onClick={handleCloseSuccessModal}
            >
              확인
            </button>
          </div>
        </div>
      ) : null}
    </CityBackground>
  );
}
