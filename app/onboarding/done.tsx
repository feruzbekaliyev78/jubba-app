import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

export default function OnboardingDoneScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAuth();
  const { gender, styles } = useLocalSearchParams<{ gender?: string; styles?: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parsedStyles = useMemo(() => {
    if (!styles) {
      return [];
    }
    return styles.split('|').filter(Boolean);
  }, [styles]);

  const handleDone = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    await completeOnboarding(gender ?? 'Не указан', parsedStyles);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={s.root}>
      <View style={s.progressRow}>
        <View style={s.dot} />
        <View style={s.dot} />
        <View style={[s.dot, s.dotActive]} />
      </View>

      <View style={s.centerContent}>
        <Text style={s.emoji}>🎉</Text>
        <Text style={s.title}>Готово!</Text>
        <Text style={s.subtitle}>JUBBA настроен под тебя. Приятного шопинга!</Text>
      </View>

      <Pressable style={[s.button, isSubmitting && s.buttonDisabled]} onPress={handleDone} disabled={isSubmitting}>
        <Text style={s.buttonText}>Перейти в приложение</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 26,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  dotActive: {
    backgroundColor: '#111111',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  emoji: {
    fontSize: 70,
    marginBottom: 16,
  },
  title: {
    color: '#111111',
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 12,
    color: '#5C5C5C',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 23,
  },
  button: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
