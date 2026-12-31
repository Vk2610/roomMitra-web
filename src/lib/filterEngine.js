export function createDefaultFilters() {
  return {
    maxBudget: 16000,
    roomTypes: [],
    preferredFor: 'Any',
    furnishing: [],
    maxDistance: 'Any',
    amenities: [],
    verifiedOnly: false,
  };
}

export function countActiveFilters(f) {
  let c = 0;
  if (f.maxBudget < 16000) c++;
  c += f.roomTypes.length;
  if (f.preferredFor !== 'Any') c++;
  c += f.furnishing.length;
  if (f.maxDistance !== 'Any') c++;
  c += f.amenities.length;
  if (f.verifiedOnly) c++;
  return c;
}

export function getFilteredListings(listings, queryText, categoryTab, fObj, sortMode) {
  const q = (queryText || '').trim().toLowerCase();
  let list = listings.filter((item) => {
    if (q) {
      const hay = [
        item.title,
        item.locality,
        item.nearCollege || '',
        item.category,
        item.roomType,
        ...(item.landmarks || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (categoryTab && categoryTab !== 'All' && item.category !== categoryTab) return false;
    if (item.price > fObj.maxBudget) return false;
    if (fObj.roomTypes.length > 0 && !fObj.roomTypes.includes(item.filterType)) return false;
    if (
      fObj.preferredFor !== 'Any' &&
      String(item.gender || '').toLowerCase() !== String(fObj.preferredFor || '').toLowerCase()
    ) {
      return false;
    }
    if (fObj.furnishing.length > 0 && !fObj.furnishing.includes(item.furnishing)) return false;
    if (
      fObj.maxDistance !== 'Any' &&
      (item.distance == null || Number(item.distance) > Number(fObj.maxDistance))
    ) {
      return false;
    }
    if (fObj.amenities.length > 0 && !fObj.amenities.every((am) => item.amenities.includes(am)))
      return false;
    if (fObj.verifiedOnly && !item.verified) return false;
    return true;
  });

  if (sortMode === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sortMode === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sortMode === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  return list;
}
