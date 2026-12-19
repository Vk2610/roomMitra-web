import { useAppState } from '../../../store/AppStateContext';

export function useRooms() {
  const {
    homeFeedData,
    listings,
    searchResults,
    searchTotalCount,
    searchHasMore,
    wishlistItems,
    savedIds,
    myListings,
    refreshHomeFeed,
    runRoomSearch,
    openDetail,
    toggleSave,
  } = useAppState();

  return {
    homeFeedData,
    listings,
    searchResults,
    searchTotalCount,
    searchHasMore,
    wishlistItems,
    savedIds,
    myListings,
    refreshHomeFeed,
    runRoomSearch,
    openDetail,
    toggleSave,
  };
}
