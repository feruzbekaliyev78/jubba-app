import { useRouter } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useSettings } from '@/context/SettingsContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const { notificationsEnabled, setNotificationsEnabled, language, setLanguage } = useSettings();

  const openProduct = (item: { id: string; name: string; price: string; emoji: string; brand: string }) => {
    router.push({
      pathname: '/product',
      params: {
        id: item.id,
        name: item.name,
        price: item.price,
        emoji: item.emoji,
        brand: item.brand,
      },
    });
  };

  return (
    <View style={s.safe}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <View style={s.header}>
          <View style={s.avatar}>
            {user?.avatarUri ? (
              <Image source={{ uri: user.avatarUri }} style={s.avatarImage} />
            ) : (
              <Text style={s.avatarIcon}>👤</Text>
            )}
          </View>
          <Text style={s.name}>{user?.name ?? 'JUBBA User'}</Text>
          <Text style={s.sub}>{user?.city ?? 'Ташкент'} · с 2025</Text>
        </View>

        <Text style={s.sectionTitle}>🔖 Избранные</Text>
        {favorites.length === 0 ? (
          <Text style={s.favEmpty}>Пока нет сохранённых товаров</Text>
        ) : (
          <FlatList
            data={favorites}
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            style={s.favList}
            contentContainerStyle={s.favListContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={s.favCard}
                activeOpacity={0.85}
                onPress={() => openProduct(item)}
              >
                <View style={s.favImage}>
                  <Text style={s.favEmoji}>{item.emoji}</Text>
                </View>
                <View style={s.favPriceWrap}>
                  <Text style={s.favPrice} numberOfLines={1}>
                    {item.price} сум
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}

        <View style={s.settingsBlock}>
          <View style={s.row}>
            <Text style={s.rowLabel}>🔔 Уведомления</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
              thumbColor="#fff"
            />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <Text style={s.rowLabel}>🌐 Язык</Text>
            <View style={s.pill}>
              <TouchableOpacity
                onPress={() => setLanguage('RU')}
                style={[s.pillSeg, language === 'RU' && s.pillSegActive]}
                activeOpacity={0.85}
              >
                <Text style={[s.pillText, language === 'RU' && s.pillTextActive]}>RU</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setLanguage('UZ')}
                style={[s.pillSeg, language === 'UZ' && s.pillSegActive]}
                activeOpacity={0.85}
              >
                <Text style={[s.pillText, language === 'UZ' && s.pillTextActive]}>UZ</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={s.divider} />
          <TouchableOpacity
            style={s.row}
            activeOpacity={0.7}
            onPress={() => router.push('/settings')}
          >
            <Text style={s.rowLabel}>⚙️ Настройки</Text>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={s.logoutSpacer} />

        <TouchableOpacity style={s.logout} activeOpacity={0.75} onPress={() => void logout()}>
          <Text style={s.logoutText}>Выйти</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarIcon: {
    fontSize: 28,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111',
  },
  sub: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  favEmpty: {
    fontSize: 13,
    color: '#888',
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  favList: {
    marginBottom: 28,
    maxHeight: 100,
  },
  favListContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  favCard: {
    width: 100,
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
  },
  favImage: {
    width: '100%',
    height: 70,
    backgroundColor: '#EEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favEmoji: {
    fontSize: 36,
  },
  favPriceWrap: {
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  favPrice: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111',
    textAlign: 'center',
  },
  settingsBlock: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
    backgroundColor: '#fff',
  },
  rowLabel: {
    fontSize: 16,
    color: '#111',
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#EEEEEE',
    marginLeft: 16,
  },
  pill: {
    flexDirection: 'row',
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    padding: 3,
  },
  pillSeg: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 17,
  },
  pillSegActive: {
    backgroundColor: '#111',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  pillTextActive: {
    color: '#fff',
  },
  chevron: {
    fontSize: 22,
    color: '#C7C7CC',
    fontWeight: '300',
  },
  logoutSpacer: {
    flexGrow: 1,
    minHeight: 32,
  },
  logout: {
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
