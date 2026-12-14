import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, type IconName } from '@/components/ui';
import { useThemeMode, type ThemeMode } from '@/lib/theme-mode';
import { dark, f, c as light, radius, type Colors } from '@/theme';

const FEATURE_SLIDES: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    id: 'discover',
    eyebrow: '01 / Jelajahi',
    title: 'Temukan event yang relevan',
    description: 'Konser, festival, hingga kegiatan komunitas terdekat dalam satu aplikasi.',
    icon: 'compass-outline',
  },
  {
    id: 'tickets',
    eyebrow: '02 / Tiket Instan',
    title: 'Checkout cepat, QR siap pakai',
    description: 'Pesan tiket tanpa antre dan simpan e-ticket langsung di genggaman.',
    icon: 'ticket-outline',
  },
  {
    id: 'reviews',
    eyebrow: '03 / Ulasan',
    title: 'Keputusan lebih yakin',
    description: 'Lihat ulasan terverifikasi dari penonton sebelum menentukan pilihan.',
    icon: 'chatbubble-ellipses-outline',
  },
];

export default function OnboardingScreen() {
  const { mode, c, styles } = useOnboardingTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);

  const isChoiceScreen = step >= FEATURE_SLIDES.length;
  const current = FEATURE_SLIDES[Math.min(step, FEATURE_SLIDES.length - 1)];

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />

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

        {!isChoiceScreen ? (
          <Pressable
            onPress={() => setStep(FEATURE_SLIDES.length)}
            hitSlop={10}
            accessibilityRole="button"
            style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
          >
            <Text style={styles.skipText}>Lewati</Text>
          </Pressable>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      {!isChoiceScreen ? (
        <View style={styles.body}>
          <View style={styles.heroWrap}>
            <View style={styles.iconCircle}>
              <Ionicons name={current.icon} size={42} color={c.mint700} />
            </View>
          </View>

          <View style={styles.copyBlock}>
            <Text style={styles.eyebrow}>{current.eyebrow}</Text>
            <Text style={styles.title}>{current.title}</Text>
            <Text style={styles.description}>{current.description}</Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.dots}>
              {FEATURE_SLIDES.map((slide, index) => (
                <View
                  key={slide.id}
                  style={[styles.dot, index === step && styles.dotActive]}
                />
              ))}
            </View>

            <Button
              label={step === FEATURE_SLIDES.length - 1 ? 'Mulai' : 'Lanjut'}
              onPress={() => setStep((prev) => prev + 1)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.heroWrap}>
            <View style={styles.iconCircle}>
              <Ionicons name="person-add-outline" size={40} color={c.mint700} />
            </View>
          </View>

          <View style={styles.copyBlock}>
            <Text style={styles.eyebrow}>Mulai</Text>
            <Text style={styles.title}>Sudah punya akun Fayrly?</Text>
            <Text style={styles.description}>
              Buat akun baru dalam beberapa langkah singkat atau masuk jika sudah terdaftar.
            </Text>
          </View>

          <View style={styles.choiceActions}>
            <Button
              label="Belum, buat akun baru"
              onPress={() => router.push('/daftar')}
            />
            <Pressable
              onPress={() => router.push('/masuk')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryButtonText}>Sudah punya akun, masuk</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

function useOnboardingTheme(): {
  mode: ThemeMode;
  c: Colors;
  styles: ReturnType<typeof buildStyles>;
} {
  const { mode } = useThemeMode();
  const c = mode === 'dark' ? dark : light;
  return { mode, c, styles: buildStyles(c) };
}

function buildStyles(c: Colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.canvas,
      paddingHorizontal: 24,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 40,
    },
    logo: {
      width: 88,
      height: 28,
    },
    skipButton: {
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    skipText: {
      fontFamily: f.semibold,
      fontSize: 14,
      color: c.muted,
    },
    skipPlaceholder: {
      width: 60,
    },
    body: {
      flex: 1,
      justifyContent: 'space-between',
      paddingTop: 28,
    },
    heroWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconCircle: {
      width: 112,
      height: 112,
      borderRadius: 56,
      backgroundColor: c.mint50,
      borderWidth: 1,
      borderColor: c.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBlock: {
      gap: 10,
      marginBottom: 32,
    },
    eyebrow: {
      fontFamily: f.semibold,
      fontSize: 12,
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: c.mint700,
    },
    title: {
      fontFamily: f.bold,
      fontSize: 28,
      lineHeight: 34,
      letterSpacing: -0.6,
      color: c.ink,
    },
    description: {
      fontFamily: f.regular,
      fontSize: 15,
      lineHeight: 23,
      color: c.muted,
    },
    footer: {
      gap: 20,
    },
    dots: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: c.line,
    },
    dotActive: {
      width: 24,
      backgroundColor: c.mint700,
    },
    choiceActions: {
      gap: 12,
    },
    secondaryButton: {
      height: 50,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      fontFamily: f.semibold,
      fontSize: 15,
      color: c.ink,
    },
    pressed: {
      opacity: 0.78,
    },
  });
}
