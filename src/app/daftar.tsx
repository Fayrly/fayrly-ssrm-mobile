import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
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
import { dark, f, c as light, radius, type Colors } from '@/theme';

const HIGHLIGHTS = [
  'E-ticket QR instan',
  'Riwayat pesanan rapi',
  'Ulasan terverifikasi',
];

export default function RegisterScreen() {
  const { mode, c, styles } = useSignUpTheme();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { register } = useAuth();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const destination = safeNext(next);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/masuk');
    }
  };

  const submit = async () => {
    if (loading) {
      return;
    }
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Nama minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (trimmedPhone.length > 32) {
      setError('Nomor telepon maksimal 32 karakter.');
      return;
    }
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
        name: trimmedName,
        email: trimmedEmail,
        password,
        phone: trimmedPhone || undefined,
      });
    } catch (cause) {
      setError(registerError(cause));
      setLoading(false);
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
              <View style={styles.topLeft}>
                <Pressable
                  onPress={goBack}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Kembali"
                  style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
                >
                  <Ionicons name="arrow-back" size={18} color={c.ink} />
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

              <Pressable
                onPress={() =>
                  router.push({ pathname: '/masuk', params: destination ? { next: destination } : {} })
                }
                hitSlop={8}
                accessibilityRole="button"
                style={({ pressed }) => [styles.loginPill, pressed && styles.pressed]}
              >
                <Text style={styles.loginPillText}>Masuk</Text>
              </Pressable>
            </View>

            <View style={styles.highlightStrip}>
              {HIGHLIGHTS.map((item) => (
                <View key={item} style={styles.highlightItem}>
                  <Ionicons name="checkmark-circle" size={14} color={c.mint700} />
                  <Text style={styles.highlightText}>{item}</Text>
                </View>
              ))}
            </View>

            <View style={styles.authCard}>
              <Text style={styles.title} accessibilityRole="header">
                Buat akun Fayrly
              </Text>
              <Text style={styles.subtitle}>
                Satu akun untuk menjelajah event, memesan tiket, dan menulis ulasan.
              </Text>

              <View style={styles.form}>
                <Field
                  label="Nama lengkap"
                  value={name}
                  onChangeText={setName}
                  placeholder="Nama yang tampil di ulasan"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  maxLength={120}
                  returnKeyType="next"
                />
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
                  label="Nomor telepon (opsional)"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="08xxxxxxxxxx"
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  maxLength={32}
                  returnKeyType="next"
                />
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

                <Button label="Daftar" onPress={submit} loading={loading} />
              </View>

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

              <Text style={styles.legal}>
                Dengan mendaftar, kamu setuju memakai data akun hanya untuk keperluan event di Fayrly.
              </Text>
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
      paddingHorizontal: 20,
      justifyContent: 'center',
    },
    container: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: 14,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    topLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logo: {
      width: 84,
      height: 26,
    },
    loginPill: {
      height: 36,
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loginPillText: {
      fontFamily: f.semibold,
      fontSize: 13,
      color: c.ink,
    },
    highlightStrip: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      backgroundColor: c.paper,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    highlightItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    highlightText: {
      fontFamily: f.medium,
      fontSize: 12,
      color: c.ink,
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
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
      marginTop: 16,
    },
    footerText: {
      fontFamily: f.regular,
      fontSize: 12,
      color: c.muted,
    },
    footerLink: {
      fontFamily: f.semibold,
      fontSize: 12,
      color: c.mint700,
    },
    legal: {
      fontFamily: f.regular,
      fontSize: 10,
      lineHeight: 16,
      color: c.soft,
      textAlign: 'center',
      marginTop: 10,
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
