import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';

import HomeProductCard from '@/components/HomeProductCard';
import { PRODUCTS, type Product } from '@/constants/products';

const RECENT_SEARCHES = ['Nike', 'Джинсы', 'Куртки', 'Ray-Ban'];
const CATEGORIES = ['Все', 'Одежда', 'Обувь', 'Очки', 'Аксессуары', 'Дом'] as const;
type Category = (typeof CATEGORIES)[number];
const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 12 : 50;

function filterProducts(query: string, selectedCategory: Category): readonly Product[] {
  const q = query.trim().toLowerCase();
  const byCategory =
    selectedCategory === 'Все'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === selectedCategory);

  if (!q) return byCategory;
  return byCategory.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q)
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Все');
  const filtered = useMemo(
    () => filterProducts(query, selectedCategory),
    [query, selectedCategory]
  );
  const safeResults = useMemo(
    () =>
      filtered.filter(
        (p): p is Product =>
          Boolean(p && typeof p.id === 'string' && typeof p.name === 'string')
      ),
    [filtered]
  );
  const isSearching = query.trim().length > 0 || selectedCategory !== 'Все';
  const showEmpty = isSearching && safeResults.length === 0;

  return (
    <KeyboardAvoidingView
      style={s.safe}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={s.searchWrap}>
        <View style={s.topBar}>
          <Pressable
            style={s.backBtn}
            onPress={() => router.back()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Назад"
          >
            <Text style={s.backIcon}>←</Text>
          </Pressable>
          <View style={s.searchBox}>
            <Text style={s.searchGlyph}>🔍</Text>
            <TextInput
              style={s.searchInput}
              placeholder="Поиск товаров..."
              placeholderTextColor="#999"
              value={query}
              onChangeText={setQuery}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
          </View>
        </View>
      </View>

      <View style={s.chipsWrap}>
        <ScrollView
          horizontal
          contentContainerStyle={s.categoryRowContent}
          showsHorizontalScrollIndicator={false}
        >
          {CATEGORIES.map((category) => {
            const isSelected = category === selectedCategory;
            return (
              <Pressable
                key={category}
                style={({ pressed }) => [
                  s.categoryChip,
                  isSelected && s.categoryChipSelected,
                  pressed && s.chipPressed,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[s.categoryChipText, isSelected && s.categoryChipTextSelected]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!isSearching ? (
          <>
            <Text style={s.sectionLabel}>Недавние поиски</Text>
            <View style={s.chips}>
              {RECENT_SEARCHES.map((label) => (
                <Pressable
                  key={label}
                  style={({ pressed }) => [s.chip, pressed && s.chipPressed]}
                  onPress={() => setQuery(label)}
                >
                  <Text style={s.chipText}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : showEmpty ? (
          <View style={s.emptyWrap}>
            <Text style={s.emptyText}>Ничего не найдено</Text>
          </View>
        ) : (
          safeResults.map((item) => (
            <HomeProductCard key={item.id} p={item} source="catalog" />
          ))
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  searchWrap: { paddingHorizontal: 16, paddingTop: TOP_INSET, paddingBottom: 8 },
  chipsWrap: { paddingBottom: 8 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryRowContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { fontSize: 24, color: '#111' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchGlyph: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#111' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 100 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 0,
    alignSelf: 'flex-start',
  },
  categoryChipSelected: { backgroundColor: '#111' },
  categoryChipText: { fontSize: 13, color: '#111' },
  categoryChipTextSelected: { color: '#fff' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  chipPressed: { opacity: 0.85 },
  chipText: { fontSize: 14, color: '#111' },
  emptyWrap: { paddingTop: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyText: { fontSize: 15, color: '#888' },
});
