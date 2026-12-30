export function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

export function formatVacancy(n) {
  const num = Number(n) || 1;
  return num === 1 ? '1 Person Vacant' : `${num} People Vacant`;
}

export function formatVacancyShort(n) {
  const num = Number(n) || 1;
  return `${num} Vacant`;
}

export function getListingPhotos(item) {
  return item && Array.isArray(item.photos) && item.photos.length > 0 ? item.photos : [];
}

/**
 * Formats room/mess area line cleanly, showing district in parentheses
 * only when it differs from both city and locality.
 */
export function formatListingArea(locality, city, district) {
  const parts = [];
  const cleanLocality = String(locality || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanDistrict = String(district || '').trim();

  if (cleanLocality) parts.push(cleanLocality);
  if (cleanCity && cleanCity.toLowerCase() !== cleanLocality.toLowerCase()) {
    parts.push(cleanCity);
  }
  const base = parts.join(', ');
  if (
    cleanDistrict &&
    cleanDistrict.toLowerCase() !== cleanCity.toLowerCase() &&
    cleanDistrict.toLowerCase() !== cleanLocality.toLowerCase()
  ) {
    return base ? `${base} (${cleanDistrict})` : cleanDistrict;
  }
  return base;
}

export function formatRoomLocationLine(locality, city, district) {
  return formatListingArea(locality, city, district);
}
