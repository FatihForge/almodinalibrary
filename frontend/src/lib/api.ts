import { ApiResponse } from '@/types/api.types';
import { API_BASE_URL } from './constants';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    status: number,
    message: string,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

const GUEST_TOKEN_KEY = 'aml_guest_token';
const ACCESS_TOKEN_KEY = 'aml_access_token';
const REFRESH_TOKEN_KEY = 'aml_refresh_token';

export const tokenStorage = {
  getAccessToken: (): string | null =>
    typeof window === 'undefined' ? null : window.localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | null =>
    typeof window === 'undefined' ? null : window.localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (accessToken: string, refreshToken?: string): void => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    }
  },
  clearTokens: (): void => {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

export const getOrCreateGuestToken = (): string | undefined => {
  if (typeof window === 'undefined') return undefined;
  let token = window.localStorage.getItem(GUEST_TOKEN_KEY);
  if (!token) {
    token =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
};

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  withGuestToken?: boolean;
  skipAuthRefresh?: boolean;
}

const buildUrl = (
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string => {
  const base = path.startsWith('http')
    ? path
    : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  if (!params) return base;
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      qs.set(k, String(v));
    }
  });
  const queryStr = qs.toString();
  return queryStr ? `${base}?${queryStr}` : base;
};

let refreshPromise: Promise<string | null> | null = null;

const attemptTokenRefresh = async (): Promise<string | null> => {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          tokenStorage.clearTokens();
          return null;
        }
        const json = await res.json();
        const nextAccess = json?.data?.accessToken as string | undefined;
        const nextRefresh = json?.data?.refreshToken as string | undefined;
        if (nextAccess) {
          tokenStorage.setTokens(nextAccess, nextRefresh);
          return nextAccess;
        }
        tokenStorage.clearTokens();
        return null;
      })
      .catch(() => {
        tokenStorage.clearTokens();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const {
    body,
    params,
    withGuestToken = false,
    skipAuthRefresh = false,
    headers: customHeaders,
    ...rest
  } = options;

  const headers = new Headers(customHeaders);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!isFormData && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  if (withGuestToken) {
    const guestToken = getOrCreateGuestToken();
    if (guestToken) {
      headers.set('X-Guest-Token', guestToken);
    }
  }

  const preparedBody: BodyInit | undefined = isFormData
    ? (body as FormData)
    : body !== undefined
      ? JSON.stringify(body)
      : undefined;

  const url = buildUrl(path, params);

  let response = await fetch(url, {
    ...rest,
    headers,
    body: preparedBody,
    cache: rest.cache ?? 'no-store',
  });

  if (response.status === 401 && !skipAuthRefresh && typeof window !== 'undefined') {
    const newAccessToken = await attemptTokenRefresh();
    if (newAccessToken) {
      headers.set('Authorization', `Bearer ${newAccessToken}`);
      response = await fetch(url, {
        ...rest,
        headers,
        body: preparedBody,
        cache: rest.cache ?? 'no-store',
      });
    }
  }

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected server response',
    data: null,
  }));

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      payload.message || 'Request failed',
      payload.errors
    );
  }

  return payload as ApiResponse<T>;
}
