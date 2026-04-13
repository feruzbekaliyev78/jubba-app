import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/context/AuthContext';

const SPLASH_MS = 1400;

export default function SplashScreen() {
  const router = useRouter();
  const { isReady, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const t = setTimeout(() => {
      if (isAuthenticated) {
        if (user?.hasCompletedOnboarding) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding');
        }
      } else {
        router.replace('/auth');
      }
    }, SPLASH_MS);

    return () => clearTimeout(t);
  }, [router, isReady, isAuthenticated, user]);

  return (
    <View style={s.root}>
      <Text style={s.title}>JUBBA</Text>
      <Text style={s.subtitle}>Your AI Fashion Assistant</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: '700',
    letterSpacing: 8,
  },
  subtitle: {
    marginTop: 12,
    color: '#888888',
    fontSize: 14,
  },
});
