import ModalCard, {
  MODAL_BTN,
  MODAL_CONFIRM_CONTENT,
  MODAL_CONFIRM_MSG,
} from '../../../components/common/Modal';

type WishConfirmModalProps = {
  open: boolean;
  message: string;
  onClose: () => void;
  zIndex?: number;
};

export default function WishConfirmModal({
  open,
  message,
  onClose,
  zIndex,
}: WishConfirmModalProps) {
  return (
    <ModalCard open={open} onClose={onClose} zIndex={zIndex}>
      <div className={MODAL_CONFIRM_CONTENT}>
        <p className={MODAL_CONFIRM_MSG}>{message}</p>
        <button type="button" className={MODAL_BTN} onClick={onClose}>
          확인
        </button>
      </div>
    </ModalCard>
  );
}
