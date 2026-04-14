import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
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
import { type FavoriteItem, useFavorites } from '@/context/FavoritesContext';
import { productRouteParams } from '@/utils/productRouteParams';
import { shouldShow360Button } from '@/utils/show360Button';
import { useSettings } from '@/context/SettingsContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const { notificationsEnabled, setNotificationsEnabled, language, setLanguage } = useSettings();

  const openProduct = (item: FavoriteItem) => {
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

  const openModel3d = (item: FavoriteItem) => {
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

  const openFitRoom = (item: FavoriteItem) => {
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
            renderItem={({ item }) => {
              const imageUri = (item.imageUrl ?? '').trim();
              const hasPhoto = imageUri.length > 0;
              const showFitRoom = item.tag === 'FitRoom';
              const show360 = shouldShow360Button(item.category, item.tag);
              return (
                <View style={s.favCard}>
                  <TouchableOpacity activeOpacity={0.85} onPress={() => openProduct(item)}>
                    <View style={s.favImage}>
                      {hasPhoto ? (
                        <Image source={{ uri: imageUri }} style={s.favImagePhoto} resizeMode="cover" />
                      ) : (
                        <Text style={s.favEmoji}>{item.emoji}</Text>
                      )}
                    </View>
                    <View style={s.favPriceWrap}>
                      <Text style={s.favPrice} numberOfLines={1}>
                        {item.price} сум
                      </Text>
                    </View>
                  </TouchableOpacity>
                  {showFitRoom || show360 ? (
                    <View style={s.favCtaCol}>
                      {showFitRoom ? (
                        <TouchableOpacity
                          style={s.favFitBtn}
                          onPress={() => openFitRoom(item)}
                          activeOpacity={0.85}
                        >
                          <Text style={s.favFitBtnT} numberOfLines={1}>
                            👗 Примерить
                          </Text>
                        </TouchableOpacity>
                      ) : null}
                      {show360 ? (
                        <TouchableOpacity
                          style={s.fav360Btn}
                          onPress={() => openModel3d(item)}
                          activeOpacity={0.85}
                        >
                          <Text style={s.fav360BtnT} numberOfLines={1}>
                            🔄 360°
                          </Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            }}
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
    maxHeight: 320,
  },
  favListContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  favCard: {
    width: 168,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  favImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#EEE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  favImagePhoto: {
    width: '100%',
    height: 120,
  },
  favEmoji: {
    fontSize: 36,
  },
  favPriceWrap: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  favPrice: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111',
    textAlign: 'center',
  },
  favCtaCol: {
    paddingHorizontal: 6,
    paddingBottom: 8,
    gap: 6,
  },
  favFitBtn: {
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#4A90E2',
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  favFitBtnT: {
    color: '#4A90E2',
    fontSize: 11,
    fontWeight: '800',
  },
  fav360Btn: {
    backgroundColor: '#F5F0FF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  fav360BtnT: {
    color: '#8B5CF6',
    fontSize: 11,
    fontWeight: '800',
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
