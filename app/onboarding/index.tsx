import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

export default function OnboardingWelcomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <SafeAreaView style={s.root}>
      <View style={s.logoWrap}>
        <Text style={s.logo}>JUBBA</Text>
      </View>

      <View style={s.content}>
        <Text style={s.title}>Привет, {user?.name ?? 'друг'}!</Text>
        <Text style={s.subtitle}>Настроим приложение под тебя — займёт 1 минуту</Text>
      </View>

      <Pressable style={s.button} onPress={() => router.push('/onboarding/gender')}>
        <Text style={s.buttonText}>Начать</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  logoWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  logo: {
    color: '#111111',
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: 6,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#111111',
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 14,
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
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
