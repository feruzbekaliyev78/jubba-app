import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import type { Product } from '@/constants/products';
import { shopUrlFromBrand } from '@/constants/shopUrls';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useLikes } from '@/context/LikesContext';
import { logClick } from '@/services/api';
import { productRouteParams } from '@/utils/productRouteParams';
import { shouldShow360Button } from '@/utils/show360Button';

export default function HomeProductCard({
  p,
  variant = 'default',
  source,
}: {
  p: Product;
  variant?: 'default' | 'grid' | 'premium' | 'premiumHero';
  source?: 'home' | 'catalog' | string;
}) {
  const router = useRouter();
  const { toggleLike, getLikeCount, formatLikeCount, hasLiked } = useLikes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const saved = isFavorite(p.id);
  const liked = hasLiked(p.id);
  const likeLabel = formatLikeCount(getLikeCount(p.id));
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openProduct = () =>
    router.push({
      pathname: '/product',
      params: productRouteParams({
        id: p.id,
        name: p.name,
        price: p.price,
        emoji: p.emoji,
        brand: p.brand,
        tag: p.tag,
        category: p.category,
        imageUrl: p.imageUrl,
        model3dUrl: p.model3dUrl,
      }),
    });

  const openModel3d = () => {
    const url = p.model3dUrl ?? '';
    if (!url.trim()) {
      Alert.alert('3D модель', '3D модель ещё генерируется. Попробуйте позже.');
      return;
    }
    router.push({
      pathname: '/model3d',
      params: {
        productId: p.id,
        modelUrl: url,
        productName: p.name,
      },
    });
  };

  const openFitRoom = () =>
    router.push({
      pathname: '/fitroom',
      params: {
        productId: p.id,
        productImage: p.imageUrl ?? '',
        productName: p.name,
      },
    });

  const addLineToCart = () => {
    addToCart({
      id: p.id,
      name: p.name,
      brand: p.brand,
      price: priceTextToNumber(p.price),
      emoji: p.emoji,
      purchaseUrl: shopUrlFromBrand(p.brand),
      tag: p.tag,
      category: p.category,
      imageUrl: p.imageUrl,
      model3dUrl: p.model3dUrl,
    });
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

  const openShopUrl = () => {
    void logClick(p.id, p.brand, shopUrlFromBrand(p.brand)).catch(() => {});
    const url = shopUrlFromBrand(p.brand);
    void Linking.openURL(url);
  };

  const handleShare = async () => {
    await Share.share({
      message: `Смотри этот товар в JUBBA — ${p.name} за ${p.price} сум! 🛍️`,
    });
  };

  const productTag = String(p.tag);
  const isFitRoom = productTag === 'FitRoom';
  const show360Button = shouldShow360Button(p.category, p.tag);

  const isGrid = variant === 'grid';
  const isPremium = variant === 'premium' || variant === 'premiumHero';
  const isPremiumHero = variant === 'premiumHero';

  if (isPremium) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[s.premiumCard, isPremiumHero ? s.premiumHero : s.premiumGrid]}
        onPress={openProduct}
      >
        <View style={s.premiumTopRow}>
          <View style={s.premiumBadge}>
            <Text style={s.premiumBadgeText}>{p.tag}</Text>
          </View>
          <View style={s.premiumActions}>
            <TouchableOpacity
              style={s.premiumIconButton}
              onPress={() => toggleLike(p.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Лайки: ${likeLabel}`}
            >
              <Ionicons name={liked ? 'heart' : 'heart-outline'} size={18} color={liked ? '#FF4D4F' : '#fff'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={s.premiumIconButton}
              onPress={() =>
                toggleFavorite({
                  id: p.id,
                  name: p.name,
                  price: p.price,
                  emoji: p.emoji,
                  brand: p.brand,
                  tag: p.tag,
                  category: p.category,
                  imageUrl: p.imageUrl,
                  model3dUrl: p.model3dUrl,
                })
              }
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={saved ? 'Убрать из избранного' : 'В избранное'}
            >
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={s.premiumIconButton}
              onPress={addLineToCart}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="В корзину"
            >
              <Ionicons name="bag-handle-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {p.imageUrl ? (
          <Image
            source={{ uri: p.imageUrl }}
            style={[s.premiumImage, isPremiumHero && s.premiumImageHero]}
            resizeMode="cover"
          />
        ) : (
          <Text style={[s.premiumEmoji, isPremiumHero && s.premiumEmojiHero]}>{p.emoji}</Text>
        )}

        <View style={s.premiumOverlay}>
          <Text style={s.premiumName} numberOfLines={1}>
            {p.name}
          </Text>
          <Text style={s.premiumPrice}>{p.price} сум</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[s.card, isGrid && s.cardGrid]}>
      <View style={s.cardTop}>
        <View style={s.tag3d}>
          <Text style={s.tag3dT}>{p.tag}</Text>
        </View>
        <View style={s.cardTopRight}>
          <TouchableOpacity
            style={s.heartBtn}
            onPress={() => toggleLike(p.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Лайки: ${likeLabel}`}
          >
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={isGrid ? 18 : 22}
              color={liked ? '#FF3B30' : '#888'}
            />
            <Text style={[s.likeCount, isGrid && s.likeCountGrid]} numberOfLines={1}>
              {likeLabel}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.bookmarkBtn}
            onPress={() =>
              toggleFavorite({
                id: p.id,
                name: p.name,
                price: p.price,
                emoji: p.emoji,
                brand: p.brand,
                tag: p.tag,
                category: p.category,
                imageUrl: p.imageUrl,
                model3dUrl: p.model3dUrl,
              })
            }
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Убрать из избранного' : 'В избранное'}
          >
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={isGrid ? 18 : 22}
              color={saved ? '#111' : '#888'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity activeOpacity={0.9} onPress={openProduct}>
        {p.imageUrl ? (
          <Image
            source={{ uri: p.imageUrl }}
            style={[s.productImage, isGrid && s.productImageGrid]}
            resizeMode="contain"
          />
        ) : (
          <Text style={[s.emoji, isGrid && s.emojiGrid]}>{p.emoji}</Text>
        )}
        <View style={s.cardBottom}>
          <View style={s.brandTag}>
            <Text style={s.brandT}>{p.brand}</Text>
          </View>
          <View style={s.cardInfoMain}>
            <Text style={[s.name, isGrid && s.nameGrid]} numberOfLines={2}>
              {p.name}
            </Text>
            <Text style={[s.price, isGrid && s.priceGrid]}>{p.price} сум</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={s.cardActions}>
        <TouchableOpacity
          style={[s.cartBtn, addedToCart && s.cartBtnAdded]}
          onPress={addLineToCart}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="В корзину"
        >
          {addedToCart ? (
            <Text style={s.cartAddedText}>✓</Text>
          ) : (
            <Ionicons name="bag-handle-outline" size={22} color="#111" />
          )}
        </TouchableOpacity>
        {isFitRoom && (
          <TouchableOpacity style={s.fitRoomBtn} onPress={openFitRoom} activeOpacity={0.85}>
            <Text style={s.fitRoomT}>👗 Примерить</Text>
          </TouchableOpacity>
        )}
        {show360Button && (
          <TouchableOpacity style={s.btn3D} onPress={openModel3d} activeOpacity={0.85}>
            <Text style={s.btn3DT}>🔄 360°</Text>
          </TouchableOpacity>
        )}
        {!isFitRoom && !show360Button && (
          <TouchableOpacity
            style={s.buyBtn}
            onPress={openShopUrl}
            activeOpacity={0.85}
          >
            <Text style={s.buyT}>Купить</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  cardGrid: {
    marginHorizontal: 0,
    marginBottom: 0,
    flex: 1,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  cardTopRight: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  tag3d: { backgroundColor: '#111', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  tag3dT: { color: '#fff', fontSize: 11, fontWeight: '700' },
  heartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: 120,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
  },
  likeCount: { fontSize: 12, fontWeight: '700', color: '#111' },
  likeCountGrid: { fontSize: 10 },
  bookmarkBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 120, textAlign: 'center', marginVertical: 10 },
  emojiGrid: { fontSize: 72, marginVertical: 6 },
  productImage: { width: '100%', height: 180, marginVertical: 10, backgroundColor: '#f8f8f8' },
  productImageGrid: { height: 120 },
  nameGrid: { fontSize: 14 },
  priceGrid: { fontSize: 12 },
  cardBottom: { paddingHorizontal: 14, paddingTop: 0 },
  brandTag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  brandT: { fontSize: 11, color: '#888' },
  cardInfoMain: { paddingBottom: 4 },
  name: { fontSize: 18, fontWeight: '800', color: '#111', marginBottom: 2 },
  price: { fontSize: 14, color: '#888' },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
    paddingTop: 8,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBtnAdded: {
    backgroundColor: '#E9F8EF',
  },
  cartAddedText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E9E55',
  },
  fitRoomBtn: {
    flex: 1,
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  fitRoomT: {
    color: '#4A90E2',
    fontSize: 13,
    fontWeight: '800',
  },
  btn3D: {
    flex: 1,
    backgroundColor: '#F5F0FF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  btn3DT: {
    color: '#8B5CF6',
    fontSize: 13,
    fontWeight: '800',
  },
  buyBtn: { backgroundColor: '#111', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  buyT: { color: '#fff', fontSize: 14, fontWeight: '700' },
  premiumCard: {
    backgroundColor: '#222',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  premiumHero: {
    width: '100%',
    height: 200,
    marginBottom: 12,
  },
  premiumGrid: {
    flex: 1,
    height: 180,
  },
  premiumTopRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  premiumBadge: {
    backgroundColor: '#2b2b2b',
    borderWidth: 1,
    borderColor: '#444',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  premiumBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  premiumActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  premiumIconButton: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  premiumEmoji: {
    fontSize: 88,
    textAlign: 'center',
    marginTop: 40,
  },
  premiumEmojiHero: {
    fontSize: 108,
    marginTop: 34,
  },
  premiumImage: { width: '100%', height: '100%', position: 'absolute', opacity: 0.7 },
  premiumImageHero: { opacity: 0.8 },
  premiumOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
  },
  premiumName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  premiumPrice: {
    marginTop: 2,
    color: '#fff',
    fontSize: 13,
    opacity: 0.9,
  },
});
