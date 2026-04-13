import { db } from '@/config/firebase';
import type { Product } from '@/constants/products';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';

const QUERY_LIMIT = 20;

function formatLikes(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString('en-US');
  }
  if (typeof value === 'string') return value;
  return '0';
}

function docToProduct(docId: string, data: Record<string, unknown>): Product {
  const id = data.id != null ? String(data.id) : docId;

  // Определяем emoji по категории
  const category = String(data.category ?? 'other');
  const emojiMap: Record<string, string> = {
    clothing: '👗',
    shoes: '👟',
    bags: '👜',
    accessories: '⌚',
    glasses: '😎',
  };
  const emoji = emojiMap[category] ?? '🛍️';

  // Определяем tag по категории и статусу 3D
  const model3dStatus = String(data.model3dStatus ?? 'pending');
  const isClothing = category === 'clothing';
  const tag = isClothing
    ? 'FitRoom'
    : model3dStatus === 'done'
      ? '3D · 360°'
      : 'Онлайн';

  // Берём бренд из sourceUrl
  const sourceUrl = String(data.sourceUrl ?? '');
  const brandMatch = sourceUrl.match(/instagram\.com\/([^/]+)/);
  const brand = brandMatch ? `@${brandMatch[1]}` : '@jubba';

  // Форматируем цену с пробелами
  const priceNum = typeof data.price === 'number' ? data.price : Number(data.price ?? 0);
  const priceFormatted = priceNum.toLocaleString('ru-RU').replace(',', ' ');

  const imageUrl =
    data.imageUrl != null && typeof data.imageUrl === 'string' && data.imageUrl.length > 0
      ? data.imageUrl
      : undefined;

  const rawModel3d =
    data.model3dUrl ?? data.model3d_url ?? data.model3DUrl ?? data.model_url;
  const model3dUrl =
    rawModel3d != null && typeof rawModel3d === 'string' && rawModel3d.trim().length > 0
      ? rawModel3d.trim()
      : undefined;

  return {
    id,
    name: String(data.title ?? data.name ?? 'Товар'),
    price: priceFormatted,
    emoji,
    brand,
    tag,
    likes: formatLikes(data.likesCount ?? data.likes),
    category,
    ...(imageUrl ? { imageUrl } : {}),
    ...(model3dUrl ? { model3dUrl } : {}),
  } as Product;
}

export function useFirestoreProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      setError('Firebase недоступен');
      setProducts([]);
      return;
    }

    const firestore = db;

    let cancelled = false;

    const q = query(collection(firestore, 'products'), limit(QUERY_LIMIT));

    const load = async (showLoading: boolean) => {
      if (showLoading) {
        setLoading(true);
        setError(null);
      }
      try {
        const snapshot = await getDocs(q);
        console.log('Firestore update received, docs:', snapshot.docs.length);
        const next: Product[] = [];
        snapshot.forEach((d) => {
          const raw = d.data() as Record<string, unknown>;
          if (raw.active !== true && raw.isActive !== true) return;
          const merged: Record<string, unknown> = {
            id: d.id,
            ...raw,
            imageUrl: raw.imageUrl ?? raw.image_url ?? null,
            model3dUrl:
              raw.model3dUrl ?? raw.model3d_url ?? raw.model3DUrl ?? raw.model_url ?? null,
          };
          next.push(docToProduct(d.id, merged));
        });
        if (!cancelled) {
          setProducts(next);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Не удалось загрузить товары');
          if (showLoading) {
            setProducts([]);
          }
        }
      } finally {
        if (showLoading && !cancelled) {
          setLoading(false);
        }
      }
    };

    void load(true);
    const intervalId = setInterval(() => {
      void load(false);
    }, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [reloadToken]);

  return { products, loading, error, refetch };
}
