/** Поля для expo-router `/product` — всегда строки (пустые, если данных нет). */
export type ProductRouteInput = {
  id: string;
  name: string;
  price: string;
  emoji: string;
  brand: string;
  tag: string;
  category?: string | null;
  imageUrl?: string | null;
  model3dUrl?: string | null;
};

export function productRouteParams(p: ProductRouteInput): Record<string, string> {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    emoji: p.emoji,
    brand: p.brand,
    tag: p.tag,
    category: p.category ?? '',
    imageUrl: p.imageUrl ?? '',
    model3dUrl: p.model3dUrl ?? '',
  };
}
