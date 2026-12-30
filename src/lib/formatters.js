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
 * Formats room card location as `${locality}, ${city} (${district})` when
 * `district` is present and differs from `city` (case-insensitive).
 */
export function formatRoomLocationLine(locality, city, district) {
  const cleanLocality = String(locality || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanDistrict = String(district || '').trim();

  if (cleanCity && cleanDistrict && cleanDistrict.toLowerCase() !== cleanCity.toLowerCase()) {
    return cleanLocality
      ? `${cleanLocality}, ${cleanCity} (${cleanDistrict})`
      : `${cleanCity} (${cleanDistrict})`;
  }

  return [cleanLocality, cleanCity || cleanDistrict].filter(Boolean).join(', ');
}
