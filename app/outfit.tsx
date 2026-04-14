import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { productRouteParams } from '@/utils/productRouteParams';

type OutfitItem = {
  id: string;
  emoji: string;
  name: string;
  price: string;
  brand: string;
  tag: string;
  category?: string;
  imageUrl?: string;
  model3dUrl?: string;
};

type Outfit = {
  id: string;
  name: string;
  items: OutfitItem[];
};

const BASE_OUTFITS: Omit<Outfit, 'items'>[] = [
  { id: 'o1', name: 'Городской casual' },
  { id: 'o2', name: 'Деловой стиль' },
  { id: 'o3', name: 'Спортивный лук' },
];
const OUTFIT_BRAND = '@jubba';
const OUTFIT_PURCHASE_URL = 'https://jubba.app';

export default function OutfitScreen() {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const params = useLocalSearchParams<{ name?: string; emoji?: string }>();
  const productName = params.name ?? 'этим товаром';
  const productEmoji = params.emoji ?? '🛍️';

  const initialOutfits = useMemo<Outfit[]>(
    () => [
      {
        ...BASE_OUTFITS[0],
        items: [
          { id: 'o1-i1', emoji: productEmoji, name: productName, price: '320 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o1-i2', emoji: '👖', name: 'Прямые джинсы', price: '190 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o1-i3', emoji: '🧥', name: 'Легкий бомбер', price: '240 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o1-i4', emoji: '⌚', name: 'Минимал часы', price: '130 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
        ],
      },
      {
        ...BASE_OUTFITS[1],
        items: [
          { id: 'o2-i1', emoji: productEmoji, name: productName, price: '320 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o2-i2', emoji: '👔', name: 'Рубашка Oxford', price: '220 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o2-i3', emoji: '🧥', name: 'Пиджак slim fit', price: '410 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o2-i4', emoji: '💼', name: 'Кожаная сумка', price: '290 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
        ],
      },
      {
        ...BASE_OUTFITS[2],
        items: [
          { id: 'o3-i1', emoji: productEmoji, name: productName, price: '320 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o3-i2', emoji: '🩳', name: 'Спортивные шорты', price: '160 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
          { id: 'o3-i3', emoji: '🧢', name: 'Кепка basic', price: '95 000 сум', brand: OUTFIT_BRAND, tag: 'Образ' },
        ],
      },
    ],
    [productEmoji, productName]
  );
  const [outfits, setOutfits] = useState<Outfit[]>(initialOutfits);

  const [addedToCartById, setAddedToCartById] = useState<Record<string, true>>({});
  const cartTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const addSingleItemToCart = (item: OutfitItem) => {
    addToCart({
      id: item.id,
      name: item.name,
      brand: item.brand,
      price: priceTextToNumber(item.price),
      emoji: item.emoji,
      purchaseUrl: OUTFIT_PURCHASE_URL,
      tag: item.tag,
      category: item.category,
      imageUrl: item.imageUrl,
      model3dUrl: item.model3dUrl,
    });
    setAddedToCartById((prev) => ({ ...prev, [item.id]: true }));
    if (cartTimeoutsRef.current[item.id]) {
      clearTimeout(cartTimeoutsRef.current[item.id]);
    }
    cartTimeoutsRef.current[item.id] = setTimeout(() => {
      setAddedToCartById((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      delete cartTimeoutsRef.current[item.id];
    }, 1500);
  };

  const removeItem = (outfitId: string, itemId: string) => {
    setOutfits((prev) =>
      prev.map((outfit) =>
        outfit.id === outfitId
          ? { ...outfit, items: outfit.items.filter((item) => item.id !== itemId) }
          : outfit
      )
    );
    if (cartTimeoutsRef.current[itemId]) {
      clearTimeout(cartTimeoutsRef.current[itemId]);
      delete cartTimeoutsRef.current[itemId];
    }
    setAddedToCartById((prev) => {
      if (!prev[itemId]) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const buyOutfit = (outfit: Outfit) => {
    outfit.items.forEach((item) => {
      addToCart({
        id: `outfit-${outfit.id}-${item.id}`,
        name: item.name,
        brand: item.brand,
        price: priceTextToNumber(item.price),
        emoji: item.emoji,
        purchaseUrl: OUTFIT_PURCHASE_URL,
        tag: item.tag,
        category: item.category,
        imageUrl: item.imageUrl,
        model3dUrl: item.model3dUrl,
      });
    });
    router.push('/(tabs)/cart');
  };

  useEffect(
    () => () => {
      Object.values(cartTimeoutsRef.current).forEach((timeoutId) => clearTimeout(timeoutId));
      cartTimeoutsRef.current = {};
    },
    []
  );

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={20} color="#111" />
        </TouchableOpacity>

        <Text style={s.title}>Образы с {productName}</Text>
        <Text style={s.subtitle}>AI подобрал луки специально для тебя</Text>

        {outfits.map((outfit) => (
          <View key={outfit.id} style={s.card}>
            <Text style={s.cardTitle}>{outfit.name}</Text>

            <View style={s.comboRow}>
              {outfit.items.map((item) => (
                <Text key={`${outfit.id}-${item.id}`} style={s.comboEmoji}>
                  {item.emoji}
                </Text>
              ))}
            </View>

            <View style={s.itemsList}>
              {outfit.items.map((item) => {
                const isBookmarked = isFavorite(item.id);
                const inCart = Boolean(addedToCartById[item.id]);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={s.itemRow}
                    activeOpacity={0.88}
                    onPress={() =>
                      router.push({
                        pathname: '/product',
                        params: productRouteParams({
                          id: item.id,
                          name: item.name,
                          price: item.price.replace(/\s*сум\s*$/i, '').trim(),
                          emoji: item.emoji,
                          brand: item.brand,
                          tag: item.tag,
                          category: item.category,
                          imageUrl: item.imageUrl,
                          model3dUrl: item.model3dUrl,
                        }),
                      })
                    }
                  >
                    <View style={s.itemInfo}>
                      <Text style={s.itemEmoji}>{item.emoji}</Text>
                      <View style={s.itemTextWrap}>
                        <Text style={s.itemName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={s.itemPrice}>{item.price}</Text>
                      </View>
                    </View>
                    <View style={s.itemActions}>
                      <TouchableOpacity
                        style={s.iconBtn}
                        onPress={(event) => {
                          event.stopPropagation();
                          toggleFavorite({
                            id: item.id,
                            name: item.name,
                            price: item.price.replace(' сум', ''),
                            emoji: item.emoji,
                            brand: item.brand,
                            tag: item.tag,
                            category: item.category,
                            imageUrl: item.imageUrl,
                            model3dUrl: item.model3dUrl,
                          });
                        }}
                        activeOpacity={0.85}
                      >
                        <Ionicons
                          name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                          size={18}
                          color={isBookmarked ? '#111' : '#777'}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[s.iconBtn, inCart && s.iconBtnActive]}
                        onPress={(event) => {
                          event.stopPropagation();
                          addSingleItemToCart(item);
                        }}
                        activeOpacity={0.85}
                      >
                        {inCart ? (
                          <Text style={s.checkMark}>✓</Text>
                        ) : (
                          <Ionicons name="bag-handle-outline" size={18} color="#777" />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={s.iconBtn}
                        onPress={(event) => {
                          event.stopPropagation();
                          removeItem(outfit.id, item.id);
                        }}
                        activeOpacity={0.85}
                      >
                        <Ionicons name="close" size={18} color="#777" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={s.buyAllBtn}
              onPress={() => buyOutfit(outfit)}
              activeOpacity={0.9}
            >
              <Text style={s.buyAllText}>Купить всё</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F4F4F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111111',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 18,
    fontSize: 14,
    color: '#666666',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111111',
  },
  comboRow: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 8,
  },
  comboEmoji: {
    fontSize: 24,
  },
  itemsList: {
    marginTop: 10,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E7E7E7',
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  itemEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  itemTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111',
  },
  itemPrice: {
    marginTop: 2,
    fontSize: 12,
    color: '#777',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: {
    backgroundColor: '#E9F8EF',
  },
  checkMark: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E9E55',
  },
  buyAllBtn: {
    marginTop: 12,
    backgroundColor: '#111',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  buyAllText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
