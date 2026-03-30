import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_ERROR_TOAST_DURATION = 3000;

export function useErrorToast(duration = DEFAULT_ERROR_TOAST_DURATION) {
  const [errorToast, setErrorToast] = useState('');
  const timerRef = useRef<number | null>(null);

  const clearErrorToast = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setErrorToast('');
  }, []);

  const showErrorToast = useCallback(
    (message: string) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      setErrorToast(message);
      timerRef.current = window.setTimeout(() => {
        setErrorToast('');
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );

  useEffect(() => clearErrorToast, [clearErrorToast]);

  return {
    errorToast,
    showErrorToast,
    clearErrorToast,
  };
}
