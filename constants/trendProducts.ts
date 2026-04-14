/** Луки (look.items) задаются в `app/(tabs)/trend.tsx` — константа `TREND_LOOKS`. */

export type TrendProduct = {
  id: string;
  rank: number;
  name: string;
  price: string;
  emoji: string;
  likes: string;
  tag3d?: boolean;
  category?: string;
  tag?: string;
  model3dUrl?: string;
  imageUrl?: string;
};

export const TREND_PRODUCTS: TrendProduct[] = [
  { id: '1', rank: 1, name: 'Nike Air Force 1', price: '320 000', emoji: '👟', likes: '1,240', tag3d: true },
  { id: '2', rank: 2, name: 'Ray-Ban Classic', price: '95 000', emoji: '😎', likes: '987' },
  { id: '3', rank: 3, name: "Levi's 501", price: '190 000', emoji: '👖', likes: '876' },
  { id: '4', rank: 4, name: 'Rolex Submariner', price: '280 000', emoji: '⌚', likes: '654' },
  { id: '5', rank: 5, name: 'Adidas Hoodie', price: '150 000', emoji: '👕', likes: '543' },
];
