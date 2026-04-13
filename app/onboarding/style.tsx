import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STYLE_OPTIONS = ['😎 Casual', '🔥 Уличный', '🏃 Спорт', '👔 Деловой', '✨ Элегантный'] as const;

export default function OnboardingStyleScreen() {
  const router = useRouter();
  const { gender } = useLocalSearchParams<{ gender?: string }>();
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);

  const canContinue = selectedStyles.length > 0;
  const encodedStyles = useMemo(() => selectedStyles.join('|'), [selectedStyles]);

  const toggleStyle = (styleOption: string) => {
    setSelectedStyles((prev) =>
      prev.includes(styleOption) ? prev.filter((item) => item !== styleOption) : [...prev, styleOption]
    );
  };

  return (
    <SafeAreaView style={s.root}>
      <View style={s.progressRow}>
        <View style={s.dot} />
        <View style={[s.dot, s.dotActive]} />
        <View style={s.dot} />
      </View>

      <Text style={s.title}>Твой стиль</Text>
      <Text style={s.subtitle}>Можно выбрать несколько</Text>

      <View style={s.optionsWrap}>
        {STYLE_OPTIONS.map((option) => (
          <Pressable
            key={option}
            style={[s.optionCard, selectedStyles.includes(option) && s.optionCardSelected]}
            onPress={() => toggleStyle(option)}
          >
            <Text style={s.optionText}>{option}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[s.button, !canContinue && s.buttonDisabled]}
        disabled={!canContinue}
        onPress={() =>
          router.push({
            pathname: '/onboarding/done',
            params: {
              gender: gender ?? '',
              styles: encodedStyles,
            },
          })
        }
      >
        <Text style={s.buttonText}>Далее</Text>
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
  title: {
    color: '#111111',
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 8,
    color: '#6B6B6B',
    fontSize: 16,
  },
  optionsWrap: {
    marginTop: 28,
    gap: 12,
    flex: 1,
  },
  optionCard: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionCardSelected: {
    borderWidth: 2,
    borderColor: '#111111',
    backgroundColor: '#F8F8F8',
  },
  optionText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '600',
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
