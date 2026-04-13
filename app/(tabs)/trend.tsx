import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { shopUrlFromBrand } from '@/constants/shopUrls';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useLikes } from '@/context/LikesContext';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { type TrendProduct } from '@/constants/trendProducts';
import { useFirestoreProducts } from '@/hooks/useFirestoreProducts';
import { logClick } from '@/services/api';

const TREND_BRAND = '@trend';
const trendShopUrl = () => shopUrlFromBrand(TREND_BRAND);

const openTrendShop = (product?: { id: string; brand: string }) => {
  if (product) {
    void logClick(product.id, product.brand, trendShopUrl()).catch(() => {});
  }
  void Linking.openURL(trendShopUrl());
};

type TrendLook = {
  id: string;
  title: string;
  items: Array<{
    id: string;
    name: string;
    price: string;
    emoji: string;
    brand: string;
    purchaseUrl: string;
  }>;
  totalPrice: number;
  likes: string;
  photos: [string, string, string, string?];
};

const TREND_LOOKS: TrendLook[] = [
  {
    id: 'l1',
    title: 'Street Casual',
    items: [
      { id: 'l1-shoes', name: 'Nike Air', price: '320 000', emoji: '👟', brand: '@uzshop', purchaseUrl: 'https://instagram.com/uzshop' },
      { id: 'l1-jeans', name: 'Джинсы', price: '190 000', emoji: '👖', brand: '@jeans_uz', purchaseUrl: 'https://instagram.com/jeans_uz' },
      { id: 'l1-tee', name: 'Футболка', price: '89 000', emoji: '👕', brand: '@sport_uz', purchaseUrl: 'https://instagram.com/sport_uz' },
    ],
    totalPrice: 599000,
    likes: '2,340',
    photos: ['👟', '👖', '👕'],
  },
  {
    id: 'l2',
    title: 'Office Minimal',
    items: [
      { id: 'l2-blazer', name: 'Пиджак', price: '410 000', emoji: '🧥', brand: '@suits_uz', purchaseUrl: 'https://instagram.com/suits_uz' },
      { id: 'l2-shirt', name: 'Рубашка', price: '120 000', emoji: '👔', brand: '@fashion_uz', purchaseUrl: 'https://instagram.com/fashion_uz' },
      { id: 'l2-loafers', name: 'Лоферы', price: '210 000', emoji: '👞', brand: '@shoes_uz', purchaseUrl: 'https://instagram.com/shoes_uz' },
    ],
    totalPrice: 740000,
    likes: '1,892',
    photos: ['🧥', '👔', '👞'],
  },
  {
    id: 'l3',
    title: 'Evening Glow',
    items: [
      { id: 'l3-dress', name: 'Платье', price: '450 000', emoji: '👗', brand: '@fashion_uz', purchaseUrl: 'https://instagram.com/fashion_uz' },
      { id: 'l3-clutch', name: 'Клатч', price: '180 000', emoji: '👜', brand: '@fashion_uz', purchaseUrl: 'https://instagram.com/fashion_uz' },
      { id: 'l3-heels', name: 'Туфли', price: '290 000', emoji: '👠', brand: '@shoes_uz', purchaseUrl: 'https://instagram.com/shoes_uz' },
    ],
    totalPrice: 920000,
    likes: '3,102',
    photos: ['👗', '👜', '👠'],
  },
];

function ProductCardLarge({
  product,
  onPress,
}: {
  product: TrendProduct;
  onPress: () => void;
}) {
  const { toggleLike, getLikeCount, hasLiked } = useLikes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const likeLabel = String(getLikeCount(product.id));
  const liked = hasLiked(product.id);
  const fav = isFavorite(product.id);
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLine = () =>
    addToCart({
      id: `trend-${product.id}`,
      name: product.name,
      brand: TREND_BRAND,
      price: priceTextToNumber(product.price),
      emoji: product.emoji,
      purchaseUrl: trendShopUrl(),
    });

  const onAddToCart = () => {
    addLine();
    setAddedToCart(true);
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
    }
    cartTimeoutRef.current = setTimeout(() => {
      setAddedToCart(false);
    }, 1500);
  };

  useEffect(
    () => () => {
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
      }
    },
    []
  );

  return (
    <View style={s.cardLarge}>
      <View style={s.cardLargeImage}>
        <TouchableOpacity
          style={s.cardLargeImageInner}
          onPress={onPress}
          activeOpacity={0.92}
        >
          <View style={s.rankBadgeRed}>
            <Text style={s.rankBadgeRedT}>#{product.rank} 🔥</Text>
          </View>
          {product.tag3d ? (
            <View style={s.badge3d}>
              <Text style={s.badge3dT}>3D · 360°</Text>
            </View>
          ) : null}
          <Text style={s.placeholderEmojiLarge}>{product.emoji}</Text>
        </TouchableOpacity>
        <View style={s.likeBookmarkWrap}>
          <TouchableOpacity
            style={s.bookmarkBtnTrend}
            onPress={() =>
              toggleFavorite({
                id: product.id,
                name: product.name,
                price: product.price,
                emoji: product.emoji,
                brand: TREND_BRAND,
              })
            }
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={fav ? '#111' : '#666'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.likeBtnTrend}
            onPress={() => toggleLike(product.id)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? '#FF3B30' : '#666'} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={s.cardLargeFooter}>
        <View style={s.cardTitleRow}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onPress} activeOpacity={0.92}>
            <Text style={s.productNameLarge} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={s.productPrice}>{product.price} сум</Text>
          </TouchableOpacity>
          <View style={s.cardFooterBtns}>
            <TouchableOpacity
              style={[s.iconCartBtn, addedToCart && s.iconCartBtnAdded]}
              onPress={onAddToCart}
              activeOpacity={0.85}
            >
              {addedToCart ? (
                <Text style={s.addedTick}>✓</Text>
              ) : (
                <Ionicons name="bag-handle-outline" size={20} color="#111" />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={s.buyBtn}
              onPress={() => openTrendShop({ id: product.id, brand: TREND_BRAND })}
              activeOpacity={0.85}
            >
              <Text style={s.buyBtnT}>Купить</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={s.likesLine}>❤️ {likeLabel}</Text>
      </View>
    </View>
  );
}

function ProductCardSmall({
  product,
  onPress,
}: {
  product: TrendProduct;
  onPress: () => void;
}) {
  const { toggleLike, getLikeCount, hasLiked } = useLikes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const likeLabel = String(getLikeCount(product.id));
  const liked = hasLiked(product.id);
  const fav = isFavorite(product.id);
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLine = () =>
    addToCart({
      id: `trend-${product.id}`,
      name: product.name,
      brand: TREND_BRAND,
      price: priceTextToNumber(product.price),
      emoji: product.emoji,
      purchaseUrl: trendShopUrl(),
    });

  const onAddToCart = () => {
    addLine();
    setAddedToCart(true);
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
    }
    cartTimeoutRef.current = setTimeout(() => {
      setAddedToCart(false);
    }, 1500);
  };

  useEffect(
    () => () => {
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
      }
    },
    []
  );

  return (
    <View style={s.cardSmall}>
      <View style={s.cardSmallImage}>
        <TouchableOpacity style={s.cardSmallImageInner} onPress={onPress} activeOpacity={0.92}>
          <View style={s.rankBadgeRedSmall}>
            <Text style={s.rankBadgeRedSmallT}>#{product.rank} 🔥</Text>
          </View>
          {product.tag3d ? (
            <View style={s.badge3dSmall}>
              <Text style={s.badge3dSmallT}>3D · 360°</Text>
            </View>
          ) : null}
          <Text style={s.placeholderEmojiSmall}>{product.emoji}</Text>
        </TouchableOpacity>
        <View style={s.likeBookmarkWrapSmall}>
          <TouchableOpacity
            style={s.bookmarkBtnTrendSmall}
            onPress={() =>
              toggleFavorite({
                id: product.id,
                name: product.name,
                price: product.price,
                emoji: product.emoji,
                brand: TREND_BRAND,
              })
            }
          >
            <Ionicons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={16}
              color={fav ? '#111' : '#666'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.likeBtnTrendSmall}
            onPress={() => toggleLike(product.id)}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={18} color={liked ? '#FF3B30' : '#666'} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={s.cardSmallFooter}>
        <TouchableOpacity onPress={onPress} activeOpacity={0.92}>
          <Text style={s.productNameSmall} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={s.productPriceSmall}>{product.price} сум</Text>
        </TouchableOpacity>
        <View style={s.smallActions}>
          <View style={s.cardFooterBtnsSmall}>
            <TouchableOpacity
              style={[s.iconCartBtnSmall, addedToCart && s.iconCartBtnAdded]}
              onPress={onAddToCart}
              activeOpacity={0.85}
            >
              {addedToCart ? (
                <Text style={s.addedTickSmall}>✓</Text>
              ) : (
                <Ionicons name="bag-handle-outline" size={18} color="#111" />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={s.buyBtnSmall}
              onPress={() => openTrendShop({ id: product.id, brand: TREND_BRAND })}
              activeOpacity={0.85}
            >
              <Text style={s.buyBtnSmallT}>Купить</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={s.likesLineSmall}>❤️ {likeLabel}</Text>
      </View>
    </View>
  );
}

function ProductCardHorizontal({
  product,
  onPress,
}: {
  product: TrendProduct;
  onPress: () => void;
}) {
  const { toggleLike, getLikeCount, hasLiked } = useLikes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const likeLabel = String(getLikeCount(product.id));
  const liked = hasLiked(product.id);
  const fav = isFavorite(product.id);
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLine = () =>
    addToCart({
      id: `trend-${product.id}`,
      name: product.name,
      brand: TREND_BRAND,
      price: priceTextToNumber(product.price),
      emoji: product.emoji,
      purchaseUrl: trendShopUrl(),
    });

  const onAddToCart = () => {
    addLine();
    setAddedToCart(true);
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
    }
    cartTimeoutRef.current = setTimeout(() => {
      setAddedToCart(false);
    }, 1500);
  };

  useEffect(
    () => () => {
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
      }
    },
    []
  );

  return (
    <View style={s.cardH}>
      <View style={s.cardHImage}>
        <TouchableOpacity style={s.cardHImageInner} onPress={onPress} activeOpacity={0.92}>
          <View style={s.rankBadgeRedH}>
            <Text style={s.rankBadgeRedHT}>#{product.rank} 🔥</Text>
          </View>
          <Text style={s.placeholderEmojiH}>{product.emoji}</Text>
        </TouchableOpacity>
        <View style={s.likeBookmarkWrapH}>
          <TouchableOpacity
            style={s.bookmarkBtnTrendH}
            onPress={() =>
              toggleFavorite({
                id: product.id,
                name: product.name,
                price: product.price,
                emoji: product.emoji,
                brand: TREND_BRAND,
              })
            }
          >
            <Ionicons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={16}
              color={fav ? '#111' : '#666'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.likeBtnTrendH}
            onPress={() => toggleLike(product.id)}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={16} color={liked ? '#FF3B30' : '#666'} />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity onPress={onPress} activeOpacity={0.92}>
        <Text style={s.productNameH} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={s.productPriceH}>{product.price} сум</Text>
      </TouchableOpacity>
      <View style={s.cardFooterBtnsH}>
        <TouchableOpacity
          style={[s.iconCartBtnH, addedToCart && s.iconCartBtnAdded]}
          onPress={onAddToCart}
          activeOpacity={0.85}
        >
          {addedToCart ? (
            <Text style={s.addedTickSmall}>✓</Text>
          ) : (
            <Ionicons name="bag-handle-outline" size={18} color="#111" />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={s.buyBtnH}
          onPress={() => openTrendShop({ id: product.id, brand: TREND_BRAND })}
          activeOpacity={0.85}
        >
          <Text style={s.buyBtnHT}>Купить</Text>
        </TouchableOpacity>
      </View>
      <Text style={s.likesLineH}>❤️ {likeLabel}</Text>
    </View>
  );
}

function LookCard({ look }: { look: TrendLook }) {
  const { toggleLike, getLikeCount, hasLiked, formatLikeCount } = useLikes();
  const { addToCart } = useCart();
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liked = hasLiked(look.id);
  const likeLabel = formatLikeCount(getLikeCount(look.id));

  const addAllLookItemsToCart = () => {
    look.items.forEach((item) => {
      addToCart({
        id: item.id,
        name: item.name,
        brand: item.brand,
        price: priceTextToNumber(item.price),
        emoji: item.emoji,
        purchaseUrl: item.purchaseUrl,
      });
    });

    setAddedToCart(true);
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
    }
    cartTimeoutRef.current = setTimeout(() => {
      setAddedToCart(false);
    }, 1500);

    Alert.alert('Готово', 'Все товары добавлены в корзину!');
  };

  useEffect(
    () => () => {
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
      }
    },
    []
  );

  return (
    <View style={s.lookCard}>
      <View style={s.lookHeaderRow}>
        <View style={s.lookCollage}>
          {look.photos.map((ph, i) => (
            <View key={i} style={s.lookSquare}>
              <Text style={s.lookSquareEmoji}>{ph}</Text>
            </View>
          ))}
        </View>
        <TouchableOpacity
          style={s.likeBtnLook}
          onPress={() => toggleLike(look.id)}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? '#FF3B30' : '#888'} />
        </TouchableOpacity>
      </View>
      <Text style={s.lookTitle}>{look.title}</Text>
      <Text style={s.lookComposition}>
        {look.items.map((item) => `${item.name} ${Math.round(priceTextToNumber(item.price) / 1000)}к`).join(' · ')}
      </Text>
      <Text style={s.lookTotal}>{look.totalPrice.toLocaleString('ru-RU')} сум</Text>
      <View style={s.lookActions}>
        <TouchableOpacity
          style={[s.cartLookBtn, addedToCart && s.iconCartBtnAdded]}
          onPress={addAllLookItemsToCart}
          activeOpacity={0.85}
        >
          {addedToCart ? (
            <Text style={s.addedTick}>✓</Text>
          ) : (
            <Ionicons name="bag-handle-outline" size={20} color="#111" />
          )}
        </TouchableOpacity>
        <TouchableOpacity style={s.buyAllBtn} onPress={addAllLookItemsToCart} activeOpacity={0.85}>
          <Text style={s.buyAllBtnT}>Купить всё</Text>
        </TouchableOpacity>
      </View>
      <Text style={s.lookLikes}>❤️ {likeLabel}</Text>
    </View>
  );
}

export default function TrendScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<'products' | 'looks'>('products');
  const { products: firestoreProducts, loading, error } = useFirestoreProducts();

  const trendProducts: TrendProduct[] = useMemo(
    () =>
      firestoreProducts.map((p, index) => ({
        id: p.id,
        rank: index + 1,
        name: p.name,
        price: p.price,
        emoji: p.emoji,
        likes: p.likes,
        tag3d: p.tag === '3D · 360°',
      })),
    [firestoreProducts]
  );

  const p1 = trendProducts[0];
  const p2 = trendProducts[1];
  const p3 = trendProducts[2];
  const rest = trendProducts.slice(3);

  const openProduct = (p: TrendProduct) => {
    router.push({
      pathname: '/product',
      params: {
        id: p.id,
        name: p.name,
        price: p.price,
        emoji: p.emoji,
        brand: '@trend',
        tag: p.tag3d ? '3D · 360°' : `#${p.rank}`,
      },
    });
  };

  return (
    <View style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <Text style={s.screenTitle}>⚡ Тренд</Text>
        {loading && <Text style={{ color: '#999', fontSize: 13, marginBottom: 12 }}>Загрузка...</Text>}
        {error && <Text style={{ color: '#E53935', fontSize: 13, marginBottom: 12 }}>Ошибка: {error}</Text>}

        <View style={s.tabRow}>
          <TouchableOpacity
            style={[s.tabBtn, mode === 'products' && s.tabBtnActive]}
            onPress={() => setMode('products')}
            activeOpacity={0.85}
          >
            <Text style={[s.tabBtnT, mode === 'products' && s.tabBtnTActive]}>Товары</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tabBtn, mode === 'looks' && s.tabBtnActive]}
            onPress={() => setMode('looks')}
            activeOpacity={0.85}
          >
            <Text style={[s.tabBtnT, mode === 'looks' && s.tabBtnTActive]}>Луки</Text>
          </TouchableOpacity>
        </View>

        {mode === 'products' ? (
          <View style={s.productsBlock}>
            {p1 && <ProductCardLarge product={p1} onPress={() => openProduct(p1)} />}

            <View style={s.rowTwo}>
              {p2 && <View style={s.half}><ProductCardSmall product={p2} onPress={() => openProduct(p2)} /></View>}
              {p3 && <View style={s.half}><ProductCardSmall product={p3} onPress={() => openProduct(p3)} /></View>}
            </View>

            <View style={s.hRow}>
              {rest.map((item) => (
                <View key={item.id} style={s.hItemWrap}>
                  <ProductCardHorizontal product={item} onPress={() => openProduct(item)} />
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={s.looksBlock}>
            {TREND_LOOKS.map((look) => (
              <LookCard key={look.id} look={look} />
            ))}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 16,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  tabBtnActive: {
    backgroundColor: '#111111',
  },
  tabBtnT: {
    fontSize: 15,
    fontWeight: '700',
    color: '#999999',
  },
  tabBtnTActive: {
    color: '#FFFFFF',
  },
  productsBlock: {},
  looksBlock: {
    gap: 16,
  },
  rowTwo: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  half: {
    flex: 1,
  },
  hRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  hItemWrap: {
    width: '47%',
  },

  cardLarge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardLargeImage: {
    backgroundColor: '#F7F7F7',
    minHeight: 220,
    position: 'relative',
  },
  cardLargeImageInner: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  likeBookmarkWrap: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookmarkBtnTrend: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  likeBtnTrend: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cardFooterBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCartBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCartBtnAdded: {
    backgroundColor: '#E9F8EF',
  },
  addedTick: {
    color: '#1E9E55',
    fontSize: 16,
    fontWeight: '800',
  },
  rankBadgeRed: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#E53935',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  rankBadgeRedT: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  badge3d: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#111111',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badge3dT: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  placeholderEmojiLarge: {
    fontSize: 100,
  },
  cardLargeFooter: {
    padding: 16,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  productNameLarge: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111111',
  },
  productPrice: {
    fontSize: 14,
    color: '#888888',
    marginTop: 4,
  },
  buyBtn: {
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  buyBtnT: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  likesLine: {
    fontSize: 14,
    color: '#666666',
  },

  cardSmall: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSmallImage: {
    backgroundColor: '#F7F7F7',
    minHeight: 120,
    position: 'relative',
  },
  cardSmallImageInner: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  likeBookmarkWrapSmall: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookmarkBtnTrendSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  likeBtnTrendSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cardFooterBtnsSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconCartBtnSmall: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedTickSmall: {
    color: '#1E9E55',
    fontSize: 14,
    fontWeight: '800',
  },
  rankBadgeRedSmall: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#E53935',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rankBadgeRedSmallT: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  badge3dSmall: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#111111',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badge3dSmallT: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  placeholderEmojiSmall: {
    fontSize: 56,
  },
  cardSmallFooter: {
    padding: 10,
  },
  productNameSmall: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111111',
    minHeight: 34,
  },
  productPriceSmall: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
    marginBottom: 8,
  },
  smallActions: {
    marginBottom: 6,
  },
  buyBtnSmall: {
    alignSelf: 'flex-start',
    backgroundColor: '#111111',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  buyBtnSmallT: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  likesLineSmall: {
    fontSize: 12,
    color: '#666666',
  },

  cardH: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    paddingBottom: 12,
    width: '100%',
  },
  cardHImage: {
    backgroundColor: '#F7F7F7',
    height: 120,
    position: 'relative',
  },
  cardHImageInner: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeBookmarkWrapH: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookmarkBtnTrendH: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  likeBtnTrendH: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cardFooterBtnsH: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  iconCartBtnH: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeRedH: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#E53935',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rankBadgeRedHT: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  placeholderEmojiH: {
    fontSize: 52,
  },
  productNameH: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111111',
    paddingHorizontal: 10,
    marginTop: 8,
    minHeight: 32,
  },
  productPriceH: {
    fontSize: 12,
    color: '#888888',
    paddingHorizontal: 10,
    marginTop: 2,
  },
  buyBtnH: {
    flex: 1,
    backgroundColor: '#111111',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  buyBtnHT: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  likesLineH: {
    fontSize: 12,
    color: '#666666',
    paddingHorizontal: 10,
    marginTop: 8,
  },

  lookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    padding: 16,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  lookHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  lookCollage: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  likeBtnLook: {
    paddingTop: 2,
  },
  lookActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  cartLookBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookSquare: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookSquareEmoji: {
    fontSize: 36,
  },
  lookTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 6,
  },
  lookComposition: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 8,
  },
  lookTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111111',
    marginBottom: 12,
  },
  buyAllBtn: {
    flex: 1,
    backgroundColor: '#111111',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  buyAllBtnT: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  lookLikes: {
    fontSize: 14,
    color: '#666666',
  },
});
