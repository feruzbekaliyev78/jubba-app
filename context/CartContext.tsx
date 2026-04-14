import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type CartItem = {
  id: string;
  name: string;
  brand: string;
  price: number;
  emoji: string;
  purchaseUrl: string;
  tag?: string;
  category?: string;
  imageUrl?: string;
  model3dUrl?: string;
};

export function priceTextToNumber(price: string): number {
  return parseInt(price.replace(/\s/g, ''), 10) || 0;
}

type CartContextValue = {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'purchaseUrl'> & { purchaseUrl?: string }) => void;
  removeFromCart: (productId: string) => void;
};

const DEFAULT_PURCHASE = 'https://example.com/buy';

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((item: Omit<CartItem, 'purchaseUrl'> & { purchaseUrl?: string }) => {
    setItems((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      return [
        ...prev,
        {
          ...item,
          purchaseUrl: item.purchaseUrl ?? DEFAULT_PURCHASE,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((x) => x.id !== productId));
  }, []);

  const value = useMemo(
    () => ({
      items,
      addToCart,
      removeFromCart,
    }),
    [items, addToCart, removeFromCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
