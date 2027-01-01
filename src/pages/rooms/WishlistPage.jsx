import { ArrowLeft } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import {
  ErrorState,
  RefetchBanner,
  Skeleton,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function WishlistPage() {
  const {
    city,
    user,
    listings,
    wishlistItems,
    savedIds,
    isAuthLoading,
    authDataLoading,
    authDataHasLoaded,
    wishlistError,
    refreshAuthenticatedData,
    openAuth,
    navigateBack,
    navigateTo,
  } = useAppState();
  const saved =
    wishlistItems && wishlistItems.length > 0
      ? wishlistItems.filter((x) => savedIds.has(x.id))
      : listings.filter((x) => savedIds.has(x.id));
  const isInitialLoading = Boolean(
    isAuthLoading || (user && authDataLoading && !authDataHasLoaded && saved.length === 0)
  );
  const isRefetching = Boolean(user && authDataLoading && authDataHasLoaded);
  return (
    <div className="market workspace">
      <div className="market-width">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={navigateBack}
            aria-label="Back"
            className="flex items-center justify-center w-10 h-10"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-[#1c2423] leading-none">Saved Wishlist</h1>
            <p className="text-[13px] text-[#606866] mt-1">
              {isInitialLoading ? (
                <Skeleton width={128} height={13} radius={4} className="mt-1" />
              ) : (
                `${saved.length} saved stays${city ? ` in ${city}` : ''}`
              )}
            </p>
          </div>
        </div>
        <RefetchBanner visible={isRefetching} label="Refreshing wishlist…" className="mt-4" />
        {isInitialLoading ? (
          <SkeletonPage variant="wishlist" message="Loading your saved wishlist" />
        ) : user && !user.emailVerified ? (
          <div className="empty-copy">
            <p className="text-[16px] font-bold text-[#1c2423]">
              Verify your email to access Saved Wishlist
            </p>
            <p className="text-[14px] text-[#606866] mt-1">
              Enter the 6-digit verification code sent to {user.email} to sync saved listings.
            </p>
            <button
              type="button"
              onClick={() => openAuth('verify-email')}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              Verify Email
            </button>
          </div>
        ) : wishlistError && saved.length === 0 ? (
          <ErrorState
            title="Could not load saved wishlist"
            message={wishlistError}
            onRetry={refreshAuthenticatedData}
          />
        ) : saved.length > 0 ? (
          <>
            {wishlistError && (
              <ErrorState
                compact
                title="Could not refresh saved wishlist"
                message={wishlistError}
                onRetry={refreshAuthenticatedData}
              />
            )}
            <div className="property-grid" aria-busy={isRefetching || undefined}>
              {saved.map((item) => (
                <RichHorizontalCard discovery key={item.id} item={item} showFurnishing={true} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-copy">
            <p className="text-[16px] font-bold text-[#1c2423]">No saved rooms yet</p>
            <p className="text-[14px] text-[#606866] mt-1">
              {user
                ? 'Tap the heart icon on any listing to save it here.'
                : 'Sign in and tap the heart icon on any listing to save it across devices.'}
            </p>
            <button
              type="button"
              onClick={() => (user ? navigateTo('home') : openAuth('signin'))}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              {user ? 'Explore Rooms' : 'Sign In'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
