import type {ApiError} from './contracts';

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1']);

export interface ResolveApiBaseUrlOptions {
  configuredBaseUrl?: string;
  windowOrigin?: string;
  windowHostname?: string;
}

export interface ResolveAssetUrlOptions {
  apiBaseUrl?: string;
  windowOrigin?: string;
}

function stripTrailingSlash(value: string): string {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

function readConfiguredApiBaseUrl(): string | undefined {
  const metaEnv = import.meta.env as {VITE_API_BASE_URL?: string} | undefined;
  return metaEnv?.VITE_API_BASE_URL;
}

export function resolveApiBaseUrl(options: ResolveApiBaseUrlOptions = {}): string {
  const configuredBaseUrl = options.configuredBaseUrl ?? readConfiguredApiBaseUrl();
  const windowOrigin = options.windowOrigin ?? (typeof window === 'undefined' ? undefined : window.location.origin);
  const windowHostname = options.windowHostname ?? (typeof window === 'undefined' ? undefined : window.location.hostname);

  if (!windowOrigin || !windowHostname) {
    return stripTrailingSlash(configuredBaseUrl ?? 'http://localhost:8000');
  }

  const browserUrl = new URL(windowOrigin);
  const browserDefaultBaseUrl = `${browserUrl.protocol}//${windowHostname}:8000`;

  if (!configuredBaseUrl) {
    return browserDefaultBaseUrl;
  }

  try {
    const resolvedUrl = new URL(configuredBaseUrl, windowOrigin);
    if (LOCAL_DEV_HOSTS.has(resolvedUrl.hostname) && LOCAL_DEV_HOSTS.has(windowHostname) && resolvedUrl.hostname !== windowHostname) {
      resolvedUrl.hostname = windowHostname;
    }
    return stripTrailingSlash(resolvedUrl.toString());
  } catch {
    return stripTrailingSlash(configuredBaseUrl);
  }
}

const API_BASE_URL = resolveApiBaseUrl();

export function resolveAssetUrl(assetUrl: string | null | undefined, options: ResolveAssetUrlOptions = {}): string | null {
  if (!assetUrl) {
    return null;
  }

  if (/^[a-z][a-z\d+\-.]*:/i.test(assetUrl) || assetUrl.startsWith('//')) {
    return assetUrl;
  }

  const apiBaseUrl = stripTrailingSlash(options.apiBaseUrl ?? API_BASE_URL);
  const baseUrl = apiBaseUrl || options.windowOrigin;

  if (!baseUrl) {
    return assetUrl;
  }

  try {
    return new URL(assetUrl, baseUrl).toString();
  } catch {
    return assetUrl;
  }
}

function withHeaders(init: RequestInit | undefined, defaultHeaders?: HeadersInit): RequestInit {
  const headers = new Headers(defaultHeaders);

  if (init?.headers) {
    new Headers(init.headers).forEach((value, key) => {
      headers.set(key, value);
    });
  }

  return {
    ...init,
    credentials: 'include',
    headers,
  };
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    withHeaders(init, init?.body instanceof FormData ? undefined : {'Content-Type': 'application/json'}),
  );

  const body = response.status === 204 ? null : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw (body ?? {}) as ApiError;
  }

  return body as T;
}

export async function httpFormData<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, withHeaders(init));

  const body = response.status === 204 ? null : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw (body ?? {}) as ApiError;
  }

  return body as T;
}

export async function httpBlob(path: string, init?: RequestInit): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}${path}`, withHeaders(init));

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw (body ?? {}) as ApiError;
  }

  return response.blob();
}

export function readApiError(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'detail' in error &&
    typeof error.detail === 'object' &&
    error.detail !== null &&
    'message' in error.detail &&
    typeof error.detail.message === 'string'
  ) {
    return error.detail.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '请求失败，请稍后重试。';
}
