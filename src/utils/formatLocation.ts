export function formatListingArea(
  locality?: string | null,
  city?: string | null,
  district?: string | null
): string {
  const parts: string[] = [];
  const cleanLocality = locality?.trim() || '';
  const cleanCity = city?.trim() || '';
  const cleanDistrict = district?.trim() || '';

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
