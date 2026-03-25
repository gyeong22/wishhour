import axios from 'axios';
import type { ApiResponse } from '../../auth/types';

export function formatWishDateTime(value?: string | null) {
  if (!value) return '-';

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  const formatted = parsed.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const match = formatted.match(/^(.+?\.)\s+(\d{2}:\d{2})$/);

  if (!match) return formatted;

  const [, datePart, timePart] = match;
  return `${datePart.replace(/\. /g, '.')} ${timePart}`;
}

export function extractWishErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
}

export function downloadWishBlob(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(objectUrl);
}
