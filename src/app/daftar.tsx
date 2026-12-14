import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, NoticeModal } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { safeNext } from '@/lib/navigation';
import { useThemeMode, type ThemeMode } from '@/lib/theme-mode';
import { dark, f, c as light, type Colors } from '@/theme';

const TOTAL_STEPS = 4;

export default function RegisterScreen() {
  const { mode, c, styles } = useSignUpTheme();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { register } = useAuth();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState(0);
  const prevStep = useRef(0);
  const [stepOpacity] = useState(() => new Animated.Value(1));
  const [stepTranslateX] = useState(() => new Animated.Value(0));
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const destination = safeNext(next);

  useEffect(() => {
    const direction = step >= prevStep.current ? 1 : -1;
    prevStep.current = step;
    stepOpacity.setValue(0);
    stepTranslateX.setValue(direction * 24);
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.parallel([
      Animated.timing(stepOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
      Animated.timing(stepTranslateX, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [step, stepOpacity, stepTranslateX]);

  const goBack = () => {
    setError(null);
    if (step > 0) {
      setStep((prev) => prev - 1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/onboarding');
    }
  };

  const nextStep = () => {
    setError(null);
    if (step === 0) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Masukkan alamat email yang valid.');
        return;
      }
      setStep(1);
      return;
    }
    if (step === 1) {
      if (name.trim().length < 2) {
        setError('Nama minimal 2 karakter.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (phone.trim().length > 32) {
        setError('Nomor telepon maksimal 32 karakter.');
        return;
      }
      setStep(3);
    }
  };

  const submit = async () => {
    if (loading) {
      return;
    }
    setError(null);

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (password.length > 72) {
      setError('Kata sandi maksimal 72 karakter.');
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Kata sandi harus memuat huruf dan angka.');
      return;
    }
    if (password !== confirmation) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
    } catch (cause) {
      setError(registerError(cause));
      setLoading(false);
    }
  };

  const progressPct = ((step + 1) / TOTAL_STEPS) * 100;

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

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>

          <Animated.View
            style={{
              opacity: stepOpacity,
              transform: [{ translateX: stepTranslateX }],
            }}
          >
            <View style={styles.stepHeader}>
            <Text style={styles.stepCounter}>
              Langkah {step + 1} dari {TOTAL_STEPS}
            </Text>
            {step === 0 ? (
              <>
                <Text style={styles.title}>Apa alamat emailmu?</Text>
                <Text style={styles.subtitle}>
                  Kami gunakan untuk mengirim e-ticket QR dan notifikasi pesanan.
                </Text>
              </>
            ) : null}
            {step === 1 ? (
              <>
                <Text style={styles.title}>Siapa nama lengkapmu?</Text>
                <Text style={styles.subtitle}>
                  Nama ini akan tampil di tiket dan ulasan event yang kamu tulis.
                </Text>
              </>
            ) : null}
            {step === 2 ? (
              <>
                <Text style={styles.title}>Nomor telepon (opsional)</Text>
                <Text style={styles.subtitle}>
                  Memudahkan konfirmasi jika ada pembaruan jadwal event.
                </Text>
              </>
            ) : null}
            {step === 3 ? (
              <>
                <Text style={styles.title}>Buat kata sandi</Text>
                <Text style={styles.subtitle}>
                  Minimal 8 karakter dengan kombinasi huruf dan angka.
                </Text>
              </>
            ) : null}
          </View>

          <View style={styles.fieldArea}>
            {step === 0 ? (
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
                onSubmitEditing={nextStep}
              />
            ) : null}

            {step === 1 ? (
              <Field
                label="Nama lengkap"
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Budi Santoso"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                maxLength={120}
                returnKeyType="next"
                onSubmitEditing={nextStep}
              />
            ) : null}

            {step === 2 ? (
              <Field
                label="Nomor telepon"
                value={phone}
                onChangeText={setPhone}
                placeholder="08xxxxxxxxxx"
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                maxLength={32}
                returnKeyType="next"
                onSubmitEditing={nextStep}
              />
            ) : null}

            {step === 3 ? (
              <View style={styles.passwordGroup}>
                <Field
                  label="Kata sandi"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimal 8 karakter, huruf dan angka"
                  secure
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  maxLength={72}
                  returnKeyType="next"
                />
                <Field
                  label="Ulangi kata sandi"
                  value={confirmation}
                  onChangeText={setConfirmation}
                  placeholder="Ketik ulang kata sandi"
                  secure
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  maxLength={72}
                  returnKeyType="go"
                  onSubmitEditing={submit}
                />
              </View>
            ) : null}
          </View>
          </Animated.View>

          <View style={styles.bottomActions}>
            {step < 3 ? (
              <>
                <Button label="Lanjut" onPress={nextStep} />
                {step === 2 ? (
                  <Pressable
                    onPress={() => {
                      setPhone('');
                      setStep(3);
                    }}
                    hitSlop={10}
                    accessibilityRole="button"
                    style={styles.skipStep}
                  >
                    <Text style={styles.skipStepText}>Lewati langkah ini</Text>
                  </Pressable>
                ) : null}
              </>
            ) : (
              <Button label="Selesai & Daftar" onPress={submit} loading={loading} />
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>Sudah punya akun?</Text>
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/masuk', params: destination ? { next: destination } : {} })
                }
                hitSlop={8}
                accessibilityRole="link"
              >
                <Text style={styles.footerLink}>Masuk di sini</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <NoticeModal
        title="Pendaftaran belum berhasil"
        message={error}
        onClose={() => setError(null)}
      />
    </View>
  );
}

function registerError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) {
      return 'Email ini sudah terdaftar. Coba masuk dengan akun tersebut.';
    }
    if (error.status === 429) {
      return 'Terlalu banyak percobaan. Coba lagi nanti.';
    }
    if (error.status === 422) {
      return 'Pendaftaran tidak dapat diproses. Periksa kembali data yang kamu isi.';
    }
    if (error.status === 0) {
      return error.message;
    }
    if (error.status >= 500) {
      return 'Server sedang bermasalah. Coba lagi sebentar.';
    }
    return 'Pendaftaran tidak dapat diproses. Periksa data kamu lalu coba lagi.';
  }
  return 'Tidak dapat terhubung ke server. Periksa koneksimu.';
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
    progressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: c.line,
      marginTop: 18,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: c.mint700,
    },
    stepHeader: {
      marginTop: 28,
      gap: 6,
    },
    stepCounter: {
      fontFamily: f.semibold,
      fontSize: 12,
      color: c.mint700,
    },
    title: {
      fontFamily: f.bold,
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.6,
      color: c.ink,
    },
    subtitle: {
      fontFamily: f.regular,
      fontSize: 14,
      lineHeight: 21,
      color: c.muted,
    },
    fieldArea: {
      marginTop: 28,
    },
    passwordGroup: {
      gap: 16,
    },
    bottomActions: {
      marginTop: 'auto',
      paddingTop: 28,
      gap: 14,
    },
    skipStep: {
      alignSelf: 'center',
      paddingVertical: 6,
    },
    skipStepText: {
      fontFamily: f.medium,
      fontSize: 13,
      color: c.muted,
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

function useSignUpTheme(): { mode: ThemeMode; c: Colors; styles: ReturnType<typeof buildStyles> } {
  const { mode } = useThemeMode();
  const c = mode === 'dark' ? dark : light;
  return { mode, c, styles: buildStyles(c) };
}
