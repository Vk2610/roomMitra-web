import { AlertCircle, RefreshCw } from 'lucide-react';
import React from 'react';

export interface SrOnlyLoadingProps {
  label: string;
}

export function SrOnlyLoading({ label }: SrOnlyLoadingProps) {
  return (
    <span role="status" aria-live="polite" className="rm-sr-only">
      {label}
    </span>
  );
}

export interface RefetchBannerProps {
  visible: boolean;
  label?: string;
  className?: string;
}

/**
 * Subtle non-shifting background refetch indicator shown above existing visible content.
 */
export function RefetchBanner({
  visible,
  label = 'Updating…',
  className = '',
}: RefetchBannerProps) {
  if (!visible) return null;
  return (
    <div
      className={`rm-refetch-wrap ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className="rm-skeleton-bar-track" aria-hidden="true" />
      <span className="shrink-0">{label}</span>
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Could not load content',
  message = 'Something went wrong while fetching data. Please check your connection and try again.',
  onRetry,
  retryLabel = 'Try again',
  compact = false,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`rm-skel-error${compact ? ' rm-skel-error-compact' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <div className="rm-skel-error-title">
        <AlertCircle size={17} aria-hidden="true" />
        <span>{title}</span>
      </div>
      <p className="rm-skel-error-msg">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="rm-skel-retry-btn">
          <RefreshCw size={15} aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
