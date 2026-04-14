import * as Linking from 'expo-linking';
import { productRouteParams } from '@/utils/productRouteParams';
import { shouldShow360Button } from '@/utils/show360Button';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type CartItem, useCart } from '@/context/CartContext';

function formatSum(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function pluralGoods(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} товар`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} товара`;
  return `${n} товаров`;
}

function pluralShops(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} магазин`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} магазина`;
  return `${n} магазинов`;
}

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { items, removeFromCart } = useCart();

  const total = useMemo(() => items.reduce((sum, i) => sum + i.price, 0), [items]);

  const shopCount = useMemo(() => new Set(items.map((i) => i.brand)).size, [items]);
  const shopEntries = useMemo(() => {
    const unique = new Map<string, { brand: string; purchaseUrl: string }>();
    items.forEach((item) => {
      if (!unique.has(item.purchaseUrl)) {
        unique.set(item.purchaseUrl, { brand: item.brand, purchaseUrl: item.purchaseUrl });
      }
    });
    return Array.from(unique.values());
  }, [items]);

  const openShop = useCallback(async (url: string) => {
    try {
      const can = await Linking.canOpenURL(url);
      if (can) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'Оформление заказа',
          'Не удалось открыть ссылку на магазин. Попробуйте позже или свяжитесь с продавцом.'
        );
      }
    } catch {
      Alert.alert(
        'Оформление заказа',
        'Не удалось открыть магазин. Попробуйте позже или свяжитесь с продавцом.'
      );
    }
  }, []);

  const renderItem = (item: CartItem) => {
    const imageUri = (item.imageUrl ?? '').trim();
    const hasPhoto = imageUri.length > 0;
    const showFitRoom = item.tag === 'FitRoom';
    const show360 = shouldShow360Button(item.category, item.tag);

    const openProduct = () =>
      router.push({
        pathname: '/product',
        params: productRouteParams({
          id: item.id,
          name: item.name,
          price: formatSum(item.price),
          emoji: item.emoji,
          brand: item.brand,
          tag: item.tag ?? 'Онлайн',
          category: item.category,
          imageUrl: item.imageUrl,
          model3dUrl: item.model3dUrl,
        }),
      });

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
      <View style={s.card}>
        <View style={s.cardTopRow}>
          <TouchableOpacity style={s.cardMainPress} onPress={openProduct} activeOpacity={0.88}>
            <View style={s.thumb}>
              {hasPhoto ? (
                <Image source={{ uri: imageUri }} style={s.thumbImage} resizeMode="cover" />
              ) : (
                <Text style={s.thumbEmoji}>{item.emoji}</Text>
              )}
            </View>
            <View style={s.cardBody}>
              <Text style={s.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={s.source}>{item.brand}</Text>
              <Text style={s.itemPrice}>{formatSum(item.price)} сум</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.removeBtn}
            onPress={() => removeFromCart(item.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Удалить из корзины"
          >
            <Text style={s.removeBtnT}>✕</Text>
          </TouchableOpacity>
        </View>
        {showFitRoom || show360 ? (
          <View style={s.cartCtaRow}>
            {showFitRoom ? (
              <TouchableOpacity style={s.cartFitBtn} onPress={onFitRoom} activeOpacity={0.85}>
                <Text style={s.cartFitBtnT}>👗 Примерить</Text>
              </TouchableOpacity>
            ) : null}
            {show360 ? (
              <TouchableOpacity style={s.cart360Btn} onPress={on360} activeOpacity={0.85}>
                <Text style={s.cart360BtnT}>🔄 360°</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  if (items.length === 0) {
    return (
      <View style={s.safe}>
        <View style={s.emptyWrap}>
          <Text style={s.emptyIcon}>🛍️</Text>
          <Text style={s.emptyTitle}>Корзина пуста</Text>
          <TouchableOpacity
            style={s.emptyBtn}
            onPress={() => router.push('/')}
            activeOpacity={0.85}
          >
            <Text style={s.emptyBtnT}>Перейти к товарам</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={s.safe}>
      <ScrollView
        style={s.list}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <Text style={s.title}>Корзина</Text>
          <Text style={s.headerCount}>{pluralGoods(items.length)}</Text>
        </View>

        <View style={s.listContent}>
          {items.map((item, idx) => (
            <View key={item.id}>
              {renderItem(item)}
              {idx < items.length - 1 ? <View style={{ height: 12 }} /> : null}
            </View>
          ))}
        </View>

        <View style={[s.footer, { paddingBottom: insets.bottom + 16 }]}>
          <View style={s.footerRow}>
            <Text style={s.footerLabel}>Итого:</Text>
            <Text style={s.footerSum}>{formatSum(total)} сум</Text>
          </View>
          <Text style={s.footerSub}>
            {pluralGoods(items.length)} · {pluralShops(shopCount)}
          </Text>
          {shopEntries.map((shop) => (
            <TouchableOpacity
              key={shop.purchaseUrl}
              style={s.checkoutBtn}
              onPress={() => {
                void openShop(shop.purchaseUrl);
              }}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={`Перейти в ${shop.brand}`}
            >
              <Text style={s.checkoutBtnT}>Перейти в {shop.brand} →</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f5f5' },
  list: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 24, fontWeight: '800', color: '#111' },
  headerCount: { fontSize: 13, color: '#888' },
  listContent: { paddingHorizontal: 20, paddingBottom: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardMainPress: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  thumb: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  thumbEmoji: { fontSize: 40 },
  cardBody: { flex: 1, minWidth: 0 },
  cartCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  cartFitBtn: {
    flex: 1,
    minWidth: 120,
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  cartFitBtnT: {
    color: '#4A90E2',
    fontSize: 13,
    fontWeight: '800',
  },
  cart360Btn: {
    flex: 1,
    minWidth: 120,
    backgroundColor: '#F5F0FF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  cart360BtnT: {
    color: '#8B5CF6',
    fontSize: 13,
    fontWeight: '800',
  },
  itemName: { fontSize: 15, fontWeight: '700', color: '#111' },
  source: { fontSize: 12, color: '#888', marginTop: 2 },
  itemPrice: { fontSize: 16, fontWeight: '800', color: '#111', marginTop: 4 },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnT: { fontSize: 18, color: '#666', fontWeight: '600', marginTop: -1 },
  footer: {
    backgroundColor: '#111111',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  footerLabel: { fontSize: 15, color: '#fff', fontWeight: '600' },
  footerSum: { fontSize: 22, fontWeight: '800', color: '#fff' },
  footerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 8,
  },
  checkoutBtn: {
    marginTop: 12,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  checkoutBtnT: { fontSize: 16, fontWeight: '800', color: '#111' },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIcon: { fontSize: 72, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 24 },
  emptyBtn: {
    backgroundColor: '#111',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
  },
  emptyBtnT: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
