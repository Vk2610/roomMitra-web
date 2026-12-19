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
