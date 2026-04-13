import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { LikesProvider } from '@/context/LikesContext';
import { SettingsProvider } from '@/context/SettingsContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

function RootNavigator() {
  const { isReady, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const inAuthFlow = segments[0] === 'auth';
    const inOnboardingFlow = segments[0] === 'onboarding';
    const hasCompletedOnboarding = Boolean(user?.hasCompletedOnboarding);

    if (!isAuthenticated && !inAuthFlow) {
      router.replace('/auth');
      return;
    }

    if (isAuthenticated && !hasCompletedOnboarding && !inOnboardingFlow) {
      router.replace('/onboarding');
      return;
    }

    if (isAuthenticated && hasCompletedOnboarding && (inAuthFlow || inOnboardingFlow)) {
      router.replace('/(tabs)');
    }
  }, [isReady, isAuthenticated, user, router, segments]);

  if (!isReady) {
    return <View style={{ flex: 1, backgroundColor: '#000000' }} />;
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="product" options={{ headerShown: false, presentation: 'modal' }} />
      <Stack.Screen name="outfit" options={{ headerShown: false }} />
      <Stack.Screen name="search" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false }} />
      <Stack.Screen name="fitroom" options={{ headerShown: false }} />
      <Stack.Screen name="model3d" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <LikesProvider>
        <FavoritesProvider>
          <CartProvider>
            <SettingsProvider>
              <RootNavigator />
            </SettingsProvider>
          </CartProvider>
        </FavoritesProvider>
      </LikesProvider>
    </AuthProvider>
  );
}
