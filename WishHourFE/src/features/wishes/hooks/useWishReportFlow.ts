import { useCallback, useEffect, useState } from 'react';
import { reportWishApi, type ReportReasonType } from '../../users/api';
import { extractWishErrorMessage } from '../utils/wishDetail';

type UseWishReportFlowParams = {
  wishId: number | null;
};

export function useWishReportFlow({ wishId }: UseWishReportFlowParams) {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isReportCompleteOpen, setIsReportCompleteOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<ReportReasonType | ''>('');
  const [detailReason, setDetailReason] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const resetReportFlow = useCallback(() => {
    setIsReportModalOpen(false);
    setIsReportCompleteOpen(false);
    setSelectedReason('');
    setDetailReason('');
    setReportMessage('');
    setIsSubmittingReport(false);
  }, []);

  useEffect(() => {
    resetReportFlow();
  }, [wishId, resetReportFlow]);

  const openReportModal = useCallback(() => {
    setReportMessage('');
    setIsReportModalOpen(true);
  }, []);

  const closeReportModal = useCallback(() => {
    if (isSubmittingReport) return;

    setIsReportModalOpen(false);
    setSelectedReason('');
    setDetailReason('');
    setReportMessage('');
  }, [isSubmittingReport]);

  const closeReportCompleteModal = useCallback(() => {
    setIsReportCompleteOpen(false);
  }, []);

  const submitReport = useCallback(async () => {
    if (!wishId) {
      setReportMessage('신고할 소원 정보를 확인할 수 없습니다.');
      return;
    }

    if (!selectedReason) {
      setReportMessage('신고 사유를 선택해 주세요.');
      return;
    }

    const trimmedDetailReason = detailReason.trim();

    if (selectedReason === 'OTHER' && !trimmedDetailReason) {
      setReportMessage('기타 사유를 선택한 경우 상세 내용을 입력해 주세요.');
      return;
    }

    if (trimmedDetailReason.length > 200) {
      setReportMessage('상세 신고 사유는 200자 이하로 입력해 주세요.');
      return;
    }

    setIsSubmittingReport(true);
    setReportMessage('');

    try {
      const result = await reportWishApi(wishId, {
        reasonType: selectedReason,
        detailReason: selectedReason === 'OTHER' ? trimmedDetailReason : null,
      });

      if (!result.success) {
        setReportMessage(result.message ?? '신고를 접수하지 못했습니다.');
        return;
      }

      setIsReportModalOpen(false);
      setSelectedReason('');
      setDetailReason('');
      setIsReportCompleteOpen(true);
    } catch (error) {
      setReportMessage(extractWishErrorMessage(error, '신고를 접수하지 못했습니다.'));
    } finally {
      setIsSubmittingReport(false);
    }
  }, [detailReason, selectedReason, wishId]);

  return {
    isReportModalOpen,
    isReportCompleteOpen,
    selectedReason,
    detailReason,
    reportMessage,
    isSubmittingReport,
    setSelectedReason,
    setDetailReason,
    openReportModal,
    closeReportModal,
    closeReportCompleteModal,
    submitReport,
    resetReportFlow,
  };
}
