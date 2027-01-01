import { API_BASE_URL } from './env';
import {
  ApiError,
  notifyRateLimited,
  notifyUnauthenticated,
  type GraphQlErrorCode,
} from './graphqlClient';
import { getAccessToken } from './tokenStorage';

export interface MediaUploadResponse {
  mediaId: string;
  imageUrl: string;
  contentType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

export interface BatchPhotoUploadResponse {
  count: number;
  photos: MediaUploadResponse[];
}

export interface ElectricityBillUploadResponse {
  electricityBillToken: string;
  contentType: string;
  sizeBytes: number;
  verificationStatus: string;
  expiresAt: string;
  privacyNote: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB final upload limit
const MAX_RAW_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB pre-compression camera photo limit
const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const BILL_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const BILL_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

const LISTING_PHOTO_MAX_PX = 1600;
const PROFILE_PHOTO_MAX_PX = 512;
const JPEG_QUALITY = 0.82;

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

function toJpegFilename(name: string): string {
  const stripped = name.replace(/\.[^.]+$/, '').trim() || 'photo';
  return `${stripped}.jpg`;
}

function validateFiles(
  files: File[],
  allowedMimes: Set<string>,
  allowedExtensions: Set<string>,
  minCount: number,
  maxCount: number,
  label: string,
  maxSizeBytes: number = MAX_FILE_SIZE_BYTES
): void {
  if (files.length < minCount || files.length > maxCount) {
    throw new ApiError(
      minCount === maxCount
        ? `Please select ${minCount} ${label}.`
        : `Please select between ${minCount} and ${maxCount} ${label}.`,
      'VALIDATION_ERROR'
    );
  }
  const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
  for (const file of files) {
    if (file.size > maxSizeBytes) {
      throw new ApiError(`"${file.name}" exceeds the ${maxMb} MB file size limit.`, 'VALIDATION_ERROR');
    }
    const mime = (file.type || '').toLowerCase();
    const ext = getFileExtension(file.name || '');
    if (mime) {
      if (!allowedMimes.has(mime)) {
        throw new ApiError(
          `"${file.name}" has an unsupported format (${file.type}). Only ${label} are allowed.`,
          'VALIDATION_ERROR'
        );
      }
    } else if (!ext || !allowedExtensions.has(ext)) {
      throw new ApiError(
        `"${file.name}" has an unsupported file extension. Only ${label} are allowed.`,
        'VALIDATION_ERROR'
      );
    }
    if (ext === '.webp') {
      throw new ApiError(
        `"${file.name}" is WebP, which is not supported. Please choose a JPEG or PNG file.`,
        'VALIDATION_ERROR'
      );
    }
  }
}

async function decodeImage(
  file: File
): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function compressImageFile(
  file: File,
  maxDimension: number,
  quality: number = JPEG_QUALITY
): Promise<File> {
  if (typeof document === 'undefined') {
    return file;
  }

  let decoded: Awaited<ReturnType<typeof decodeImage>> | null = null;
  try {
    decoded = await decodeImage(file);
    const { source, width, height } = decoded;
    if (!width || !height) return file;

    const longestEdge = Math.max(width, height);
    const scale = longestEdge > maxDimension ? maxDimension / longestEdge : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    // Fill white background so transparent PNGs convert cleanly to JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );
    if (!blob) return file;

    // Keep original only if it was already within target dimensions AND smaller
    if (scale === 1 && blob.size >= file.size && file.size <= MAX_FILE_SIZE_BYTES) {
      return file;
    }

    return new File([blob], toJpegFilename(file.name), {
      type: 'image/jpeg',
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  } finally {
    decoded?.cleanup();
  }
}

async function prepareCompressedImages(files: File[], maxDimension: number): Promise<File[]> {
  const compressed = await Promise.all(
    files.map((file) => compressImageFile(file, maxDimension, JPEG_QUALITY))
  );
  for (const file of compressed) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ApiError(
        `"${file.name}" is still over 5 MB after compression. Please choose a smaller photo.`,
        'VALIDATION_ERROR'
      );
    }
  }
  return compressed;
}

async function postMultipart<T>(endpointPath: string, formData: FormData): Promise<T> {
  const token = getAccessToken();
  if (!token) {
    throw new ApiError('Please sign in to upload files.', 'UNAUTHENTICATED', undefined, 401);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpointPath}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      body: formData,
    });
  } catch (err) {
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error during file upload.',
      'INTERNAL_ERROR'
    );
  }

  if (response.status === 413) {
    throw new ApiError('File exceeds the 5 MB upload limit.', 'PAYLOAD_TOO_LARGE', undefined, 413);
  }

  let body: Record<string, unknown> | null = null;
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const code =
      (body?.errorCode as GraphQlErrorCode | undefined) ||
      (response.status === 401
        ? 'UNAUTHENTICATED'
        : response.status === 429
        ? 'RATE_LIMITED'
        : 'VALIDATION_ERROR');
    const message =
      (body?.message as string | undefined) || `Upload failed (HTTP ${response.status}).`;
    const err = new ApiError(message, code, body?.timestamp as string | undefined, response.status);
    if (code === 'UNAUTHENTICATED') {
      notifyUnauthenticated(err);
    } else if (code === 'RATE_LIMITED') {
      notifyRateLimited(err);
    }
    throw err;
  }

  return body as unknown as T;
}

export async function uploadRoomPhotos(files: File[]): Promise<BatchPhotoUploadResponse> {
  validateFiles(
    files,
    IMAGE_MIME_TYPES,
    IMAGE_EXTENSIONS,
    1,
    4,
    'JPEG or PNG room photos',
    MAX_RAW_IMAGE_SIZE_BYTES
  );
  const compressed = await prepareCompressedImages(files, LISTING_PHOTO_MAX_PX);
  const formData = new FormData();
  compressed.forEach((file) => formData.append('files', file, file.name));
  return postMultipart<BatchPhotoUploadResponse>('/api/uploads/room-photos', formData);
}

export async function uploadMessPhotos(files: File[]): Promise<BatchPhotoUploadResponse> {
  validateFiles(
    files,
    IMAGE_MIME_TYPES,
    IMAGE_EXTENSIONS,
    1,
    4,
    'JPEG or PNG meal photos',
    MAX_RAW_IMAGE_SIZE_BYTES
  );
  const compressed = await prepareCompressedImages(files, LISTING_PHOTO_MAX_PX);
  const formData = new FormData();
  compressed.forEach((file) => formData.append('files', file, file.name));
  return postMultipart<BatchPhotoUploadResponse>('/api/uploads/mess-photos', formData);
}

export async function uploadProfilePhoto(file: File): Promise<MediaUploadResponse> {
  validateFiles(
    [file],
    IMAGE_MIME_TYPES,
    IMAGE_EXTENSIONS,
    1,
    1,
    'JPEG or PNG profile photo',
    MAX_RAW_IMAGE_SIZE_BYTES
  );
  const [compressed] = await prepareCompressedImages([file], PROFILE_PHOTO_MAX_PX);
  const formData = new FormData();
  formData.append('file', compressed, compressed.name);
  return postMultipart<MediaUploadResponse>('/api/uploads/profile-photo', formData);
}

export async function uploadElectricityBill(file: File): Promise<ElectricityBillUploadResponse> {
  validateFiles([file], BILL_MIME_TYPES, BILL_EXTENSIONS, 1, 1, 'PDF, JPEG, or PNG electricity bill');
  const formData = new FormData();
  formData.append('file', file, file.name);
  return postMultipart<ElectricityBillUploadResponse>('/api/uploads/electricity-bill', formData);
}