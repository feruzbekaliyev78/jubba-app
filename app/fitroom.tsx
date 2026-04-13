import { tryOnClothing } from '@/services/fitroom';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Phase = 'select' | 'loading' | 'result' | 'error';

const pickerBase = {
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [3, 4] as [number, number],
  quality: 0.8,
};

export default function FitRoomScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{
    productId?: string;
    productImage?: string;
    productName?: string;
  }>();

  const productId = params.productId ?? '';
  const productImage = params.productImage ?? '';
  const productName = params.productName ?? 'Товар';

  const [phase, setPhase] = useState<Phase>('select');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useLayoutEffect(() => {
    navigation.setOptions({
      gestureEnabled: phase !== 'loading',
    });
  }, [navigation, phase]);

  useEffect(() => {
    if (phase !== 'loading') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [phase]);

  const runTryOn = useCallback(
    async (modelUri: string) => {
      if (!productId) {
        setErrorMessage('Не указан товар');
        setPhase('error');
        return;
      }
      setPhase('loading');
      try {
        const { resultUrl: url } = await tryOnClothing(productId, modelUri, false);
        setResultUrl(url);
        setPhase('result');
      } catch (e) {
        setErrorMessage(e instanceof Error ? e.message : 'Неизвестная ошибка');
        setPhase('error');
      }
    },
    [productId]
  );

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      setErrorMessage('Нужен доступ к камере');
      setPhase('error');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      ...pickerBase,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    await runTryOn(result.assets[0].uri);
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setErrorMessage('Нужен доступ к галерее');
      setPhase('error');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      ...pickerBase,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    await runTryOn(result.assets[0].uri);
  };

  if (phase === 'loading') {
    return (
      <View style={s.loadingRoot}>
        <ActivityIndicator size="large" color="#111" />
        <Text style={s.loadingTitle}>AI примеряет одежду...</Text>
        <Text style={s.loadingHint}>Обычно занимает 10–30 секунд</Text>
      </View>
    );
  }

  if (phase === 'result' && resultUrl) {
    return (
      <View style={s.resultRoot}>
        <Image source={{ uri: resultUrl }} style={s.resultImage} resizeMode="cover" />
        <SafeAreaView edges={['bottom']} style={s.resultBar}>
          <TouchableOpacity style={s.resultBtn} onPress={() => setPhase('select')} activeOpacity={0.9}>
            <Text style={s.resultBtnT}>↩️ Примерить другое</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.resultBtn} onPress={() => router.back()} activeOpacity={0.9}>
            <Text style={s.resultBtnT}>🛍️ Купить</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.resultBtn}
            onPress={() => void Share.share({ url: resultUrl })}
            activeOpacity={0.9}
          >
            <Text style={s.resultBtnT}>📤 Поделиться</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <TouchableOpacity style={s.backRow} onPress={() => router.back()} hitSlop={12}>
          <Text style={s.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={s.errorBody}>
          <Text style={s.errorIcon}>❌</Text>
          <Text style={s.errorText}>{errorMessage}</Text>
          <TouchableOpacity style={s.primaryBtn} onPress={() => setPhase('select')} activeOpacity={0.9}>
            <Text style={s.primaryBtnT}>Попробовать снова</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /* select */
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <TouchableOpacity style={s.backRow} onPress={() => router.back()} hitSlop={12}>
        <Text style={s.backArrow}>←</Text>
      </TouchableOpacity>
      <Text style={s.title}>Примерить</Text>
      <Text style={s.subtitle} numberOfLines={2}>
        {productName}
      </Text>

      <View style={s.previewWrap}>
        {productImage ? (
          <Image source={{ uri: productImage }} style={s.previewImg} resizeMode="contain" />
        ) : (
          <View style={s.previewPlaceholder}>
            <Text style={s.previewPlaceholderT}>Фото товара</Text>
          </View>
        )}
      </View>

      <TouchableOpacity style={s.primaryBtn} onPress={() => void openCamera()} activeOpacity={0.9}>
        <Text style={s.primaryBtnT}>📷 Сфотографироваться</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[s.primaryBtn, s.secondaryBtn]} onPress={() => void openGallery()} activeOpacity={0.9}>
        <Text style={s.primaryBtnT}>🖼️ Выбрать из галереи</Text>
      </TouchableOpacity>

      <View style={s.spacer} />
      <Text style={s.hint}>Встаньте прямо, лицом к камере, полный рост</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  spacer: {
    flex: 1,
    minHeight: 16,
  },
  backRow: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    marginBottom: 4,
  },
  backArrow: {
    fontSize: 24,
    color: '#111',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  previewWrap: {
    alignSelf: 'center',
    width: 120,
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    marginBottom: 28,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewPlaceholderT: {
    fontSize: 12,
    color: '#999',
  },
  primaryBtn: {
    backgroundColor: '#111',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryBtn: {
    backgroundColor: '#333',
  },
  primaryBtnT: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loadingTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
  },
  loadingHint: {
    marginTop: 8,
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  resultRoot: {
    flex: 1,
    backgroundColor: '#000',
  },
  resultImage: {
    ...StyleSheet.absoluteFillObject,
  },
  resultBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 8,
  },
  resultBtn: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resultBtnT: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
  },
  errorBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
});
