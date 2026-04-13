import { useAuth } from '@/context/AuthContext';
import { useCart as useCartContext } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useLikes } from '@/context/LikesContext';
import { PRODUCTS } from '@/constants/products';
import { getBookmarks, getCart, getProducts } from '@/services/api';
import { useCallback, useEffect, useMemo, useState } from 'react';

export type ApiProductItem = {
  id: string;
  name: string;
  price: string;
  emoji: string;
  brand: string;
  tag: string;
  likes: string;
  category: string;
};

type RemoteProduct = {
  id: string | number;
  name?: string;
  title?: string;
  price?: number | string;
  emoji?: string;
  image?: string;
  brand?: string;
  likes?: number | string;
  category?: string;
  [key: string]: unknown;
};

function toStringId(id: string | number | undefined): string {
  return id == null ? '' : String(id);
}

function mapRemoteProduct(product: RemoteProduct): ApiProductItem {
  const id = toStringId(product.id);
  return {
    id,
    name: String(product.name ?? product.title ?? 'Товар'),
    price: typeof product.price === 'number' ? String(product.price) : String(product.price ?? '0'),
    emoji: String(product.emoji ?? '🛍️'),
    brand: String(product.brand ?? '@jubba'),
    tag: 'Онлайн',
    likes: String(product.likes ?? '0'),
    category: String(product.category ?? 'Разное'),
  };
}

type UseProductsResult = {
  products: ApiProductItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

type UseCartResult = {
  productIds: string[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

type UseBookmarksResult = {
  productIds: string[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

function mapMockProduct(product: (typeof PRODUCTS)[number]): ApiProductItem {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    emoji: product.emoji,
    brand: product.brand,
    tag: product.tag,
    likes: product.likes,
    category: product.category,
  };
}

const MOCK_PRODUCTS: ApiProductItem[] = PRODUCTS.map(mapMockProduct);

export function useProducts(category?: string): UseProductsResult {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<ApiProductItem[]>(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await getProducts(category);
      if (Array.isArray(response) && response.length > 0) {
        setProducts((response as RemoteProduct[]).map(mapRemoteProduct));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load products';
      setError(message);
      // Keep mock products as fallback while backend is unavailable.
      setProducts(MOCK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  }, [category, isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { products, loading, error, refresh };
}

export function useCart(): UseCartResult {
  const { isAuthenticated } = useAuth();
  const { items } = useCartContext();
  const [remoteProductIds, setRemoteProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setRemoteProductIds([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await getCart();
      if (Array.isArray(response)) {
        const ids = response
          .map((item) => {
            if (item && typeof item === 'object' && 'id' in item) {
              return toStringId((item as { id?: string | number }).id);
            }
            if (item && typeof item === 'object' && 'productId' in item) {
              return toStringId((item as { productId?: string | number }).productId);
            }
            return '';
          })
          .filter(Boolean);
        setRemoteProductIds(ids);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load cart';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const productIds = useMemo(() => {
    const local = items.map((item) => item.id);
    return Array.from(new Set([...local, ...remoteProductIds]));
  }, [items, remoteProductIds]);

  return { productIds, loading, error, refresh };
}

export function useBookmarks(): UseBookmarksResult {
  const { isAuthenticated } = useAuth();
  const { favorites } = useFavorites();
  const { hasLiked } = useLikes();
  const [remoteProductIds, setRemoteProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setRemoteProductIds([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await getBookmarks();
      if (Array.isArray(response)) {
        const ids = response
          .map((item) => {
            if (item && typeof item === 'object' && 'id' in item) {
              return toStringId((item as { id?: string | number }).id);
            }
            if (item && typeof item === 'object' && 'productId' in item) {
              return toStringId((item as { productId?: string | number }).productId);
            }
            return '';
          })
          .filter(Boolean);
        setRemoteProductIds(ids);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load bookmarks';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const productIds = useMemo(() => {
    const localFavoriteIds = favorites.map((favorite) => favorite.id);
    const likedIds = PRODUCTS.filter((product) => hasLiked(product.id)).map((product) => product.id);
    return Array.from(new Set([...localFavoriteIds, ...likedIds, ...remoteProductIds]));
  }, [favorites, hasLiked, remoteProductIds]);

  return { productIds, loading, error, refresh };
}
