import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import HomeProductCard from '@/components/HomeProductCard';
import { useFirestoreProducts } from '@/hooks/useFirestoreProducts';

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const { products, loading, error, refetch } = useFirestoreProducts();

  useEffect(() => {
    if (refreshing && !loading) {
      setRefreshing(false);
    }
  }, [loading, refreshing]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
  }, [refetch]);

  return (
    <View style={s.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={s.header}>
          <Text style={s.logo}>JUBBA</Text>
        </View>

        <Pressable style={s.searchBox} onPress={() => router.push('/search')}>
          <Text style={s.searchIcon}>🔍</Text>
          <Text style={s.searchPlaceholder} numberOfLines={1}>
            Поиск товаров...
          </Text>
        </Pressable>

        {loading ? (
          <View style={s.loadingRow}>
            <ActivityIndicator size="small" color="#111111" />
            <Text style={s.loadingText}>Загрузка…</Text>
          </View>
        ) : null}

        {error && !loading ? (
          <Text style={s.errorText} numberOfLines={3}>
            {error}
          </Text>
        ) : null}

        {products.map((p) => (
          <HomeProductCard key={p.id} p={p} />
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  logo: {
    color: '#000000',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchPlaceholder: { flex: 1, fontSize: 14, color: '#999' },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  loadingText: { fontSize: 13, color: '#666666' },
  errorText: {
    marginHorizontal: 20,
    marginBottom: 12,
    fontSize: 13,
    color: '#B00020',
  },
});
