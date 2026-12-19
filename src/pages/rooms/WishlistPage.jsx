import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { ArrowLeftIcon } from '../../components/ui/Icons';

export function WishlistPage() {
  const { city, listings, wishlistItems, savedIds, navigateBack, navigateTo } = useAppState();
  const saved =
    wishlistItems && wishlistItems.length > 0
      ? wishlistItems.filter((x) => savedIds.has(x.id))
      : listings.filter((x) => savedIds.has(x.id));

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] pb-28 md:pb-12">
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 flex items-center gap-3">
          <button
            type="button"
            onClick={navigateBack}
            className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-gray-200"
          >
            <ArrowLeftIcon size={19} />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-gray-900 leading-none">Saved Wishlist</h1>
            <p className="text-[13px] text-gray-500 mt-1">
              {saved.length} saved stays in {city}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-6">
        {saved.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
            {saved.map((item) => (
              <RichHorizontalCard key={item.id} item={item} showFurnishing={true} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[22px] border border-gray-200 p-8 text-center max-w-md mx-auto">
            <p className="text-[16px] font-bold text-gray-900">No saved rooms yet</p>
            <p className="text-[13.5px] text-gray-500 mt-1">
              Tap the heart icon on any listing to save it here.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="mt-4 h-11 px-6 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
            >
              Explore Rooms
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
