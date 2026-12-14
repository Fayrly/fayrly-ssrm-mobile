import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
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

const ONBOARDING_STEPS: {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    id: 'discover',
    label: 'Jelajahi',
    title: 'Temukan event yang relevan',
    description: 'Konser, festival, hingga kegiatan komunitas terdekat dalam satu tempat.',
    icon: 'compass-outline',
  },
  {
    id: 'tickets',
    label: 'Tiket Instan',
    title: 'Checkout cepat, QR siap pakai',
    description: 'Pesan tiket tanpa antre dan simpan e-ticket langsung di akunmu.',
    icon: 'ticket-outline',
  },
  {
    id: 'reviews',
    label: 'Ulasan',
    title: 'Keputusan lebih yakin',
    description: 'Lihat ulasan terverifikasi dari penonton sebelum menentukan pilihan.',
    icon: 'chatbubble-ellipses-outline',
  },
];

export default function LoginScreen() {
  const { mode, c, styles } = useSignInTheme();
  const { login, loginWithFirebase } = useAuth();
  const insets = useSafeAreaInsets();

  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderName | null>(null);
  const busy = loading || oauthLoading !== null;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % ONBOARDING_STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const currentStep = ONBOARDING_STEPS[activeStep];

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
            { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 28 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={styles.topBar}>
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
              <Pressable
                onPress={() => router.push('/daftar')}
                hitSlop={8}
                accessibilityRole="button"
                style={({ pressed }) => [styles.registerPill, pressed && styles.pressed]}
              >
                <Text style={styles.registerPillText}>Buat akun</Text>
              </Pressable>
            </View>

            <View style={styles.onboardingCard}>
              <View style={styles.stepTabs}>
                {ONBOARDING_STEPS.map((step, index) => {
                  const selected = index === activeStep;
                  return (
                    <Pressable
                      key={step.id}
                      onPress={() => setActiveStep(index)}
                      style={[styles.stepTab, selected && styles.stepTabActive]}
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                    >
                      <Text style={[styles.stepTabText, selected && styles.stepTabTextActive]}>
                        {step.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.stepBody}>
                <View style={styles.stepIconBox}>
                  <Ionicons name={currentStep.icon} size={20} color={c.mint700} />
                </View>
                <View style={styles.stepCopy}>
                  <Text style={styles.stepTitle}>{currentStep.title}</Text>
                  <Text style={styles.stepDesc}>{currentStep.description}</Text>
                </View>
              </View>
            </View>

            <View style={styles.authCard}>
              <Text style={styles.title} accessibilityRole="header">
                Masuk ke Fayrly
              </Text>
              <Text style={styles.subtitle}>
                Kelola tiket, jelajahi event, dan pantau pesananmu.
              </Text>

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
                  hitSlop={8}
                  accessibilityRole="link"
                  style={styles.forgotLink}
                >
                  <Text style={styles.forgotText}>Lupa kata sandi?</Text>
                </Pressable>

                <Button
                  label="Masuk"
                  onPress={submit}
                  loading={loading}
                  disabled={oauthLoading !== null}
                />
              </View>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Atau lanjutkan dengan</Text>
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
                      <Ionicons name={icon} size={18} color={c.ink} />
                    )}
                    <Text style={styles.oauthText}>{name}</Text>
                  </Pressable>
                ))}
              </View>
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
      paddingHorizontal: 20,
      justifyContent: 'center',
    },
    container: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: 16,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    logo: {
      width: 92,
      height: 30,
    },
    registerPill: {
      height: 36,
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    registerPillText: {
      fontFamily: f.semibold,
      fontSize: 13,
      color: c.ink,
    },
    onboardingCard: {
      backgroundColor: c.paper,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.line,
      padding: 16,
      gap: 14,
    },
    stepTabs: {
      flexDirection: 'row',
      backgroundColor: c.wash,
      borderRadius: radius.pill,
      padding: 4,
      gap: 4,
    },
    stepTab: {
      flex: 1,
      paddingVertical: 7,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepTabActive: {
      backgroundColor: c.paper,
      borderWidth: 1,
      borderColor: c.line,
    },
    stepTabText: {
      fontFamily: f.medium,
      fontSize: 12,
      color: c.muted,
    },
    stepTabTextActive: {
      fontFamily: f.semibold,
      color: c.ink,
    },
    stepBody: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    stepIconBox: {
      width: 40,
      height: 40,
      borderRadius: radius.sm,
      backgroundColor: c.mint50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepCopy: {
      flex: 1,
      gap: 2,
    },
    stepTitle: {
      fontFamily: f.semibold,
      fontSize: 15,
      lineHeight: 20,
      color: c.ink,
    },
    stepDesc: {
      fontFamily: f.regular,
      fontSize: 13,
      lineHeight: 19,
      color: c.muted,
    },
    authCard: {
      backgroundColor: c.paper,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.line,
      padding: 20,
    },
    title: {
      fontFamily: f.bold,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.5,
      color: c.ink,
    },
    subtitle: {
      fontFamily: f.regular,
      fontSize: 13,
      lineHeight: 19,
      color: c.muted,
      marginTop: 4,
    },
    form: {
      marginTop: 18,
      gap: 14,
    },
    forgotLink: {
      alignSelf: 'flex-end',
      paddingVertical: 2,
    },
    forgotText: {
      fontFamily: f.medium,
      fontSize: 12,
      color: c.mint700,
    },
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 20,
      marginBottom: 14,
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
      gap: 10,
    },
    oauthButton: {
      flex: 1,
      height: 46,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.canvas,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    oauthText: {
      fontFamily: f.semibold,
      fontSize: 13,
      color: c.ink,
    },
    oauthDisabled: {
      opacity: 0.45,
    },
    pressed: {
      opacity: 0.78,
    },
  });
}
