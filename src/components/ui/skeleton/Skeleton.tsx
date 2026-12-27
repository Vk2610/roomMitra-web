import React from 'react';

type SizeValue = number | string;

function toCssSize(val?: SizeValue): string | undefined {
  if (val === undefined) return undefined;
  return typeof val === 'number' ? `${val}px` : val;
}

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  width?: SizeValue;
  height?: SizeValue;
  radius?: SizeValue;
  circle?: boolean;
}

/**
 * Base decorative skeleton primitive.
 * Always aria-hidden so screen readers never announce placeholder geometry.
 */
export function Skeleton({
  width,
  height,
  radius,
  circle = false,
  className = '',
  style,
  ...rest
}: SkeletonProps) {
  const mergedStyle: React.CSSProperties = {
    width: toCssSize(width),
    height: toCssSize(height),
    borderRadius: circle ? '9999px' : toCssSize(radius),
    ...style,
  };

  return (
    <span
      aria-hidden="true"
      className={`rm-skeleton${circle ? ' rm-skeleton-circle' : ''}${className ? ` ${className}` : ''}`}
      style={mergedStyle}
      {...rest}
    />
  );
}

export interface SkeletonTextProps {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: string;
  width?: SizeValue;
  className?: string;
}

export function SkeletonText({
  lines = 2,
  lineHeight = 13,
  gap = 8,
  lastLineWidth = '66%',
  width = '100%',
  className = '',
}: SkeletonTextProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex flex-col${className ? ` ${className}` : ''}`}
      style={{ gap: `${gap}px`, width: toCssSize(width) }}
    >
      {Array.from({ length: Math.max(1, lines) }).map((_, idx) => {
        const isLast = lines > 1 && idx === lines - 1;
        return (
          <Skeleton
            key={idx}
            height={lineHeight}
            width={isLast ? lastLineWidth : '100%'}
            radius={5}
          />
        );
      })}
    </div>
  );
}

export interface SkeletonHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'title';
  width?: SizeValue;
  className?: string;
}

const HEADING_HEIGHTS: Record<NonNullable<SkeletonHeadingProps['as']>, number> = {
  h1: 30,
  h2: 24,
  h3: 18,
  title: 20,
};

export function SkeletonHeading({
  as = 'h2',
  width = '58%',
  className = '',
}: SkeletonHeadingProps) {
  return (
    <Skeleton
      width={width}
      height={HEADING_HEIGHTS[as]}
      radius={7}
      className={className}
    />
  );
}

export interface SkeletonAvatarProps {
  size?: number;
  shape?: 'circle' | 'rounded';
  className?: string;
}

export function SkeletonAvatar({
  size = 44,
  shape = 'circle',
  className = '',
}: SkeletonAvatarProps) {
  return (
    <Skeleton
      width={size}
      height={size}
      circle={shape === 'circle'}
      radius={shape === 'rounded' ? 8 : undefined}
      className={`shrink-0 ${className}`.trim()}
    />
  );
}

export interface SkeletonImageProps {
  aspectRatio?: string;
  height?: SizeValue;
  width?: SizeValue;
  radius?: SizeValue;
  className?: string;
}

export function SkeletonImage({
  aspectRatio = '1.5',
  height,
  width = '100%',
  radius = 10,
  className = '',
}: SkeletonImageProps) {
  return (
    <Skeleton
      width={width}
      height={height}
      radius={radius}
      className={`rm-skeleton-media${className ? ` ${className}` : ''}`}
      style={height !== undefined ? undefined : { aspectRatio }}
    />
  );
}

export interface SkeletonButtonProps {
  width?: SizeValue;
  height?: number;
  radius?: number;
  className?: string;
}

export function SkeletonButton({
  width = 120,
  height = 42,
  radius = 8,
  className = '',
}: SkeletonButtonProps) {
  return (
    <Skeleton
      width={width}
      height={height}
      radius={radius}
      className={`shrink-0 ${className}`.trim()}
    />
  );
}
