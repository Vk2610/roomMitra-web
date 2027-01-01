import React, { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

export type ImageVariant = 'card' | 'detail' | 'avatar';

export interface PublicImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  variant?: ImageVariant;
  fallbackLabel?: string;
  wrapperClassName?: string;
}

export function PublicImage({
  src,
  variant: _variant = 'card',
  alt = '',
  fallbackLabel = 'Image unavailable',
  className = '',
  wrapperClassName = '',
  onLoad,
  onError,
  ...rest
}: PublicImageProps) {
  const resolvedSrc = src ? src.trim() : '';
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(() =>
    resolvedSrc ? 'loading' : 'error',
  );

  useEffect(() => {
    if (!resolvedSrc) {
      setStatus('error');
      return;
    }
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus('loaded');
    } else {
      setStatus('loading');
    }
  }, [resolvedSrc]);

  if (!resolvedSrc || status === 'error') {
    return (
      <div
        className={`rm-img-fallback ${wrapperClassName}`.trim()}
        role="img"
        aria-label={alt || fallbackLabel}
      >
        <ImageOff size={20} strokeWidth={1.75} aria-hidden="true" />
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className={`rm-img-wrap ${wrapperClassName}`.trim()}>
      {status === 'loading' && (
        <span aria-hidden="true" className="rm-skeleton rm-img-placeholder" />
      )}
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={(e) => {
          setStatus('loaded');
          onLoad?.(e);
        }}
        onError={(e) => {
          setStatus('error');
          onError?.(e);
        }}
        className={`rm-img-el ${status === 'loaded' ? 'is-ready' : 'is-loading'} ${className}`.trim()}
        {...rest}
      />
    </div>
  );
}
