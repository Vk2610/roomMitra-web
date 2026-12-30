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

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const BILL_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const BILL_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

function validateFiles(
  files: File[],
  allowedMimes: Set<string>,
  allowedExtensions: Set<string>,
  minCount: number,
  maxCount: number,
  label: string
): void {
  if (files.length < minCount || files.length > maxCount) {
    throw new ApiError(
      minCount === maxCount
        ? `Please select ${minCount} ${label}.`
        : `Please select between ${minCount} and ${maxCount} ${label}.`,
      'VALIDATION_ERROR'
    );
  }
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ApiError(`"${file.name}" exceeds the 5 MB file size limit.`, 'VALIDATION_ERROR');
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
  validateFiles(files, IMAGE_MIME_TYPES, IMAGE_EXTENSIONS, 1, 4, 'JPEG or PNG room photos');
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file, file.name));
  return postMultipart<BatchPhotoUploadResponse>('/api/uploads/room-photos', formData);
}

export async function uploadMessPhotos(files: File[]): Promise<BatchPhotoUploadResponse> {
  validateFiles(files, IMAGE_MIME_TYPES, IMAGE_EXTENSIONS, 1, 4, 'JPEG or PNG meal photos');
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file, file.name));
  return postMultipart<BatchPhotoUploadResponse>('/api/uploads/mess-photos', formData);
}

export async function uploadProfilePhoto(file: File): Promise<MediaUploadResponse> {
  validateFiles([file], IMAGE_MIME_TYPES, IMAGE_EXTENSIONS, 1, 1, 'JPEG or PNG profile photo');
  const formData = new FormData();
  formData.append('file', file, file.name);
  return postMultipart<MediaUploadResponse>('/api/uploads/profile-photo', formData);
}

export async function uploadElectricityBill(file: File): Promise<ElectricityBillUploadResponse> {
  validateFiles([file], BILL_MIME_TYPES, BILL_EXTENSIONS, 1, 1, 'PDF, JPEG, or PNG electricity bill');
  const formData = new FormData();
  formData.append('file', file, file.name);
  return postMultipart<ElectricityBillUploadResponse>('/api/uploads/electricity-bill', formData);
}
