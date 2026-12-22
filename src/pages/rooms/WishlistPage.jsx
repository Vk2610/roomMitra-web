import { ArrowLeft } from 'lucide-react';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
export function WishlistPage() {
  const { city, listings, wishlistItems, savedIds, navigateBack, navigateTo } = useAppState();
  const saved =
    wishlistItems && wishlistItems.length > 0
      ? wishlistItems.filter((x) => savedIds.has(x.id))
      : listings.filter((x) => savedIds.has(x.id));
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
              {saved.length} saved stays in {city}
            </p>
          </div>
        </div>
        {saved.length > 0 ? (
          <div className="property-grid">
            {saved.map((item) => (
              <RichHorizontalCard discovery key={item.id} item={item} showFurnishing={true} />
            ))}
          </div>
        ) : (
          <div className="empty-copy">
            <p className="text-[16px] font-bold text-[#1c2423]">No saved rooms yet</p>
            <p className="text-[14px] text-[#606866] mt-1">
              Tap the heart icon on any listing to save it here.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              Explore Rooms
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
