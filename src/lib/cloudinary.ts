export type CloudinaryVariant = 'card' | 'detail' | 'avatar';

const TRANSFORM_MAP: Record<CloudinaryVariant, string> = {
  card: 'f_auto,q_auto,w_600,c_limit',
  detail: 'f_auto,q_auto,w_1200,c_limit',
  avatar: 'f_auto,q_auto,w_200,h_200,c_fill,g_face',
};

/**
 * Injects Cloudinary on-the-fly resize/format transforms after `/image/upload/`
 * for public media URLs hosted on `res.cloudinary.com`.
 */
export function getCloudinaryUrl(
  url: string | null | undefined,
  variant: CloudinaryVariant = 'card'
): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com')) {
    return trimmed;
  }

  const marker = trimmed.includes('/image/upload/')
    ? '/image/upload/'
    : trimmed.includes('/upload/')
      ? '/upload/'
      : '';
  if (!marker) return trimmed;

  const idx = trimmed.indexOf(marker);
  if (idx === -1) return trimmed;

  const prefix = trimmed.slice(0, idx + marker.length);
  const rest = trimmed.slice(idx + marker.length);

  if (/^(f_auto|w_\d+|c_)/.test(rest)) {
    return trimmed;
  }

  return `${prefix}${TRANSFORM_MAP[variant]}/${rest}`;
}
