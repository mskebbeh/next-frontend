// lib/errorUtils.ts
export const ensureError = (err: unknown): Error => {
  if (err instanceof Error) return err;
  if (typeof err === 'string') return new Error(err);
  return new Error('Unknown error occurred');
};

export const isNetworkError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('fetch') ||
         message.includes('network') ||
         message.includes('failed to fetch') ||
         message.includes('typeerror') ||
         message.includes('networkerror') ||
         message.includes('connection') ||
         message.includes('offline');
};

export const isServerError = (error: Error): boolean => {
  const message = error.message?.toLowerCase() || '';
  return message.includes('500') ||
         message.includes('502') ||
         message.includes('503') ||
         message.includes('internal server error') ||
         message.includes('service unavailable') ||
         message.includes('bad gateway');
};

export const getErrorMessage = (error: unknown): string => {
  const err = ensureError(error);
  return err.message || 'An unknown error occurred';
};