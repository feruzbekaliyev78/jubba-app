import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { notificationsEnabled, setNotificationsEnabled, language, setLanguage } = useSettings();
  const { user, updateProfile } = useAuth();
  const [likesPublic, setLikesPublic] = useState(false);
  const [favoritesPublic, setFavoritesPublic] = useState(false);
  const [editType, setEditType] = useState<'name' | null>(null);
  const [editValue, setEditValue] = useState('');
  const [detectingCity, setDetectingCity] = useState(false);
  const [cityPickerVisible, setCityPickerVisible] = useState(false);
  const manualCities = ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана'];

  const openMail = async () => {
    const url = 'mailto:hello@jubba.app?subject=JUBBA%20Support';
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        Alert.alert('Ошибка', 'Не удалось открыть почтовое приложение.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert('Ошибка', 'Не удалось открыть почтовое приложение.');
    }
  };

  const startEdit = (type: 'name') => {
    setEditType(type);
    setEditValue(user?.name ?? '');
  };

  const closeEditModal = () => {
    setEditType(null);
    setEditValue('');
  };

  const saveEdit = async () => {
    const value = editValue.trim();
    if (!value || !editType) {
      return;
    }
    await updateProfile({ name: value });
    closeEditModal();
  };

  const detectCity = async () => {
    setDetectingCity(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Нет доступа', 'Разрешите доступ к геолокации в настройках');
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      const cityName = place?.city || place?.subregion || place?.region;

      if (!cityName) {
        Alert.alert('Ошибка', 'Не удалось определить город. Выберите вручную.');
        return;
      }

      await updateProfile({ city: cityName });
      Alert.alert('Готово', `Город определён: ${cityName}`);
    } catch {
      Alert.alert('Ошибка', 'Не удалось определить город. Попробуйте позже.');
    } finally {
      setDetectingCity(false);
    }
  };

  const selectCityManually = async (city: string) => {
    await updateProfile({ city });
    setCityPickerVisible(false);
    Alert.alert('Готово', `Город обновлён: ${city}`);
  };

  const changeAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Нужен доступ', 'Разрешите доступ к галерее для смены аватара.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!result.canceled && result.assets.length > 0) {
      await updateProfile({ avatarUri: result.assets[0].uri });
      Alert.alert('Готово', 'Аватар обновлен.');
    }
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.topBar}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={s.title}>Настройки</Text>
        <View style={s.backBtn} />
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={s.sectionTitle}>ПРОФИЛЬ</Text>
        <View style={s.card}>
          <TouchableOpacity style={s.row} activeOpacity={0.75} onPress={() => startEdit('name')}>
            <View style={s.rowLeft}>
              <Ionicons name="person-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Изменить имя</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} activeOpacity={0.75} onPress={() => void detectCity()}>
            <View style={s.rowLeft}>
              <Ionicons name="location-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Изменить город</Text>
            </View>
            {detectingCity ? (
              <ActivityIndicator size="small" color="#111" />
            ) : (
              <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
            )}
          </TouchableOpacity>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} activeOpacity={0.75} onPress={() => setCityPickerVisible(true)}>
            <View style={s.rowLeft}>
              <Ionicons name="list-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Или выбрать вручную</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} activeOpacity={0.75} onPress={() => void changeAvatar()}>
            <View style={s.rowLeft}>
              <Ionicons name="image-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Изменить аватар</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        <Text style={s.sectionTitle}>УВЕДОМЛЕНИЯ</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={s.rowLeft}>
              <Ionicons name="notifications-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Push-уведомления</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <Text style={s.sectionTitle}>ЯЗЫК</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={s.rowLeft}>
              <Ionicons name="language-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Язык интерфейса</Text>
            </View>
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
        </View>

        <Text style={s.sectionTitle}>КОНФИДЕНЦИАЛЬНОСТЬ</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={s.rowLeft}>
              <Ionicons name="heart-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Показывать лайки публично</Text>
            </View>
            <Switch
              value={likesPublic}
              onValueChange={setLikesPublic}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
              thumbColor="#fff"
            />
          </View>
          <View style={s.divider} />
          <View style={s.row}>
            <View style={s.rowLeft}>
              <Ionicons name="bookmark-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Показывать избранное публично</Text>
            </View>
            <Switch
              value={favoritesPublic}
              onValueChange={setFavoritesPublic}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <Text style={s.sectionTitle}>О ПРИЛОЖЕНИИ</Text>
        <View style={s.card}>
          <View style={s.row}>
            <View style={s.rowLeft}>
              <Ionicons name="information-circle-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Версия</Text>
            </View>
            <Text style={s.versionText}>1.0.0</Text>
          </View>
          <View style={s.divider} />
          <TouchableOpacity style={s.row} activeOpacity={0.75} onPress={openMail}>
            <View style={s.rowLeft}>
              <Ionicons name="mail-outline" size={20} color="#111" />
              <Text style={s.rowLabel}>Написать нам</Text>
            </View>
            <Ionicons name="open-outline" size={18} color="#C7C7CC" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={Boolean(editType)} transparent animationType="fade" onRequestClose={closeEditModal}>
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Изменить имя</Text>
            <TextInput
              value={editValue}
              onChangeText={setEditValue}
              style={s.input}
              autoFocus
              placeholder="Введите имя"
              placeholderTextColor="#999"
            />
            <View style={s.modalActions}>
              <TouchableOpacity style={s.modalBtnSecondary} onPress={closeEditModal} activeOpacity={0.85}>
                <Text style={s.modalBtnSecondaryText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.modalBtnPrimary} onPress={() => void saveEdit()} activeOpacity={0.85}>
                <Text style={s.modalBtnPrimaryText}>Сохранить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={cityPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCityPickerVisible(false)}
      >
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Выбери город</Text>
            {manualCities.map((city) => (
              <TouchableOpacity
                key={city}
                style={s.cityRow}
                onPress={() => void selectCityManually(city)}
                activeOpacity={0.8}
              >
                <Text style={s.cityRowText}>{city}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[s.modalBtnSecondary, { alignSelf: 'flex-end', marginTop: 8 }]}
              onPress={() => setCityPickerVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={s.modalBtnSecondaryText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 4,
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ECECEC',
  },
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 10,
  },
  rowLabel: {
    fontSize: 16,
    color: '#111',
    flexShrink: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#EEEEEE',
    marginLeft: 44,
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
  versionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111',
    marginBottom: 12,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    paddingHorizontal: 12,
    color: '#111',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  modalBtnSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F2F2F2',
  },
  modalBtnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  modalBtnPrimary: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#111',
  },
  modalBtnPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  cityRow: {
    minHeight: 42,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ECECEC',
  },
  cityRowText: {
    fontSize: 15,
    color: '#111',
    fontWeight: '600',
  },
});
