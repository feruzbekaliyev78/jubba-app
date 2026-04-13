import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

const CODE_LENGTH = 4;
const RESEND_SECONDS = 60;

export default function AuthVerifyScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const { login } = useAuth();

  const [digits, setDigits] = useState<string[]>(Array.from({ length: CODE_LENGTH }, () => ''));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const code = useMemo(() => digits.join(''), [digits]);
  const isCodeValid = code.length === CODE_LENGTH;
  const phoneLabel = phone ?? '+998';

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const updateDigit = (index: number, value: string) => {
    const sanitized = value.replace(/\D/g, '');
    const nextValue = sanitized.length > 0 ? sanitized[sanitized.length - 1] : '';

    setDigits((prev) => {
      const next = [...prev];
      next[index] = nextValue;
      return next;
    });

    if (nextValue && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleConfirm = async () => {
    if (!isCodeValid) {
      return;
    }
    await login(phoneLabel);
  };

  const handleResend = () => {
    if (secondsLeft > 0) {
      return;
    }
    setDigits(Array.from({ length: CODE_LENGTH }, () => ''));
    inputRefs.current[0]?.focus();
    setSecondsLeft(RESEND_SECONDS);
  };

  return (
    <SafeAreaView style={s.root}>
      <Pressable style={s.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color="#111111" />
      </Pressable>

      <View style={s.content}>
        <Text style={s.title}>Введите код из SMS</Text>
        <Text style={s.subtitle}>Код отправлен на {phoneLabel}</Text>

        <View style={s.codeRow}>
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(value) => updateDigit(index, value)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              style={s.codeInput}
              textAlign="center"
            />
          ))}
        </View>

        <Pressable
          style={[s.submitBtn, !isCodeValid && s.submitBtnDisabled]}
          disabled={!isCodeValid}
          onPress={handleConfirm}
        >
          <Text style={s.submitBtnText}>Подтвердить</Text>
        </Pressable>

        <Pressable style={s.resendWrap} onPress={handleResend} disabled={secondsLeft > 0}>
          <Text style={[s.resendText, secondsLeft > 0 && s.resendTextDisabled]}>
            {secondsLeft > 0 ? `Отправить код повторно через ${secondsLeft}с` : 'Отправить код повторно'}
          </Text>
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
  },
  subtitle: {
    marginTop: 8,
    color: '#7A7A7A',
    fontSize: 14,
  },
  codeRow: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  codeInput: {
    flex: 1,
    height: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    color: '#111111',
    fontSize: 24,
    fontWeight: '700',
  },
  submitBtn: {
    marginTop: 22,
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
  resendWrap: {
    marginTop: 16,
    alignItems: 'center',
  },
  resendText: {
    color: '#111111',
    fontSize: 14,
    fontWeight: '600',
  },
  resendTextDisabled: {
    color: '#999999',
    fontWeight: '500',
  },
});
