import React from 'react';
import {
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonHeading,
  SkeletonImage,
  SkeletonText,
} from './Skeleton';
import { SrOnlyLoading } from './AsyncStates';

export type SkeletonCardVariant =
  | 'room-discovery'
  | 'room-compact'
  | 'room-standard'
  | 'room-recent'
  | 'mess'
  | 'hero-showcase';

export interface SkeletonCardProps {
  variant?: SkeletonCardVariant;
  className?: string;
}

export function SkeletonCard({
  variant = 'room-discovery',
  className = '',
}: SkeletonCardProps) {
  if (variant === 'hero-showcase') {
    return (
      <div
        aria-hidden="true"
        className={`rm-visual-main pointer-events-none ${className}`.trim()}
      >
        <div className="rm-visual-photo">
          <SkeletonImage aspectRatio="1.52" radius={0} />
        </div>
        <div className="rm-visual-caption">
          <div className="flex-1 min-w-0 space-y-2">
            <Skeleton width="68%" height={15} radius={5} />
            <Skeleton width="48%" height={12} radius={5} />
          </div>
          <div className="shrink-0 space-y-2 flex flex-col items-end">
            <Skeleton width={76} height={15} radius={5} />
            <Skeleton width={48} height={12} radius={5} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'room-recent') {
    return (
      <div aria-hidden="true" className={`rm-skel-recent ${className}`.trim()}>
        <SkeletonImage aspectRatio="1" radius={10} />
        <div className="space-y-2 min-w-0 pt-0.5">
          <Skeleton width="58%" height={11} radius={4} />
          <Skeleton width="88%" height={15} radius={5} />
          <Skeleton width="64%" height={12} radius={4} />
          <Skeleton width="42%" height={16} radius={5} className="mt-1" />
        </div>
      </div>
    );
  }

  if (variant === 'room-compact') {
    return (
      <div aria-hidden="true" className={`stay rm-skel-card ${className}`.trim()}>
        <SkeletonImage aspectRatio="1.5" radius={10} className="mb-1" />
        <div className="rm-skel-card-row">
          <Skeleton width="62%" height={16} radius={5} />
          <Skeleton width={42} height={14} radius={4} />
        </div>
        <Skeleton width="72%" height={12} radius={4} />
        <Skeleton width="48%" height={17} radius={5} />
      </div>
    );
  }

  if (variant === 'room-standard') {
    return (
      <div
        aria-hidden="true"
        className={`rm-skel-standard-card ${className}`.trim()}
      >
        <SkeletonImage aspectRatio="16/10" radius={0} className="min-h-[200px]" />
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-2">
              <Skeleton width="76%" height={16} radius={5} />
              <Skeleton width="56%" height={13} radius={4} />
            </div>
            <div className="shrink-0 flex flex-col items-end space-y-1.5">
              <Skeleton width={76} height={18} radius={5} />
              <Skeleton width={64} height={11} radius={4} />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-100">
            <Skeleton width={56} height={24} radius={9999} />
            <Skeleton width={72} height={24} radius={9999} />
            <Skeleton width={64} height={24} radius={9999} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'mess') {
    return (
      <div aria-hidden="true" className={`stay meal rm-skel-card ${className}`.trim()}>
        <SkeletonImage aspectRatio="1.5" radius={10} className="mb-1" />
        <div className="rm-skel-card-row">
          <Skeleton width="66%" height={17} radius={5} />
          <Skeleton width={62} height={14} radius={4} />
        </div>
        <Skeleton width="58%" height={13} radius={4} />
        <Skeleton width="78%" height={13} radius={4} />
        <Skeleton width="90%" height={13} radius={4} />
        <div className="rm-skel-mess-rates">
          <div className="space-y-1.5 flex-1">
            <Skeleton width={58} height={11} radius={4} />
            <Skeleton width={82} height={16} radius={5} />
          </div>
          <div className="space-y-1.5 flex-1">
            <Skeleton width={66} height={11} radius={4} />
            <Skeleton width={88} height={16} radius={5} />
          </div>
        </div>
        <Skeleton width="60%" height={12} radius={4} />
      </div>
    );
  }

  // Default: 'room-discovery'
  return (
    <div aria-hidden="true" className={`stay rm-skel-card ${className}`.trim()}>
      <SkeletonImage aspectRatio="1.5" radius={10} className="mb-1" />
      <div className="rm-skel-card-row">
        <Skeleton width="68%" height={17} radius={5} />
        <Skeleton width={58} height={14} radius={4} />
      </div>
      <Skeleton width="62%" height={13} radius={4} />
      <Skeleton width="82%" height={13} radius={4} />
      <Skeleton width="74%" height={12} radius={4} />
      <div className="rm-skel-card-row mt-0.5">
        <Skeleton width="46%" height={18} radius={5} />
        <Skeleton width={68} height={14} radius={4} />
      </div>
    </div>
  );
}

export type SkeletonListVariant =
  | 'area-row'
  | 'conversation'
  | 'message-thread'
  | 'notification'
  | 'visit-row'
  | 'city-row'
  | 'map-item'
  | 'review'
  | 'simple';

export interface SkeletonListProps {
  variant?: SkeletonListVariant;
  count?: number;
  className?: string;
}

export function SkeletonList({
  variant = 'simple',
  count = 4,
  className = '',
}: SkeletonListProps) {
  const items = Array.from({ length: count });

  if (variant === 'message-thread') {
    const pattern = [
      { mine: false, w: '56%', h: 46 },
      { mine: true, w: '48%', h: 42 },
      { mine: false, w: '68%', h: 62 },
      { mine: true, w: '42%', h: 42 },
      { mine: false, w: '52%', h: 46 },
    ];
    return (
      <div aria-hidden="true" className={`flex flex-col gap-4 ${className}`.trim()}>
        {pattern.slice(0, count).map((b, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${b.mine ? 'items-end' : 'items-start'}`}
          >
            <Skeleton width={b.w} height={b.h} radius={10} />
            <Skeleton width={46} height={10} radius={4} className="mt-1.5" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={className}>
      {items.map((_, idx) => {
        if (variant === 'conversation') {
          return (
            <div
              key={idx}
              className="flex items-center gap-3 px-3 py-4 border-b border-[#e3e6e5]"
            >
              <SkeletonAvatar size={40} shape="circle" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton width="52%" height={14} radius={5} />
                  <Skeleton width={38} height={11} radius={4} />
                </div>
                <Skeleton width="72%" height={12} radius={4} />
                <Skeleton width="84%" height={12} radius={4} />
              </div>
            </div>
          );
        }

        if (variant === 'notification') {
          return (
            <div key={idx} className="alert-row">
              <div className="flex items-center justify-between gap-2">
                <Skeleton width={110} height={13} radius={4} />
                <Skeleton width={56} height={11} radius={4} />
              </div>
              <Skeleton width="60%" height={16} radius={5} />
              <SkeletonText lines={2} lineHeight={13} gap={6} lastLineWidth="78%" />
              <div className="flex items-center gap-2 pt-1">
                <SkeletonButton width={112} height={34} radius={8} />
                <SkeletonButton width={92} height={34} radius={8} />
              </div>
            </div>
          );
        }

        if (variant === 'visit-row') {
          return (
            <div key={idx} className="visit-row space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Skeleton width={96} height={22} radius={8} />
                <Skeleton width={40} height={13} radius={4} />
              </div>
              <Skeleton width="64%" height={17} radius={5} />
              <Skeleton width="48%" height={13} radius={4} />
            </div>
          );
        }

        if (variant === 'area-row') {
          return (
            <div key={idx} className="py-3 border-b border-gray-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Skeleton width="46%" height={15} radius={5} />
                <Skeleton width={28} height={12} radius={4} />
              </div>
              <Skeleton width="72%" height={12} radius={4} />
            </div>
          );
        }

        if (variant === 'city-row') {
          return (
            <div
              key={idx}
              className="w-full p-4 rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] flex items-center justify-between gap-3"
            >
              <Skeleton width="38%" height={15} radius={5} />
              <Skeleton width="32%" height={12} radius={4} />
            </div>
          );
        }

        if (variant === 'map-item') {
          return (
            <div
              key={idx}
              className="flex items-center gap-4 px-5 py-4 border-b border-[#e3e6e5] shrink-0"
            >
              <Skeleton
                width={86}
                height={66}
                radius={8}
                className="shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton width="52%" height={18} radius={6} />
                  <Skeleton width={38} height={12} radius={4} />
                </div>
                <Skeleton width="78%" height={14} radius={5} />
                <div className="flex items-center justify-between gap-2">
                  <Skeleton width="42%" height={12} radius={4} />
                  <Skeleton width={68} height={14} radius={5} />
                </div>
              </div>
            </div>
          );
        }

        if (variant === 'review') {
          return (
            <div
              key={idx}
              className="p-3 rounded-lg bg-[#f7f8f8] border border-[#e3e6e5] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Skeleton width="36%" height={14} radius={5} />
                <Skeleton width={40} height={13} radius={4} />
              </div>
              <SkeletonText lines={2} lineHeight={12} gap={6} lastLineWidth="68%" />
            </div>
          );
        }

        return (
          <div key={idx} className="py-3 border-b border-[#e3e6e5] space-y-2">
            <Skeleton width="55%" height={15} radius={5} />
            <Skeleton width="80%" height={12} radius={4} />
          </div>
        );
      })}
    </div>
  );
}

export interface SkeletonProfileProps {
  showContent?: boolean;
  className?: string;
}

export function SkeletonProfile({
  showContent = true,
  className = '',
}: SkeletonProfileProps) {
  return (
    <div
      className={`market-width account-layout ${className}`.trim()}
      aria-busy="true"
    >
      <SrOnlyLoading label="Loading your profile" />
      <div className="profile-panel" aria-hidden="true">
        <div className="identity">
          <div className="flex items-center gap-4">
            <SkeletonAvatar size={54} shape="rounded" />
            <div className="flex-1 min-w-0 space-y-2">
              <Skeleton width="68%" height={20} radius={6} />
              <Skeleton width="82%" height={13} radius={4} />
            </div>
          </div>
          <div className="account-actions gap-3 pt-2">
            <Skeleton width="100%" height={38} radius={6} />
            <Skeleton width="100%" height={38} radius={6} />
            <Skeleton width="100%" height={38} radius={6} />
          </div>
        </div>
        <div className="line-tabs">
          <Skeleton width={76} height={18} radius={5} className="my-auto" />
          <Skeleton width={88} height={18} radius={5} className="my-auto" />
          <Skeleton width={92} height={18} radius={5} className="my-auto" />
        </div>
      </div>
      {showContent && (
        <div className="account-content" aria-hidden="true">
          <SkeletonList variant="visit-row" count={3} />
        </div>
      )}
    </div>
  );
}

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
  className?: string;
}

export function SkeletonTable({
  rows = 4,
  columns = 2,
  showHeader = true,
  className = '',
}: SkeletonTableProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full space-y-3 ${className}`.trim()}
    >
      {showHeader && (
        <div
          className="grid gap-4 pb-2 border-b border-[#e3e6e5]"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, cIdx) => (
            <Skeleton
              key={cIdx}
              width={cIdx === columns - 1 ? '44%' : '52%'}
              height={12}
              radius={4}
              className={cIdx === columns - 1 ? 'ml-auto' : ''}
            />
          ))}
        </div>
      )}
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid gap-4 py-1"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, cIdx) => (
            <Skeleton
              key={cIdx}
              width={cIdx === columns - 1 ? '38%' : `${62 - (rIdx % 2) * 12}%`}
              height={14}
              radius={5}
              className={cIdx === columns - 1 ? 'ml-auto' : ''}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export interface SkeletonFormProps {
  fields?: number;
  showSubmit?: boolean;
  className?: string;
}

export function SkeletonForm({
  fields = 3,
  showSubmit = true,
  className = '',
}: SkeletonFormProps) {
  return (
    <div
      aria-hidden="true"
      className={`space-y-4 w-full ${className}`.trim()}
    >
      {Array.from({ length: fields }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <Skeleton width={idx % 2 === 0 ? '34%' : '42%'} height={13} radius={4} />
          <Skeleton width="100%" height={44} radius={8} />
        </div>
      ))}
      {showSubmit && <SkeletonButton width="100%" height={44} radius={8} />}
    </div>
  );
}

export type SkeletonPageVariant =
  | 'home'
  | 'results'
  | 'mess'
  | 'detail'
  | 'map'
  | 'wishlist'
  | 'profile'
  | 'inbox'
  | 'notifications'
  | 'search';

export interface SkeletonPageProps {
  variant: SkeletonPageVariant;
  message?: string;
  className?: string;
}

export function SkeletonPage({
  variant,
  message,
  className = '',
}: SkeletonPageProps) {
  if (variant === 'home') {
    return (
      <div className={className} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading rooms near your location'} />
        <section aria-hidden="true">
          <div className="section-line">
            <SkeletonHeading as="h2" width={190} />
            <Skeleton width={68} height={18} radius={5} />
          </div>
          <Skeleton width={220} height={13} radius={4} className="mt-2" />
          <div className="photo-rail no-scrollbar">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} variant="room-compact" />
            ))}
          </div>
        </section>
        <section aria-hidden="true">
          <div className="section-line">
            <SkeletonHeading as="h2" width={200} />
            <Skeleton width={64} height={18} radius={5} />
          </div>
          <div className="property-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} variant="room-discovery" />
            ))}
          </div>
        </section>
        <section aria-hidden="true">
          <div className="section-line">
            <SkeletonHeading as="h2" width={170} />
            <Skeleton width={82} height={14} radius={4} />
          </div>
          <div className="property-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} variant="room-recent" />
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (variant === 'results') {
    return (
      <div className={`property-grid ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading search results'} />
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} variant="room-discovery" />
        ))}
      </div>
    );
  }

  if (variant === 'mess') {
    return (
      <div className={`property-grid ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading mess and tiffin listings'} />
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} variant="mess" />
        ))}
      </div>
    );
  }

  if (variant === 'wishlist') {
    return (
      <div className={`property-grid mt-6 ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading saved wishlist'} />
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} variant="room-discovery" />
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className={`workspace room-detail ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading room details'} />
        <div className="market-width" aria-hidden="true">
          <div className="detail-actions">
            <SkeletonButton width={76} height={38} />
            <div className="flex items-center gap-2">
              <SkeletonButton width={110} height={38} />
              <SkeletonButton width={84} height={38} />
            </div>
          </div>
          <div className="property-title space-y-2.5">
            <SkeletonHeading as="h1" width="62%" />
            <Skeleton width="38%" height={14} radius={5} />
          </div>
          <div className="property-layout">
            <div className="min-w-0">
              <SkeletonImage aspectRatio="1.55" radius={10} />
              <div className="gallery-strip">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    width={92}
                    height={62}
                    radius={6}
                    className="shrink-0"
                  />
                ))}
              </div>
              <div className="property-section space-y-3">
                <SkeletonHeading as="h3" width={130} />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} width={88 + (i % 2) * 18} height={34} radius={8} />
                  ))}
                </div>
              </div>
              <div className="property-section space-y-3">
                <SkeletonHeading as="h3" width={165} />
                <SkeletonText lines={3} lineHeight={14} gap={10} lastLineWidth="54%" />
              </div>
              <div className="property-section space-y-3">
                <SkeletonHeading as="h3" width={190} />
                <SkeletonTable rows={3} columns={2} showHeader={false} />
              </div>
            </div>
            <div className="hidden lg:block summary-column">
              <div className="summary-data">
                <div className="flex items-center gap-2">
                  <Skeleton width={82} height={28} radius={8} />
                  <Skeleton width={108} height={28} radius={8} />
                </div>
                <div className="rent-line">
                  <div className="space-y-2">
                    <Skeleton width={88} height={12} radius={4} />
                    <Skeleton width={120} height={28} radius={6} />
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="space-y-2 flex flex-col items-end">
                    <Skeleton width={96} height={12} radius={4} />
                    <Skeleton width={90} height={22} radius={6} />
                  </div>
                </div>
                <div className="specifications">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton width="52%" height={11} radius={4} />
                      <Skeleton width="74%" height={16} radius={5} />
                    </div>
                  ))}
                </div>
                <div className="owner-line">
                  <SkeletonAvatar size={48} shape="rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton width="56%" height={16} radius={5} />
                    <Skeleton width="42%" height={13} radius={4} />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <SkeletonButton width="50%" height={48} radius={8} />
                  <SkeletonButton width="50%" height={48} radius={8} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'map') {
    return (
      <div className={`location-split ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading nearby rooms on map'} />
        <div className="location-list" aria-hidden="true">
          <SkeletonList variant="map-item" count={5} />
        </div>
        <div className="location-map" aria-hidden="true">
          <div className="location-radius" />
          <Skeleton
            width={76}
            height={30}
            radius={8}
            style={{ position: 'absolute', left: '28%', top: '26%' }}
          />
          <Skeleton
            width={82}
            height={30}
            radius={8}
            style={{ position: 'absolute', left: '54%', top: '34%' }}
          />
          <Skeleton
            width={72}
            height={30}
            radius={8}
            style={{ position: 'absolute', left: '40%', top: '48%' }}
          />
          <div className="location-selection">
            <Skeleton width={82} height={74} radius={8} className="shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <Skeleton width="62%" height={18} radius={6} />
              <Skeleton width="84%" height={15} radius={5} />
              <Skeleton width="56%" height={14} radius={5} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'profile') {
    return <SkeletonProfile showContent className={className} />;
  }

  if (variant === 'inbox') {
    return (
      <div className={`mail-layout ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading inbox conversations'} />
        <div className="mail-list flex flex-col min-h-0" aria-hidden="true">
          <div className="mail-heading pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-2">
                <SkeletonHeading as="h2" width={92} />
                <Skeleton width={160} height={12} radius={4} />
              </div>
              <SkeletonButton width={92} height={36} radius={8} />
            </div>
            <div className="line-tabs">
              <Skeleton width={56} height={16} radius={4} className="my-auto" />
              <Skeleton width={104} height={16} radius={4} className="my-auto" />
              <Skeleton width={48} height={16} radius={4} className="my-auto" />
            </div>
          </div>
          <div className="conversation-list">
            <SkeletonList variant="conversation" count={5} />
          </div>
        </div>
        <div className="thread hidden md:flex flex-col min-h-0" aria-hidden="true">
          <div className="thread-heading">
            <div className="space-y-2">
              <Skeleton width={150} height={16} radius={5} />
              <Skeleton width={220} height={12} radius={4} />
            </div>
            <SkeletonButton width={68} height={36} radius={8} />
          </div>
          <div className="messages">
            <SkeletonList variant="message-thread" count={5} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'notifications') {
    return (
      <div className={`alert-list ${className}`.trim()} aria-busy="true">
        <SrOnlyLoading label={message || 'Loading notifications'} />
        <SkeletonList variant="notification" count={4} />
      </div>
    );
  }

  // 'search'
  return (
    <div className={className} aria-busy="true">
      <SrOnlyLoading label={message || 'Loading popular areas'} />
      <SkeletonList variant="area-row" count={5} />
    </div>
  );
}
