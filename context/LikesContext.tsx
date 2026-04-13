import { PRODUCTS } from '@/constants/products';
import { TREND_PRODUCTS } from '@/constants/trendProducts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

function parseLikeString(s: string): number {
  const n = parseInt(String(s).replace(/,/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

export function formatLikeCount(n: number): string {
  return n.toLocaleString('en-US');
}

function getBaseLikeCount(productId: string): number {
  const fromCatalog = PRODUCTS.find((p) => p.id === productId);
  if (fromCatalog) return parseLikeString(fromCatalog.likes);
  const fromTrend = TREND_PRODUCTS.find((p) => p.id === productId);
  if (fromTrend) return parseLikeString(fromTrend.likes);
  const fromLooks: Record<string, number> = {
    l1: 2340,
    l2: 1892,
    l3: 3102,
    'look-1': 2340,
    'look-2': 1892,
    'look-3': 3102,
  };
  if (fromLooks[productId]) return fromLooks[productId];
  return 0;
}

type LikesContextValue = {
  toggleLike: (productId: string) => void;
  getLikeCount: (productId: string) => number;
  hasLiked: (productId: string) => boolean;
  formatLikeCount: typeof formatLikeCount;
};

const LikesContext = createContext<LikesContextValue | null>(null);

export function LikesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [likedById, setLikedById] = useState<Record<string, true>>({});

  const storageKey = useMemo(
    () => `jubba.likes.${user?.phone ?? 'guest'}`,
    [user?.phone]
  );

  useEffect(() => {
    let isMounted = true;

    const hydrateLikes = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) {
          if (isMounted) {
            setLikedById({});
          }
          return;
        }
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) {
          const next: Record<string, true> = {};
          parsed.forEach((id) => {
            if (typeof id === 'string' && id.length > 0) {
              next[id] = true;
            }
          });
          setLikedById(next);
          return;
        }
        setLikedById({});
      } catch (error) {
        console.warn('Failed to hydrate likes state', error);
        if (isMounted) {
          setLikedById({});
        }
      }
    };

    hydrateLikes();

    return () => {
      isMounted = false;
    };
  }, [storageKey]);

  const toggleLike = useCallback((productId: string) => {
    setLikedById((prev) => {
      const next = { ...prev };
      if (next[productId]) {
        delete next[productId];
      } else {
        next[productId] = true;
      }
      const ids = Object.keys(next);
      void AsyncStorage.setItem(storageKey, JSON.stringify(ids)).catch((error) => {
        console.warn('Failed to persist likes state', error);
      });
      return next;
    });
  }, [storageKey]);

  const hasLiked = useCallback(
    (productId: string) => Boolean(likedById[productId]),
    [likedById]
  );

  const getLikeCount = useCallback(
    (productId: string) => getBaseLikeCount(productId) + (likedById[productId] ? 1 : 0),
    [likedById]
  );

  const value = useMemo(
    () => ({
      toggleLike,
      getLikeCount,
      hasLiked,
      formatLikeCount,
    }),
    [toggleLike, getLikeCount, hasLiked]
  );

  return <LikesContext.Provider value={value}>{children}</LikesContext.Provider>;
}

export function useLikes(): LikesContextValue {
  const ctx = useContext(LikesContext);
  if (!ctx) {
    throw new Error('useLikes must be used within LikesProvider');
  }
  return ctx;
}
