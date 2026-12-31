import { GRAPHQL_ENDPOINT } from './env';
import { getAccessToken } from './tokenStorage';

export type GraphQlErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'DUPLICATE_REQUEST'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'PAYLOAD_TOO_LARGE'
  | 'INTERNAL_ERROR';

export interface GraphQlErrorExtensions {
  errorCode?: GraphQlErrorCode;
  timestamp?: string;
}

export interface GraphQlError {
  message: string;
  extensions?: GraphQlErrorExtensions;
}

export interface GraphQlResponse<T> {
  data: T | null;
  errors?: GraphQlError[];
}

export class ApiError extends Error {
  public readonly errorCode: GraphQlErrorCode;
  public readonly timestamp?: string;
  public readonly status?: number;

  constructor(
    message: string,
    errorCode: GraphQlErrorCode = 'INTERNAL_ERROR',
    timestamp?: string,
    status?: number
  ) {
    super(message);
    this.name = 'ApiError';
    this.errorCode = errorCode;
    this.timestamp = timestamp;
    this.status = status;
  }
}

export interface GraphQlRequestOptions {
  skipAuth?: boolean;
  skipUnauthenticatedHandler?: boolean;
  signal?: AbortSignal;
}

type UnauthenticatedHandler = (error: ApiError) => void;
type RateLimitedHandler = (error: ApiError) => void;
let globalUnauthenticatedHandler: UnauthenticatedHandler | null = null;
let globalRateLimitedHandler: RateLimitedHandler | null = null;

export function setUnauthenticatedHandler(handler: UnauthenticatedHandler | null): void {
  globalUnauthenticatedHandler = handler;
}

export function setRateLimitedHandler(handler: RateLimitedHandler | null): void {
  globalRateLimitedHandler = handler;
}

export function notifyUnauthenticated(error: ApiError): void {
  globalUnauthenticatedHandler?.(error);
}

export function notifyRateLimited(error: ApiError): void {
  globalRateLimitedHandler?.(error);
}

export async function graphqlRequest<TData, TVariables = Record<string, unknown>>(
  query: string,
  variables?: TVariables,
  options: GraphQlRequestOptions = {}
): Promise<TData> {
  const token = options.skipAuth ? '' : getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify(variables !== undefined ? { query, variables } : { query }),
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error connecting to RoomMitra backend.',
      'INTERNAL_ERROR'
    );
  }

  if (response.status === 401) {
    const err = new ApiError('Authentication required.', 'UNAUTHENTICATED', undefined, 401);
    if (!options.skipAuth && !options.skipUnauthenticatedHandler) {
      globalUnauthenticatedHandler?.(err);
    }
    throw err;
  }

  if (response.status === 429) {
    const err = new ApiError(
      'Too many requests. Please wait a moment and try again.',
      'RATE_LIMITED',
      undefined,
      429
    );
    globalRateLimitedHandler?.(err);
    throw err;
  }

  let payload: GraphQlResponse<TData>;
  try {
    payload = (await response.json()) as GraphQlResponse<TData>;
  } catch {
    throw new ApiError(
      `Unexpected server response (HTTP ${response.status}).`,
      'INTERNAL_ERROR',
      undefined,
      response.status
    );
  }

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    const code = first.extensions?.errorCode || 'INTERNAL_ERROR';
    const err = new ApiError(
      first.message || 'Request failed.',
      code,
      first.extensions?.timestamp,
      response.status
    );
    if (code === 'UNAUTHENTICATED' && !options.skipAuth && !options.skipUnauthenticatedHandler) {
      globalUnauthenticatedHandler?.(err);
    } else if (code === 'RATE_LIMITED') {
      globalRateLimitedHandler?.(err);
    }
    throw err;
  }

  if (!response.ok || payload.data === null || payload.data === undefined) {
    throw new ApiError(
      `Request failed (HTTP ${response.status}).`,
      'INTERNAL_ERROR',
      undefined,
      response.status
    );
  }

  return payload.data;
}
