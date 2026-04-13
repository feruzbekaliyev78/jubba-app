import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GENDER_OPTIONS = ['👨 Мужской', '👩 Женский', '🧒 Унисекс'] as const;

export default function OnboardingGenderScreen() {
  const router = useRouter();
  const [selectedGender, setSelectedGender] = useState<string | null>(null);

  return (
    <SafeAreaView style={s.root}>
      <View style={s.progressRow}>
        <View style={[s.dot, s.dotActive]} />
        <View style={s.dot} />
        <View style={s.dot} />
      </View>

      <Text style={s.title}>Ты...</Text>
      <Text style={s.subtitle}>Выбери свой пол</Text>

      <View style={s.optionsWrap}>
        {GENDER_OPTIONS.map((option) => (
          <Pressable
            key={option}
            style={[s.optionCard, selectedGender === option && s.optionCardSelected]}
            onPress={() => setSelectedGender(option)}
          >
            <Text style={s.optionText}>{option}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[s.button, !selectedGender && s.buttonDisabled]}
        disabled={!selectedGender}
        onPress={() =>
          router.push({
            pathname: '/onboarding/style',
            params: { gender: selectedGender ?? '' },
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
