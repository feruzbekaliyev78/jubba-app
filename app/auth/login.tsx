import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const UZ_PREFIX = '+998';

export default function AuthLoginScreen() {
  const router = useRouter();
  const [phoneSuffix, setPhoneSuffix] = useState('');

  const fullPhone = useMemo(() => `${UZ_PREFIX}${phoneSuffix}`, [phoneSuffix]);
  const isPhoneValid = phoneSuffix.length === 9;

  return (
    <SafeAreaView style={s.root}>
      <Pressable style={s.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color="#111111" />
      </Pressable>

      <View style={s.content}>
        <Text style={s.title}>Введите номер телефона</Text>

        <View style={s.inputWrap}>
          <Text style={s.prefix}>{UZ_PREFIX}</Text>
          <TextInput
            value={phoneSuffix}
            onChangeText={(text) => setPhoneSuffix(text.replace(/\D/g, '').slice(0, 9))}
            keyboardType="number-pad"
            placeholder="XX XXX XX XX"
            placeholderTextColor="#A0A0A0"
            style={s.input}
          />
        </View>

        <Pressable
          style={[s.submitBtn, !isPhoneValid && s.submitBtnDisabled]}
          disabled={!isPhoneValid}
          onPress={() => router.push({ pathname: '/auth/verify', params: { phone: fullPhone } })}
        >
          <Text style={s.submitBtnText}>Получить код</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    marginLeft: 12,
    marginTop: 4,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 26,
  },
  title: {
    color: '#111111',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
  },
  inputWrap: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  prefix: {
    color: '#111111',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#111111',
    fontSize: 18,
    height: '100%',
  },
  submitBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.45,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
