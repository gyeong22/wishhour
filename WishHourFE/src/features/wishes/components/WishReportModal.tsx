import ModalCard, {
  MODAL_ACTIONS,
  MODAL_BTN,
  MODAL_BTN_SECONDARY,
  MODAL_DESC,
  MODAL_ERROR,
  MODAL_HELP,
  MODAL_LABEL,
  MODAL_PADDING,
  MODAL_SELECT,
  MODAL_TEXTAREA,
  MODAL_TITLE,
} from '../../../components/common/Modal';
import { REPORT_REASON_OPTIONS } from '../constants/reportReasons';
import type { ReportReasonType } from '../../users/api';

type WishReportModalProps = {
  open: boolean;
  isUserWish: boolean;
  selectedReason: ReportReasonType | '';
  detailReason: string;
  reportMessage: string;
  isSubmittingReport: boolean;
  onClose: () => void;
  onReasonChange: (value: ReportReasonType | '') => void;
  onDetailReasonChange: (value: string) => void;
  onSubmit: () => void | Promise<void>;
  titleId: string;
  zIndex?: number;
};

export default function WishReportModal({
  open,
  isUserWish,
  selectedReason,
  detailReason,
  reportMessage,
  isSubmittingReport,
  onClose,
  onReasonChange,
  onDetailReasonChange,
  onSubmit,
  titleId,
  zIndex,
}: WishReportModalProps) {
  const detailReasonLength = detailReason.trim().length;

  return (
    <ModalCard open={open} onClose={onClose} cardClassName={MODAL_PADDING} zIndex={zIndex}>
      <h2 id={titleId} className={MODAL_TITLE}>소원 신고하기</h2>
      <p className={MODAL_DESC}>
        더 나은 소원 공간을 위해 신고 사유를 선택해 주세요.
        <br />
        신고가 접수되면 운영 정책에 따라 순차적으로 검토됩니다.
        <br />
        {isUserWish && (
          <>
            신고가 접수된 소원은 목록에서 바로 숨김 처리됩니다.
            <br />
          </>
        )}
        기타 사유를 선택한 경우에는 상세 내용을 입력해 주세요.
      </p>

      <label className={MODAL_LABEL} htmlFor={`${titleId}-reason`}>신고 사유 선택</label>
      <select
        id={`${titleId}-reason`}
        className={MODAL_SELECT}
        value={selectedReason}
        onChange={(event) => onReasonChange(event.target.value as ReportReasonType | '')}
        disabled={isSubmittingReport}
      >
        <option value="">신고 사유를 선택해 주세요.</option>
        {REPORT_REASON_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {selectedReason === 'OTHER' && (
        <>
          <label className={MODAL_LABEL} htmlFor={`${titleId}-detail`}>상세 신고 사유</label>
          <textarea
            id={`${titleId}-detail`}
            className={MODAL_TEXTAREA}
            value={detailReason}
            onChange={(event) => onDetailReasonChange(event.target.value)}
            maxLength={200}
            placeholder="상세 신고 사유를 입력해 주세요."
            disabled={isSubmittingReport}
          />
          <p className={MODAL_HELP}>{detailReasonLength}/200</p>
        </>
      )}

      <p className={`${MODAL_ERROR} ${reportMessage ? 'visible' : 'invisible'}`}>
        {reportMessage || '\u00A0'}
      </p>

      <div className={MODAL_ACTIONS}>
        <button
          type="button"
          className={MODAL_BTN_SECONDARY}
          onClick={onClose}
          disabled={isSubmittingReport}
        >
          취소
        </button>
        <button
          type="button"
          className={MODAL_BTN}
          onClick={() => void onSubmit()}
          disabled={isSubmittingReport}
        >
          {isSubmittingReport ? '접수 중...' : '신고하기'}
        </button>
      </div>
    </ModalCard>
  );
}
