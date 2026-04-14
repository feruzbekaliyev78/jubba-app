import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { shopUrlFromBrand } from '@/constants/shopUrls';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useLikes } from '@/context/LikesContext';
import { logClick } from '@/services/api';
import { shouldShow360Button } from '@/utils/show360Button';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_H } = Dimensions.get('window');

export default function ProductScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const hintOpacity = useRef(new Animated.Value(0)).current;

  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    price?: string;
    emoji?: string;
    brand?: string;
    tag?: string;
    imageUrl?: string;
    model3dUrl?: string;
    subtitle?: string;
    tags?: string;
    aiText?: string;
    category?: string;
  }>();

  const product = useMemo(
    () => ({
      id: params.id ?? '1',
      name: params.name ?? 'Nike Air Force 1',
      price: params.price ?? '320 000',
      emoji: params.emoji ?? '👟',
      brand: params.brand ?? '@uzshop',
      tag: params.tag ?? '3D · 360°',
      category: params.category,
      imageUrl: params.imageUrl,
      model3dUrl: params.model3dUrl,
      subtitle: params.subtitle ?? 'Белые · Унисекс',
      tags: params.tags ? params.tags.split(',').map((t) => t.trim()) : ['Обувь', 'Casual', '38–44'],
      aiText:
        params.aiText ??
        'Хорошо сочетается с джинсами и белой футболкой',
    }),
    [
      params.id,
      params.name,
      params.price,
      params.emoji,
      params.brand,
      params.tag,
      params.category,
      params.imageUrl,
      params.model3dUrl,
      params.subtitle,
      params.tags,
      params.aiText,
    ]
  );

  const { toggleLike, getLikeCount, formatLikeCount, hasLiked } = useLikes();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const likeLabel = formatLikeCount(getLikeCount(product.id));
  const liked = hasLiked(product.id);
  const saved = isFavorite(product.id);
  const [addedToCart, setAddedToCart] = useState(false);
  const cartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLineToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: priceTextToNumber(product.price),
      emoji: product.emoji,
      purchaseUrl: shopUrlFromBrand(product.brand),
      tag: product.tag,
      category: product.category,
      imageUrl: product.imageUrl,
      model3dUrl: product.model3dUrl,
    });
    setAddedToCart(true);
    if (cartTimeoutRef.current) {
      clearTimeout(cartTimeoutRef.current);
    }
    cartTimeoutRef.current = setTimeout(() => {
      setAddedToCart(false);
    }, 1500);
  };

  const openShopUrl = () => {
    void logClick(product.id, product.brand, shopUrlFromBrand(product.brand)).catch(() => {});
    const url = shopUrlFromBrand(product.brand);
    void Linking.openURL(url);
  };

  const handleShare = async () => {
    await Share.share({
      message: `Смотри этот товар в JUBBA — ${product.name} за ${product.price} сум! 🛍️`,
    });
  };

  const isFitRoom = product.tag === 'FitRoom';
  const show360 = shouldShow360Button(product.category, product.tag);

  const handleTryOn = () => {
    router.push({
      pathname: '/fitroom',
      params: {
        productId: product.id,
        productImage: product.imageUrl ?? '',
        productName: product.name,
      },
    });
  };

  const handle360 = () => {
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

  useEffect(() => {
    const show = Animated.timing(hintOpacity, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    });
    const hide = Animated.timing(hintOpacity, {
      toValue: 0,
      duration: 450,
      useNativeDriver: true,
    });

    show.start();
    const t = setTimeout(() => {
      hide.start();
    }, 3000);

    return () => clearTimeout(t);
  }, [hintOpacity]);

  useEffect(
    () => () => {
      if (cartTimeoutRef.current) {
        clearTimeout(cartTimeoutRef.current);
      }
    },
    []
  );

  const heroH = Math.round(SCREEN_H * 0.55);

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <View style={[s.hero, { height: heroH }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[s.iconCircle, { top: 12 + insets.top, left: 16 }]}
          accessibilityRole="button"
          accessibilityLabel="Назад"
        >
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>

        <View style={[s.topRight, { top: 12 + insets.top, right: 16 }]}>
          <TouchableOpacity
            onPress={() => toggleLike(product.id)}
            style={s.iconCircleLikes}
            accessibilityRole="button"
            accessibilityLabel={`Лайки: ${likeLabel}`}
          >
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? '#FF3B30' : '#111'} />
            <Text style={s.likeCountHero}>{likeLabel}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              toggleFavorite({
                id: product.id,
                name: product.name,
                price: product.price,
                emoji: product.emoji,
                brand: product.brand,
                tag: product.tag,
                category: product.category,
                imageUrl: product.imageUrl,
                model3dUrl: product.model3dUrl,
              })
            }
            style={s.iconCircleButton}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Убрать из избранного' : 'В избранное'}
          >
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color="#111"
            />
          </TouchableOpacity>
        </View>

        <View style={s.imageWrap}>
          <View style={s.imagePlaceholder}>
            <Text style={s.imageEmoji}>{product.emoji}</Text>
          </View>
        </View>

        <View style={s.badgeLeft}>
          <Text style={s.badgeLeftT}>{product.tag}</Text>
        </View>
        <View style={s.badgeRight}>
          <Text style={s.badgeRightT}>{product.brand}</Text>
        </View>

        <Animated.View style={[s.hintWrap, { opacity: hintOpacity }]}>
          <Text style={s.hintT}>Крути пальцем 👆</Text>
        </Animated.View>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.title}>{product.name}</Text>
        <Text style={s.subtitle}>{product.subtitle}</Text>
        <Text style={s.price}>{product.price} сум</Text>

        <View style={s.pillsRow}>
          {product.tags.map((t) => (
            <View key={t} style={s.pill}>
              <Text style={s.pillT}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={s.divider} />

        <View style={s.aiBlock}>
          <Text style={s.aiHead}>
            <Text style={s.aiSpark}>✨ </Text>
            Сочетается с...
          </Text>
          <Text style={s.aiDesc}>{product.aiText}</Text>
          <TouchableOpacity
            style={s.aiBtn}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: '/outfit',
                params: { name: product.name, emoji: product.emoji },
              })
            }
          >
            <Text style={s.aiBtnT}>Образы →</Text>
          </TouchableOpacity>
        </View>

        <View style={s.ctaColumn}>
          <View style={s.ctaRow}>
            <TouchableOpacity
              style={[s.btnOutline, addedToCart && s.btnAdded]}
              activeOpacity={0.9}
              onPress={addLineToCart}
            >
              <Text style={[s.btnOutlineT, addedToCart && s.btnAddedT]}>
                {addedToCart ? '✓ Добавлено!' : '＋ Корзина'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnSolid} activeOpacity={0.9} onPress={openShopUrl}>
              <Text style={s.btnSolidT}>Купить</Text>
            </TouchableOpacity>
          </View>

          <View style={s.ctaRow}>
            {isFitRoom && (
              <TouchableOpacity style={s.btnFitRoom} activeOpacity={0.9} onPress={handleTryOn}>
                <Text style={s.btnFitRoomT}>👗 Примерить</Text>
              </TouchableOpacity>
            )}
            {show360 && (
              <TouchableOpacity style={s.btnFitRoom} activeOpacity={0.9} onPress={handle360}>
                <Text style={s.btnFitRoomT}>🔄 360°</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={s.btnShare} activeOpacity={0.9} onPress={handleShare}>
              <Ionicons name="share-outline" size={20} color="#111" />
              <Text style={s.btnShareT}>Поделиться</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  hero: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  iconCircle: {
    position: 'absolute',
    zIndex: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconCircleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  backArrow: {
    fontSize: 22,
    color: '#111',
    marginTop: -2,
  },
  topRight: {
    position: 'absolute',
    zIndex: 2,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  iconCircleLikes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  likeCountHero: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111',
  },
  imageWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 52,
    paddingBottom: 56,
  },
  imagePlaceholder: {
    width: '72%',
    aspectRatio: 1,
    maxWidth: 280,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageEmoji: {
    fontSize: 88,
    opacity: 0.45,
  },
  badgeLeft: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: '#111',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
  },
  badgeLeftT: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeRight: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: '#111',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
  },
  badgeRightT: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  hintWrap: {
    position: 'absolute',
    bottom: 52,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  hintT: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },
  price: {
    marginTop: 14,
    fontSize: 32,
    fontWeight: '800',
    color: '#111',
    letterSpacing: -0.5,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 18,
  },
  pill: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pillT: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E8E8E8',
    marginVertical: 22,
  },
  aiBlock: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
  },
  aiHead: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  aiSpark: {
    fontSize: 16,
  },
  aiDesc: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    marginBottom: 16,
  },
  aiBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  aiBtnT: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  ctaColumn: {
    gap: 12,
    marginTop: 20,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  btnOutline: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#111',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutlineT: {
    color: '#111',
    fontSize: 15,
    fontWeight: '800',
  },
  btnAdded: {
    borderColor: '#1E9E55',
    backgroundColor: '#E9F8EF',
  },
  btnAddedT: {
    color: '#1E9E55',
  },
  btnSolid: {
    flex: 1,
    backgroundColor: '#111',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSolidT: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  btnFitRoom: {
    flex: 1,
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnFitRoomT: {
    color: '#4A90E2',
    fontSize: 15,
    fontWeight: '800',
  },
  btnShare: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  btnShareT: {
    color: '#111',
    fontSize: 15,
    fontWeight: '800',
  },
});
