import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { PRODUCTS } from '../../constants/products';
import { priceTextToNumber, useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import HomeProductCard from '@/components/HomeProductCard';

type Mode = 'similar' | 'outfit';

type OutfitItem = {
  id: string;
  name: string;
  price: string;
  emoji: string;
  brand: string;
  tag: string;
  selected: boolean;
};

const OUTFIT_SUGGESTION: OutfitItem[] = [
  {
    id: 'shirt',
    name: 'Базовая рубашка',
    price: '135 000',
    emoji: '👔',
    brand: '@jubba_style',
    tag: 'Лук',
    selected: true,
  },
  {
    id: 'pants',
    name: 'Свободные брюки',
    price: '165 000',
    emoji: '👖',
    brand: '@jubba_style',
    tag: 'Лук',
    selected: true,
  },
  {
    id: 'shoes',
    name: 'Белые кеды',
    price: '240 000',
    emoji: '👟',
    brand: '@jubba_style',
    tag: 'Лук',
    selected: true,
  },
  {
    id: 'accessory',
    name: 'Мини-сумка',
    price: '120 000',
    emoji: '👜',
    brand: '@jubba_style',
    tag: 'Лук',
    selected: true,
  },
  {
    id: 'watch',
    name: 'Часы Minimal',
    price: '98 000',
    emoji: '⌚',
    brand: '@jubba_style',
    tag: 'Лук',
    selected: true,
  },
];

export default function CameraScreen() {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [mode, setMode] = useState<Mode>('similar');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [outfitItems, setOutfitItems] = useState<OutfitItem[]>(OUTFIT_SUGGESTION);
  const [addedToCartById, setAddedToCartById] = useState<Record<string, true>>({});
  const cartFeedbackTimeouts = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const selectedOutfitItems = useMemo(
    () => outfitItems.filter((item) => item.selected),
    [outfitItems],
  );

  const resetState = useCallback(() => {
    setSelectedImage(null);
    setOutfitItems(OUTFIT_SUGGESTION);
  }, []);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Нужен доступ', 'Разрешите доступ к галерее, чтобы выбрать фото.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.9,
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedImage(result.assets[0].uri);
      setOutfitItems(OUTFIT_SUGGESTION);
    }
  };

  const toggleOutfitItem = (itemId: string) => {
    setOutfitItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, selected: !item.selected } : item)),
    );
  };

  const addSingleOutfitItemToCart = (item: OutfitItem) => {
    addToCart({
      id: item.id,
      name: item.name,
      brand: item.brand,
      price: priceTextToNumber(item.price),
      emoji: item.emoji,
      purchaseUrl: 'https://jubba.app',
    });

    setAddedToCartById((prev) => ({ ...prev, [item.id]: true }));
    if (cartFeedbackTimeouts.current[item.id]) {
      clearTimeout(cartFeedbackTimeouts.current[item.id]);
    }
    cartFeedbackTimeouts.current[item.id] = setTimeout(() => {
      setAddedToCartById((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      delete cartFeedbackTimeouts.current[item.id];
    }, 1500);
  };

  const changeMode = (nextMode: Mode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    resetState();
  };

  const openProduct = (item: {
    id: string;
    name: string;
    price: string;
    emoji: string;
    brand?: string;
    tag?: string;
  }) => {
    router.push({
      pathname: '/product',
      params: {
        id: item.id,
        name: item.name,
        price: item.price,
        emoji: item.emoji,
        brand: item.brand ?? '@jubba_style',
        tag: item.tag ?? 'Рекомендация',
      },
    });
  };

  const addSelectedToCart = () => {
    if (selectedOutfitItems.length === 0) {
      Alert.alert('Пусто', 'Выбери хотя бы один item для добавления в корзину.');
      return;
    }

    selectedOutfitItems.forEach((item) => {
      addToCart({
        id: `outfit-${item.id}`,
        name: item.name,
        brand: item.brand,
        price: priceTextToNumber(item.price),
        emoji: item.emoji,
        purchaseUrl: 'https://jubba.app',
      });
    });

    router.push('/(tabs)/cart');
  };

  useEffect(
    () => () => {
      Object.values(cartFeedbackTimeouts.current).forEach((timeoutId) => clearTimeout(timeoutId));
      cartFeedbackTimeouts.current = {};
    },
    [],
  );

  return (
    <ScrollView
      style={s.safe}
      contentContainerStyle={s.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.tabs}>
        <TouchableOpacity
          onPress={() => changeMode('similar')}
          style={[s.tabButton, mode === 'similar' && s.tabButtonActive]}
        >
          <Text style={[s.tabText, mode === 'similar' && s.tabTextActive]}>Найти похожее</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => changeMode('outfit')}
          style={[s.tabButton, mode === 'outfit' && s.tabButtonActive]}
        >
          <Text style={[s.tabText, mode === 'outfit' && s.tabTextActive]}>Подобрать лук</Text>
        </TouchableOpacity>
      </View>

      <View style={s.container}>
        <View style={s.frame}>
          {selectedImage ? (
            <Image source={{ uri: selectedImage }} style={s.previewImage} />
          ) : (
            <>
              <View style={s.corner1} />
              <View style={s.corner2} />
              <View style={s.corner3} />
              <View style={s.corner4} />
              <Text style={s.circle}>⚪</Text>
            </>
          )}
        </View>

        <Text style={s.hint}>Наведи на свою вещь</Text>
        <Text style={s.sub}>Светлый фон — лучший результат</Text>

        <TouchableOpacity style={s.captureBtn} onPress={pickImage}>
          <Text style={s.captureBtnText}>
            {selectedImage ? 'Выбрать из галереи' : 'Сфотографировать'}
          </Text>
        </TouchableOpacity>

        <View style={s.results}>
          {mode === 'similar' ? (
            <>
              <Text style={s.resultsTitle}>Похожие товары</Text>
              {!selectedImage ? (
                <Text style={s.emptyText}>Выбери фото, чтобы увидеть совпадения.</Text>
              ) : (
                <View style={s.similarList}>
                  {PRODUCTS.map((item) => (
                    <HomeProductCard key={item.id} p={item} source="camera-similar" />
                  ))}
                </View>
              )}
            </>
          ) : (
            <>
              <Text style={s.resultsTitle}>AI-подборка лука</Text>
              {!selectedImage ? (
                <Text style={s.emptyText}>Выбери фото, чтобы получить подборку.</Text>
              ) : (
                <>
                  <View style={s.outfitList}>
                    {outfitItems.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={s.outfitPickRow}
                        onPress={() => toggleOutfitItem(item.id)}
                      >
                        <Text style={s.checkbox}>{item.selected ? '☑️' : '⬜'}</Text>
                        <Text style={s.outfitPickName}>{item.emoji} {item.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={s.selectedTitle}>Выбранные вещи</Text>
                  {selectedOutfitItems.length === 0 ? (
                    <Text style={s.emptyText}>Ничего не выбрано. Отметь хотя бы один item.</Text>
                  ) : (
                    <View style={s.selectedGrid}>
                      {selectedOutfitItems.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={s.selectedCard}
                          activeOpacity={0.88}
                          onPress={() =>
                            router.push({
                              pathname: '/product',
                              params: {
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                emoji: item.emoji,
                                brand: item.brand,
                                tag: item.tag || 'Одежда',
                              },
                            })
                          }
                        >
                          <Text style={s.cardEmoji}>{item.emoji}</Text>
                          <Text numberOfLines={1} style={s.cardName}>
                            {item.name}
                          </Text>
                          <Text style={s.cardPrice}>{item.price} сум</Text>
                          <View style={s.cardActions}>
                            <TouchableOpacity
                              style={s.actionBtn}
                              onPress={(event) => {
                                event.stopPropagation();
                                toggleFavorite({
                                  id: item.id,
                                  name: item.name,
                                  price: item.price,
                                  emoji: item.emoji,
                                  brand: item.brand,
                                });
                              }}
                              activeOpacity={0.85}
                            >
                              <Ionicons
                                name={isFavorite(item.id) ? 'bookmark' : 'bookmark-outline'}
                                size={17}
                                color={isFavorite(item.id) ? '#111' : '#777'}
                              />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[s.actionBtn, addedToCartById[item.id] ? s.actionBtnActive : undefined]}
                              onPress={(event) => {
                                event.stopPropagation();
                                addSingleOutfitItemToCart(item);
                              }}
                              activeOpacity={0.85}
                            >
                              <Text style={s.actionText}>{addedToCartById[item.id] ? '✓' : '🛒'}</Text>
                            </TouchableOpacity>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  <TouchableOpacity style={s.addToCartBtn} onPress={addSelectedToCart} activeOpacity={0.88}>
                    <Text style={s.addToCartText}>Добавить выбранное в корзину</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f5f5' },
  screenContent: { paddingBottom: 130 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  tabButtonActive: {
    backgroundColor: '#111111',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  container: { padding: 16 },
  frame: {
    width: '100%',
    height: 280,
    borderRadius: 18,
    backgroundColor: '#0f0f0f',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  corner1: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 36,
    height: 36,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#fff',
    borderRadius: 4,
  },
  corner2: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#fff',
    borderRadius: 4,
  },
  corner3: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    width: 36,
    height: 36,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#fff',
    borderRadius: 4,
  },
  corner4: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 36,
    height: 36,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#fff',
    borderRadius: 4,
  },
  circle: { fontSize: 70 },
  hint: { fontSize: 18, fontWeight: '700', color: '#111', marginTop: 14, marginBottom: 4 },
  sub: { fontSize: 13, color: '#777', marginBottom: 14 },
  captureBtn: {
    alignSelf: 'center',
    backgroundColor: '#111',
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginBottom: 16,
  },
  captureBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  results: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
  },
  emptyText: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
  },
  similarList: {
    gap: 12,
  },
  selectedCard: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#ececec',
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  cardEmoji: { fontSize: 24, marginBottom: 8 },
  cardName: { fontSize: 13, fontWeight: '600', color: '#222' },
  cardPrice: { marginTop: 4, fontSize: 13, fontWeight: '700', color: '#111' },
  cardActions: { flexDirection: 'row', marginTop: 10 },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f2f2f2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  actionBtnActive: {
    backgroundColor: '#E9F8EF',
  },
  actionText: { fontSize: 15 },
  outfitList: {
    gap: 8,
    marginBottom: 12,
  },
  outfitPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f7f7f7',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  checkbox: { fontSize: 18, marginRight: 8 },
  outfitPickName: { fontSize: 14, fontWeight: '600', color: '#222' },
  selectedTitle: {
    marginBottom: 10,
    fontSize: 14,
    fontWeight: '700',
    color: '#222',
  },
  selectedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  addToCartBtn: {
    marginTop: 8,
    backgroundColor: '#111',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addToCartText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});