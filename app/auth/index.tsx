import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function AuthWelcomeScreen() {
  const router = useRouter();

  return (
    <View style={s.root}>
      <View style={s.centerContent}>
        <Text style={s.logo}>JUBBA</Text>
        <Text style={s.subtitle}>Your AI Fashion Assistant</Text>
      </View>

      <View style={s.buttonsWrap}>
        <Pressable style={s.primaryBtn} onPress={() => router.push('/auth/login')}>
          <Text style={s.primaryBtnText}>Войти по номеру телефона</Text>
        </Pressable>

        <Pressable style={s.secondaryBtn}>
          <Text style={s.secondaryBtnText}>Войти через Google</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    paddingTop: 120,
    paddingBottom: 48,
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: '700',
    letterSpacing: 8,
  },
  subtitle: {
    marginTop: 10,
    color: '#8B8B8B',
    fontSize: 14,
  },
  buttonsWrap: {
    gap: 12,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#5B5B5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#D6D6D6',
    fontSize: 16,
    fontWeight: '600',
  },
});
