export const INDIAN_PHONE_RE = /^(\+91)?[6-9][0-9]{9}$/;

export function sanitizeIndianPhone(phone: string): string {
  return String(phone || '').replace(/[\s-]/g, '');
}

export function isValidIndianPhone(phone: string): boolean {
  return INDIAN_PHONE_RE.test(sanitizeIndianPhone(phone));
}

export function isValidHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSchemaArgError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return /Unknown argument|not defined|Variable .* type|Unknown field|Field .* is undefined/i.test(
    err.message || ''
  );
}
