import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signInAnonymously, signOut } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { firebaseAuth } from '@/config/firebase';
import { AUTH_TOKEN_STORAGE_KEY } from '@/services/api';

const AUTH_STORAGE_KEY = 'jubba.auth';

type AuthUser = {
  name: string;
  phone: string;
  city?: string;
  avatarUri?: string;
  hasCompletedOnboarding: boolean;
  gender?: string;
  styles?: string[];
};

type AuthContextValue = {
  isReady: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  authToken: string | null;
  login: (phone: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (gender: string, styles: string[]) => Promise<void>;
  updateProfile: (updates: Partial<Pick<AuthUser, 'name' | 'city' | 'avatarUri'>>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readFirebaseIdToken(): Promise<string | null> {
  if (!firebaseAuth || !firebaseAuth.currentUser) {
    return null;
  }
  try {
    return await firebaseAuth.currentUser.getIdToken();
  } catch (error) {
    console.warn('Failed to get Firebase ID token', error);
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const hydrateAuth = async () => {
      try {
        const saved = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (saved && isMounted) {
          const parsed = JSON.parse(saved) as Partial<AuthUser>;
          const hydratedUser: AuthUser = {
            name: parsed.name ?? 'JUBBA User',
            phone: parsed.phone ?? '',
            city: parsed.city,
            avatarUri: parsed.avatarUri,
            hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
            gender: parsed.gender,
            styles: parsed.styles ?? [],
          };
          setUser(hydratedUser);
        }
        const savedToken = await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
        if (isMounted) {
          setAuthToken(savedToken ?? null);
        }
      } catch (error) {
        console.warn('Failed to hydrate auth state', error);
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    hydrateAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (phone: string) => {
    const authUser: AuthUser = {
      name: 'JUBBA User',
      phone,
      city: 'Ташкент',
      hasCompletedOnboarding: false,
      styles: [],
    };
    setUser(authUser);

    let firebaseToken: string | null = null;
    try {
      if (firebaseAuth && !firebaseAuth.currentUser) {
        await signInAnonymously(firebaseAuth);
      }
      firebaseToken = await readFirebaseIdToken();
    } catch (error) {
      console.warn('Firebase login failed, using local auth fallback', error);
      firebaseToken = null;
    }

    setAuthToken(firebaseToken);
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      if (firebaseToken) {
        await AsyncStorage.setItem(AUTH_TOKEN_STORAGE_KEY, firebaseToken);
      } else {
        await AsyncStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
    } catch (error) {
      console.warn('Failed to persist auth state', error);
    }
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setAuthToken(null);
    try {
      if (firebaseAuth) {
        await signOut(firebaseAuth);
      }
    } catch (error) {
      console.warn('Failed to sign out from Firebase', error);
    }

    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      await AsyncStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear auth state', error);
    }
    router.replace('/auth');
  }, [router]);

  const completeOnboarding = useCallback(async (gender: string, styles: string[]) => {
    setUser((prev) => {
      if (!prev) {
        return prev;
      }
      return {
        ...prev,
        hasCompletedOnboarding: true,
        gender,
        styles,
      };
    });

    try {
      const saved = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (!saved) {
        return;
      }
      const parsed = JSON.parse(saved) as Partial<AuthUser>;
      const nextUser: AuthUser = {
        name: parsed.name ?? 'JUBBA User',
        phone: parsed.phone ?? '',
        city: parsed.city,
        avatarUri: parsed.avatarUri,
        hasCompletedOnboarding: true,
        gender,
        styles,
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } catch (error) {
      console.warn('Failed to persist onboarding state', error);
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<Pick<AuthUser, 'name' | 'city' | 'avatarUri'>>) => {
    let nextUser: AuthUser | null = null;
    setUser((prev) => {
      if (!prev) {
        return prev;
      }
      nextUser = {
        ...prev,
        ...updates,
      };
      return nextUser;
    });

    if (!nextUser) {
      return;
    }

    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } catch (error) {
      console.warn('Failed to persist profile changes', error);
    }
  }, []);

  const value = useMemo(
    () => ({
      isReady,
      isAuthenticated: Boolean(user),
      user,
      authToken,
      login,
      logout,
      completeOnboarding,
      updateProfile,
    }),
    [isReady, user, authToken, login, logout, completeOnboarding, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
