import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, NoticeModal, type IconName } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { providerErrorMessage, providerIdToken, type OAuthProviderName } from '@/lib/oauth';
import { useThemeMode, type ThemeMode } from '@/lib/theme-mode';
import { dark, f, c as light, radius, type Colors } from '@/theme';

const OAUTH_PROVIDERS: { name: OAuthProviderName; icon: IconName }[] = [
  { name: 'Google', icon: 'logo-google' },
  { name: 'Apple', icon: 'logo-apple' },
];

export default function LoginScreen() {
  const { mode, c, styles } = useSignInTheme();
  const { login, loginWithFirebase } = useAuth();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderName | null>(null);
  const busy = loading || oauthLoading !== null;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/onboarding');
    }
  };

  const submit = async () => {
    if (busy) {
      return;
    }
    setError(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setError('Kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      await login(trimmed, password);
    } catch (cause) {
      setError(loginError(cause));
      setLoading(false);
    }
  };

  const signInWith = async (provider: OAuthProviderName) => {
    if (busy) {
      return;
    }
    setError(null);
    setOauthLoading(provider);
    try {
      const idToken = await providerIdToken(provider);
      await loginWithFirebase(idToken);
    } catch (cause) {
      setError(oauthError(cause, provider));
      setOauthLoading(null);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <Pressable
              onPress={goBack}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={20} color={c.ink} />
            </Pressable>
            <Image
              source={
                mode === 'dark'
                  ? require('../../assets/images/splash-logo-light.png')
                  : require('../../assets/images/logo-ink.png')
              }
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="Fayrly"
            />
          </View>

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Masuk
            </Text>
            <Text style={styles.subtitle}>
              Selamat datang kembali. Masuk untuk melihat tiket dan event favoritmu.
            </Text>
          </View>

          <View style={styles.form}>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="nama@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              autoCorrect={false}
              returnKeyType="next"
            />
            <Field
              label="Kata sandi"
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan kata sandi"
              secure
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />

            <Pressable
              onPress={() => router.push('/lupa-password')}
              hitSlop={10}
              accessibilityRole="link"
              style={styles.forgotLink}
            >
              <Text style={styles.forgotText}>Lupa kata sandi?</Text>
            </Pressable>
          </View>

          <View style={styles.bottomActions}>
            <Button
              label="Masuk"
              onPress={submit}
              loading={loading}
              disabled={oauthLoading !== null}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.oauthRow}>
              {OAUTH_PROVIDERS.map(({ name, icon }) => (
                <Pressable
                  key={name}
                  onPress={() => signInWith(name)}
                  disabled={busy}
                  accessibilityRole="button"
                  accessibilityLabel={`Masuk dengan ${name}`}
                  accessibilityState={{ disabled: busy, busy: oauthLoading === name }}
                  style={({ pressed }) => [
                    styles.oauthButton,
                    pressed && !busy && styles.pressed,
                    busy && oauthLoading !== name && styles.oauthDisabled,
                  ]}
                >
                  {oauthLoading === name ? (
                    <ActivityIndicator size="small" color={c.mint700} />
                  ) : (
                    <Ionicons name={icon} size={20} color={c.ink} />
                  )}
                  <Text style={styles.oauthText}>{name}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Belum punya akun?</Text>
              <Pressable
                onPress={() => router.push('/daftar')}
                hitSlop={8}
                accessibilityRole="link"
              >
                <Text style={styles.footerLink}>Daftar sekarang</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <NoticeModal
        title="Masuk belum berhasil"
        message={error}
        onClose={() => setError(null)}
      />
    </View>
  );
}

function useSignInTheme(): { mode: ThemeMode; c: Colors; styles: ReturnType<typeof buildStyles> } {
  const { mode } = useThemeMode();
  const c = mode === 'dark' ? dark : light;
  return { mode, c, styles: buildStyles(c) };
}

function loginError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Email atau kata sandi salah.';
    }
    if (error.status === 429) {
      return 'Terlalu banyak percobaan. Coba lagi nanti.';
    }
    if (error.status >= 500) {
      return 'Server sedang bermasalah. Coba lagi sebentar.';
    }
    return error.message;
  }
  return 'Tidak dapat terhubung ke server. Periksa koneksimu.';
}

function oauthError(error: unknown, provider: OAuthProviderName): string {
  const providerMessage = providerErrorMessage(error, provider);
  if (providerMessage) {
    return providerMessage;
  }
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return `Sesi ${provider} tidak valid. Coba masuk lagi.`;
      case 403:
        return 'Email akun ini belum terverifikasi di penyedia masuk.';
      case 409:
        return 'Email ini sudah terhubung dengan metode masuk lain.';
      case 429:
        return 'Terlalu banyak percobaan. Coba lagi nanti.';
      case 503:
        return `Masuk dengan ${provider} belum dikonfigurasi di server.`;
    }
    return loginError(error);
  }
  return `Tidak dapat masuk dengan ${provider}. Coba lagi.`;
}

function buildStyles(c: Colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.canvas,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logo: {
      width: 76,
      height: 24,
    },
    header: {
      marginTop: 28,
      gap: 6,
    },
    title: {
      fontFamily: f.bold,
      fontSize: 30,
      lineHeight: 36,
      letterSpacing: -0.8,
      color: c.ink,
    },
    subtitle: {
      fontFamily: f.regular,
      fontSize: 14,
      lineHeight: 21,
      color: c.muted,
    },
    form: {
      marginTop: 28,
      gap: 16,
    },
    forgotLink: {
      alignSelf: 'flex-end',
      paddingVertical: 2,
    },
    forgotText: {
      fontFamily: f.semibold,
      fontSize: 13,
      color: c.mint700,
    },
    bottomActions: {
      marginTop: 'auto',
      paddingTop: 28,
      gap: 16,
    },
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: c.line,
    },
    dividerText: {
      fontFamily: f.regular,
      fontSize: 12,
      color: c.soft,
    },
    oauthRow: {
      flexDirection: 'row',
      gap: 12,
    },
    oauthButton: {
      flex: 1,
      height: 50,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    oauthText: {
      fontFamily: f.semibold,
      fontSize: 14,
      color: c.ink,
    },
    oauthDisabled: {
      opacity: 0.45,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
      marginTop: 4,
    },
    footerText: {
      fontFamily: f.regular,
      fontSize: 13,
      color: c.muted,
    },
    footerLink: {
      fontFamily: f.semibold,
      fontSize: 13,
      color: c.mint700,
    },
    pressed: {
      opacity: 0.78,
    },
  });
}
