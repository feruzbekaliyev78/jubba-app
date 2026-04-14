import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { shopUrlFromBrand } from '@/constants/shopUrls';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useLikes } from '@/context/LikesContext';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { type TrendProduct } from '@/constants/trendProducts';
import { useFirestoreProducts } from '@/hooks/useFirestoreProducts';
import { logClick } from '@/services/api';
import { productRouteParams } from '@/utils/productRouteParams';
import { shouldShow360Button } from '@/utils/show360Button';

const TREND_BRAND = '@trend';
const trendShopUrl = () => shopUrlFromBrand(TREND_BRAND);

const openTrendShop = (product?: { id: string; brand: string }) => {
  if (product) {
    void logClick(product.id, product.brand, trendShopUrl()).catch(() => {});
  }
  void Linking.openURL(trendShopUrl());
};

type TrendLookItem = {
  id: string;
  name: string;
  price: string;
  emoji: string;
  brand: string;
  purchaseUrl: string;
  category?: string;
  tag?: string;
  model3dUrl?: string;
  imageUrl?: string;
};

type TrendLook = {
  id: string;
  title: string;
  items: TrendLookItem[];
  totalPrice: number;
  likes: string;
  photos: [string, string, string, string?];
};

function trendProductImageUri(imageUrl?: string): string | undefined {
  const t = (imageUrl ?? '').trim();
  return t.length > 0 ? t : undefined;
}

/** Товар в луке показываем в чипах, если для него есть «Примерить» и/или «360°». */
function lookItemHasAnyCtaButton(item: TrendLookItem): boolean {
  if (item.tag === 'FitRoom') return true;
  return shouldShow360Button(item.category, item.tag);
}

const TREND_LOOKS: TrendLook[] = [
  {
    id: 'l1',
    title: 'Street Casual',
    items: [
      {
        id: 'l1-shoes',
        name: 'Nike Air',
        price: '320 000',
        emoji: '👟',
        brand: '@uzshop',
        purchaseUrl: 'https://instagram.com/uzshop',
        category: 'обувь',
        tag: '',
      },
      {
        id: 'l1-jeans',
        name: 'Джинсы',
        price: '190 000',
        emoji: '👖',
        brand: '@jeans_uz',
        purchaseUrl: 'https://instagram.com/jeans_uz',
        category: 'clothing',
        tag: 'FitRoom',
      },
      {
        id: 'l1-tee',
        name: 'Футболка',
        price: '89 000',
        emoji: '👕',
        brand: '@sport_uz',
        purchaseUrl: 'https://instagram.com/sport_uz',
        category: 'clothing',
        tag: 'FitRoom',
      },
    ],
    totalPrice: 599000,
    likes: '2,340',
    photos: ['👟', '👖', '👕'],
  },
  {
    id: 'l2',
    title: 'Office Minimal',
    items: [
      {
        id: 'l2-blazer',
        name: 'Пиджак',
        price: '410 000',
        emoji: '🧥',
        brand: '@suits_uz',
        purchaseUrl: 'https://instagram.com/suits_uz',
        category: 'clothing',
        tag: 'FitRoom',
      },
      {
        id: 'l2-shirt',
        name: 'Рубашка',
        price: '120 000',
        emoji: '👔',
        brand: '@fashion_uz',
        purchaseUrl: 'https://instagram.com/fashion_uz',
        category: 'clothing',
        tag: 'FitRoom',
      },
      {
        id: 'l2-loafers',
        name: 'Лоферы',
        price: '210 000',
        emoji: '👞',
        brand: '@shoes_uz',
        purchaseUrl: 'https://instagram.com/shoes_uz',
        category: 'обувь',
        tag: '',
      },
    ],
    totalPrice: 740000,
    likes: '1,892',
    photos: ['🧥', '👔', '👞'],
  },
  {
    id: 'l3',
    title: 'Evening Glow',
    items: [
      {
        id: 'l3-dress',
        name: 'Платье',
        price: '450 000',
        emoji: '👗',
        brand: '@fashion_uz',
        purchaseUrl: 'https://instagram.com/fashion_uz',
        category: 'clothing',
        tag: 'FitRoom',
      },
      {
        id: 'l3-clutch',
        name: 'Клатч',
        price: '180 000',
        emoji: '👜',
        brand: '@fashion_uz',
        purchaseUrl: 'https://instagram.com/fashion_uz',
        category: 'сумки',
        tag: '',
      },
      {
        id: 'l3-heels',
        name: 'Туфли',
        price: '290 000',
        emoji: '👠',
        brand: '@shoes_uz',
        purchaseUrl: 'https://instagram.com/shoes_uz',
        category: 'обувь',
        tag: '',
      },
    ],
    totalPrice: 920000,
    likes: '3,102',
    photos: ['👗', '👜', '👠'],
  },
];

function TrendProductCtaButtons({
  product,
  compact,
  padH,
}: {
  product: TrendProduct;
  compact?: boolean;
  /** Горизонтальная карточка: выравнивание с отступами как у строки лайков */
  padH?: boolean;
}) {
  const router = useRouter();
  const show360 = shouldShow360Button(product.category, product.tag);
  const showFitRoom = product.tag === 'FitRoom';
  if (!show360 && !showFitRoom) return null;

  const on360 = () => {
    const url = product.model3dUrl ?? '';
    if (!url.trim()) {
      Alert.alert('3D модель', '3D модель ещё генерируется. Попробуйте позже.');
      return;
    }
    router.push({
      pathname: '/model3d',
      params: {
        productId: product.id,
        modelUrl: url,
        productName: product.name,
      },
    });
  };

  const onFitRoom = () => {
    router.push({
      pathname: '/fitroom',
      params: {
        productId: product.id,
        productImage: product.imageUrl ?? '',
        productName: product.name,
      },
    });
  };

  return (
    <View style={[s.trendCtaRow, compact && s.trendCtaRowCompact, padH && s.trendCtaRowPadH]}>
      {showFitRoom && (
        <TouchableOpacity style={s.trendFitRoomBtn} onPress={onFitRoom} activeOpacity={0.85}>
          <Text style={s.trendFitRoomBtnT}>👗 Примерить</Text>
        </TouchableOpacity>
      )}
      {show360 && (
        <TouchableOpacity style={s.trendBtn360} onPress={on360} activeOpacity={0.85}>
          <Text style={s.trendBtn360T}>🔄 360°</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function LookItemCtaButtons({ item }: { item: TrendLookItem }) {
  const router = useRouter();
  const show360 = shouldShow360Button(item.category, item.tag);
  const showFitRoom = item.tag === 'FitRoom';
  if (!show360 && !showFitRoom) return null;

  const on360 = () => {
    const url = item.model3dUrl ?? '';
    if (!url.trim()) {
      Alert.alert('3D модель', '3D модель ещё генерируется. Попробуйте позже.');
      return;
    }
    router.push({
      pathname: '/model3d',
      params: {
        productId: item.id,
        modelUrl: url,
        productName: item.name,
      },
    });
  };

  const onFitRoom = () => {
    router.push({
      pathname: '/fitroom',
      params: {
        productId: item.id,
        productImage: item.imageUrl ?? '',
        productName: item.name,
      },
    });
  };

  return (
    <View style={s.lookChipCtaRow}>
      {showFitRoom ? (
        <TouchableOpacity style={s.lookChipFitBtn} onPress={onFitRoom} activeOpacity={0.85}>
          <Text style={s.lookChipFitBtnT} numberOfLines={1}>
            👗 Примерить
          </Text>
        </TouchableOpacity>
      ) : null}
      {show360 ? (
        <TouchableOpacity style={s.lookChip360Btn} onPress={on360} activeOpacity={0.85}>
          <Text style={s.lookChip360BtnT} numberOfLines={1}>
            🔄 360°
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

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
      tag: product.tag,
      category: product.category,
      imageUrl: product.imageUrl,
      model3dUrl: product.model3dUrl,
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

  const imgUri = trendProductImageUri(product.imageUrl);

  return (
    <View style={s.cardLarge}>
      <View style={s.cardLargeImage}>
        <TouchableOpacity
          style={[s.cardLargeImageInner, imgUri ? s.cardLargeImageInnerPhoto : null]}
          onPress={onPress}
          activeOpacity={0.92}
        >
          {imgUri ? (
            <Image source={{ uri: imgUri }} style={s.trendImgAbsFill} resizeMode="cover" />
          ) : (
            <Text style={s.placeholderEmojiLarge}>{product.emoji}</Text>
          )}
          <View style={s.rankBadgeRed}>
            <Text style={s.rankBadgeRedT}>#{product.rank} 🔥</Text>
          </View>
          {product.tag3d ? (
            <View style={s.badge3d}>
              <Text style={s.badge3dT}>3D · 360°</Text>
            </View>
          ) : null}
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
                tag: product.tag,
                category: product.category,
                imageUrl: product.imageUrl,
                model3dUrl: product.model3dUrl,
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
        <TrendProductCtaButtons product={product} />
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
      tag: product.tag,
      category: product.category,
      imageUrl: product.imageUrl,
      model3dUrl: product.model3dUrl,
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

  const imgUriSmall = trendProductImageUri(product.imageUrl);

  return (
    <View style={s.cardSmall}>
      <View style={s.cardSmallImage}>
        <TouchableOpacity
          style={[s.cardSmallImageInner, imgUriSmall ? s.cardSmallImageInnerPhoto : null]}
          onPress={onPress}
          activeOpacity={0.92}
        >
          {imgUriSmall ? (
            <Image source={{ uri: imgUriSmall }} style={s.trendImgAbsFill} resizeMode="cover" />
          ) : (
            <Text style={s.placeholderEmojiSmall}>{product.emoji}</Text>
          )}
          <View style={s.rankBadgeRedSmall}>
            <Text style={s.rankBadgeRedSmallT}>#{product.rank} 🔥</Text>
          </View>
          {product.tag3d ? (
            <View style={s.badge3dSmall}>
              <Text style={s.badge3dSmallT}>3D · 360°</Text>
            </View>
          ) : null}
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
                tag: product.tag,
                category: product.category,
                imageUrl: product.imageUrl,
                model3dUrl: product.model3dUrl,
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
        <TrendProductCtaButtons product={product} compact />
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
      tag: product.tag,
      category: product.category,
      imageUrl: product.imageUrl,
      model3dUrl: product.model3dUrl,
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

  const imgUriH = trendProductImageUri(product.imageUrl);

  return (
    <View style={s.cardH}>
      <View style={s.cardHImage}>
        <TouchableOpacity
          style={[s.cardHImageInner, imgUriH ? s.cardHImageInnerPhoto : null]}
          onPress={onPress}
          activeOpacity={0.92}
        >
          {imgUriH ? (
            <Image source={{ uri: imgUriH }} style={s.trendImgAbsFill} resizeMode="cover" />
          ) : (
            <Text style={s.placeholderEmojiH}>{product.emoji}</Text>
          )}
          <View style={s.rankBadgeRedH}>
            <Text style={s.rankBadgeRedHT}>#{product.rank} 🔥</Text>
          </View>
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
                tag: product.tag,
                category: product.category,
                imageUrl: product.imageUrl,
                model3dUrl: product.model3dUrl,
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
      <TrendProductCtaButtons product={product} compact padH />
      <Text style={s.likesLineH}>❤️ {likeLabel}</Text>
    </View>
  );
}

function LookCard({ look }: { look: TrendLook }) {
  const router = useRouter();
  const { toggleLike, getLikeCount, hasLiked, formatLikeCount } = useLikes();
  const { addToCart } = useCart();
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liked = hasLiked(look.id);
  const likeLabel = formatLikeCount(getLikeCount(look.id));

  const ctaItems = useMemo(() => look.items.filter(lookItemHasAnyCtaButton), [look.items]);

  const openLookProduct = (item: TrendLookItem) => {
    router.push({
      pathname: '/product',
      params: productRouteParams({
        id: item.id,
        name: item.name,
        price: item.price,
        emoji: item.emoji,
        brand: item.brand,
        tag: item.tag ?? 'Онлайн',
        category: item.category,
        imageUrl: item.imageUrl,
        model3dUrl: item.model3dUrl,
      }),
    });
  };

  const addAllLookItemsToCart = () => {
    look.items.forEach((item) => {
      addToCart({
        id: item.id,
        name: item.name,
        brand: item.brand,
        price: priceTextToNumber(item.price),
        emoji: item.emoji,
        purchaseUrl: item.purchaseUrl,
        tag: item.tag,
        category: item.category,
        imageUrl: item.imageUrl,
        model3dUrl: item.model3dUrl,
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
          {look.photos.map((ph, i) => {
            const item = look.items[i];
            const cellUri = item?.imageUrl?.trim();
            return (
              <View key={`${look.id}-collage-${i}`} style={s.lookSquare}>
                {cellUri ? (
                  <Image source={{ uri: cellUri }} style={s.lookSquareImage} resizeMode="cover" />
                ) : (
                  <Text style={s.lookSquareEmoji}>{item?.emoji ?? ph}</Text>
                )}
              </View>
            );
          })}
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
      {ctaItems.length > 0 ? (
        <View style={s.lookItemChipsRow}>
          {ctaItems.map((item) => {
            const chipUri = (item.imageUrl ?? '').trim();
            return (
              <View key={item.id} style={s.lookItemChip}>
                <TouchableOpacity
                  style={s.lookItemChipMain}
                  onPress={() => openLookProduct(item)}
                  activeOpacity={0.85}
                >
                  <View style={s.lookItemChipThumb}>
                    {chipUri ? (
                      <Image source={{ uri: chipUri }} style={s.lookItemChipThumbImg} resizeMode="cover" />
                    ) : (
                      <Text style={s.lookItemChipEmoji}>{item.emoji}</Text>
                    )}
                  </View>
                  <Text style={s.lookItemChipName} numberOfLines={2}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
                <LookItemCtaButtons item={item} />
              </View>
            );
          })}
        </View>
      ) : null}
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
        category: p.category,
        tag: p.tag,
        model3dUrl: p.model3dUrl,
        imageUrl: p.imageUrl,
      })),
    [firestoreProducts]
  );

  const p1 = trendProducts[0];
  const p2 = trendProducts[1];
  const p3 = trendProducts[2];
  const rest = trendProducts.slice(3);

  const openProduct = (p: TrendProduct) => {
    const tag = p.tag ?? (p.tag3d ? '3D · 360°' : `#${p.rank}`);
    router.push({
      pathname: '/product',
      params: productRouteParams({
        id: p.id,
        name: p.name,
        price: p.price,
        emoji: p.emoji,
        brand: '@trend',
        tag,
        category: p.category,
        model3dUrl: p.model3dUrl,
        imageUrl: p.imageUrl,
      }),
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
    overflow: 'hidden',
    position: 'relative',
  },
  cardLargeImageInnerPhoto: {
    paddingVertical: 0,
  },
  trendImgAbsFill: {
    ...StyleSheet.absoluteFillObject,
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
    zIndex: 2,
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
    zIndex: 2,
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
  trendCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  trendCtaRowCompact: {
    marginTop: 8,
    gap: 8,
  },
  trendCtaRowPadH: {
    paddingHorizontal: 10,
  },
  trendFitRoomBtn: {
    flex: 1,
    minWidth: 120,
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  trendFitRoomBtnT: {
    color: '#4A90E2',
    fontSize: 13,
    fontWeight: '800',
  },
  trendBtn360: {
    flex: 1,
    minWidth: 120,
    backgroundColor: '#F5F0FF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  trendBtn360T: {
    color: '#8B5CF6',
    fontSize: 13,
    fontWeight: '800',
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
    overflow: 'hidden',
    position: 'relative',
  },
  cardSmallImageInnerPhoto: {
    paddingVertical: 0,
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
    zIndex: 2,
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
    zIndex: 2,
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
    overflow: 'hidden',
    position: 'relative',
  },
  cardHImageInnerPhoto: {
    paddingVertical: 0,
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
    zIndex: 2,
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
    overflow: 'hidden',
  },
  lookSquareImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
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
  lookItemChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  lookItemChip: {
    width: '48%',
    minWidth: 148,
    flexGrow: 1,
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    padding: 8,
    gap: 6,
  },
  lookItemChipMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lookItemChipThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#EEE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lookItemChipThumbImg: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  lookItemChipEmoji: {
    fontSize: 20,
  },
  lookItemChipName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
  },
  lookChipCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  lookChipFitBtn: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  lookChipFitBtnT: {
    color: '#4A90E2',
    fontSize: 10,
    fontWeight: '800',
  },
  lookChip360Btn: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#F5F0FF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  lookChip360BtnT: {
    color: '#8B5CF6',
    fontSize: 10,
    fontWeight: '800',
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
