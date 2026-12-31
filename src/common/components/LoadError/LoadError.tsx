import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/common/components/EmptyState';
import { friendlyError } from '@/utils/friendlyError';

export interface LoadErrorProps {
  error: unknown;
  /** Tries the failed request again. */
  onRetry: () => void;
}

/** Shown in place of content that could not be loaded, with a way to try again. */
export function LoadError({ error, onRetry }: LoadErrorProps) {
  const { t } = useTranslation();
  return (
    <EmptyState
      title={t('errors.loadFailedTitle')}
      message={friendlyError(error, t)}
      actionLabel={t('common.retry')}
      onAction={onRetry}
    />
  );
}
