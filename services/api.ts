import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseAuth } from '@/config/firebase';

const AUTH_TOKEN_STORAGE_KEY = 'jubba.authToken';
export const BASE_URL = 'https://jubba-backend-production.up.railway.app';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type ApiErrorPayload = {
  message?: string;
  error?: string;
};

export async function getAuthToken(): Promise<string | null> {
  if (!firebaseAuth) {
    return null;
  }

  try {
    const tokenFromFirebase = await firebaseAuth.currentUser?.getIdToken();
    if (tokenFromFirebase) {
      await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, tokenFromFirebase).catch(() => {});
      return tokenFromFirebase;
    }
  } catch (error) {
    console.warn('Failed to read Firebase token from auth', error);
  }

  try {
    const tokenFromStorage = await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    return tokenFromStorage ?? null;
  } catch (error) {
    console.warn('Failed to read auth token from storage', error);
    return null;
  }
}

export async function apiRequest<TResponse>(
  method: HttpMethod,
  path: string,
  body?: unknown
): Promise<TResponse> {
  let token: string | null = null;
  try {
    token = await getAuthToken();
  } catch (error) {
    console.warn('Unable to read auth token, continuing without Authorization header', error);
    token = null;
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let payload: ApiErrorPayload | null = null;
    try {
      payload = (await response.json()) as ApiErrorPayload;
    } catch {
      payload = null;
    }
    const message =
      payload?.message ??
      payload?.error ??
      `Request failed: ${method} ${path} (${response.status})`;
    throw new Error(message);
  }

  if (response.status === 204) {
    return null as TResponse;
  }

  return (await response.json()) as TResponse;
}

type ProductQuery = {
  category?: string;
  style?: string;
};

function withQuery(path: string, params: ProductQuery): string {
  const searchParams = new URLSearchParams();
  if (params.category) searchParams.set('category', params.category);
  if (params.style) searchParams.set('style', params.style);
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

export function getProducts(category?: string, style?: string) {
  return apiRequest<unknown[]>('GET', withQuery('/api/products', { category, style }));
}

export function getProduct(id: string) {
  return apiRequest<unknown>('GET', `/api/products/${id}`);
}

export function toggleLike(productId: string) {
  return apiRequest<unknown>('POST', `/api/products/${productId}/like`);
}

export function getCart() {
  return apiRequest<unknown[]>('GET', '/api/cart');
}

export function addToCart(productId: string) {
  return apiRequest<unknown>('POST', `/api/cart/${productId}`);
}

export function removeFromCart(productId: string) {
  return apiRequest<unknown>('DELETE', `/api/cart/${productId}`);
}

export function getBookmarks() {
  return apiRequest<unknown[]>('GET', '/api/bookmarks');
}

export function toggleBookmark(productId: string) {
  return apiRequest<unknown>('POST', `/api/bookmarks/${productId}`);
}

export function getMe() {
  return apiRequest<unknown>('GET', '/api/users/me');
}

export function updateMe(data: Record<string, unknown>) {
  return apiRequest<unknown>('PUT', '/api/users/me', data);
}

export function logClick(productId: string, storeId: string, sourceUrl: string) {
  const sourcePlatform = sourceUrl.includes('instagram')
    ? 'instagram'
    : sourceUrl.includes('t.me')
      ? 'telegram'
      : 'other';
  return apiRequest<unknown>('POST', '/api/clicks', {
    productId,
    storeId,
    sourceUrl,
    sourcePlatform,
  });
}

export { AUTH_TOKEN_STORAGE_KEY };
