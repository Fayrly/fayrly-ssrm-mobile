import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, type IconName } from '@/components/ui';
import { useThemeMode, type ThemeMode } from '@/lib/theme-mode';
import { dark, f, c as light, radius, type Colors } from '@/theme';

const FEATURE_SLIDES: {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  image: number;
}[] = [
  {
    id: 'discover',
    title: 'Temukan event yang relevan',
    description: 'Konser, festival, hingga kegiatan komunitas terdekat dalam satu aplikasi.',
    icon: 'compass-outline',
    image: require('../../assets/images/tabIcons/explore.png'),
  },
  {
    id: 'tickets',
    title: 'Checkout cepat, QR siap pakai',
    description: 'Pesan tiket tanpa antre dan simpan e-ticket langsung di genggaman.',
    icon: 'ticket-outline',
    image: require('../../assets/images/payments/qris.png'),
  },
  {
    id: 'reviews',
    title: 'Keputusan lebih yakin',
    description: 'Lihat ulasan terverifikasi dari penonton sebelum menentukan pilihan.',
    icon: 'chatbubble-ellipses-outline',
    image: require('../../assets/images/tabIcons/home.png'),
  },
];

export default function OnboardingScreen() {
  const { mode, c, styles } = useOnboardingTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const previousStep = useRef(0);
  const [slideOpacity] = useState(() => new Animated.Value(1));
  const [slideTranslateX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const direction = step >= previousStep.current ? 1 : -1;
    previousStep.current = step;
    slideOpacity.setValue(0);
    slideTranslateX.setValue(direction * 36);
    const animation = Animated.parallel([
      Animated.timing(slideOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(slideTranslateX, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [slideOpacity, slideTranslateX, step]);

  const isChoiceScreen = step >= FEATURE_SLIDES.length;
  const current = FEATURE_SLIDES[Math.min(step, FEATURE_SLIDES.length - 1)];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 24 }]}>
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

      <View style={styles.body}>
        {!isChoiceScreen ? (
          <View style={styles.slideContent}>
            <Animated.View
              style={[
                styles.slideMiddle,
                { opacity: slideOpacity, transform: [{ translateX: slideTranslateX }] },
              ]}
            >
              <View style={styles.heroWrap}>
                <View style={styles.imageFrame}>
                  <Image source={current.image} style={styles.featureImage} contentFit="contain" />
                  <View style={styles.iconBadge}>
                    <Ionicons name={current.icon} size={22} color={c.mint700} />
                  </View>
                </View>
              </View>
              <View style={styles.copyBlock}>
                <Text style={styles.title}>{current.title}</Text>
                <Text style={styles.description}>{current.description}</Text>
              </View>
            </Animated.View>
            <View style={styles.footer}>
              <View style={styles.dots}>
                {FEATURE_SLIDES.map((slide, index) => (
                  <View key={slide.id} style={[styles.dot, index === step && styles.dotActive]} />
                ))}
              </View>
              <Button label={step === FEATURE_SLIDES.length - 1 ? 'Mulai' : 'Lanjut'} onPress={() => setStep((prev) => prev + 1)} />
            </View>
          </View>
        ) : (
          <View style={styles.choiceContent}>
            <View style={styles.heroWrap}>
              <View style={styles.imageFrame}>
                <Ionicons name="person-add-outline" size={58} color={c.mint700} />
              </View>
            </View>
            <View style={styles.copyBlock}>
              <Text style={styles.title}>Sudah punya akun Fayrly?</Text>
              <Text style={styles.description}>Buat akun baru dalam beberapa langkah singkat atau masuk jika sudah terdaftar.</Text>
            </View>
            <View style={styles.choiceActions}>
              <Button label="Belum, buat akun baru" onPress={() => router.push('/daftar')} />
              <Pressable onPress={() => router.push('/masuk')} accessibilityRole="button" style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                <Text style={styles.secondaryButtonText}>Sudah punya akun, masuk</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function useOnboardingTheme(): { mode: ThemeMode; c: Colors; styles: ReturnType<typeof buildStyles> } {
  const { mode } = useThemeMode();
  const c = mode === 'dark' ? dark : light;
  return { mode, c, styles: buildStyles(c) };
}

function buildStyles(c: Colors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.canvas, paddingHorizontal: 24 },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
    logo: { width: 88, height: 28 },
    skipButton: { paddingHorizontal: 12, paddingVertical: 8 },
    skipText: { fontFamily: f.semibold, fontSize: 14, color: c.muted },
    skipPlaceholder: { width: 60 },
    body: { flex: 1, justifyContent: 'space-between', paddingTop: 24 },
    slideContent: { flex: 1 },
    slideMiddle: { flex: 1, opacity: 1 },
    choiceContent: { flex: 1, justifyContent: 'space-between' },
    heroWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    imageFrame: { width: 230, height: 230, borderRadius: radius.xl, backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    featureImage: { width: 150, height: 150 },
    iconBadge: { position: 'absolute', right: 18, bottom: 18, width: 46, height: 46, borderRadius: 23, backgroundColor: c.mint50, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
    copyBlock: { gap: 10, marginBottom: 32 },
    title: { fontFamily: f.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6, color: c.ink },
    description: { fontFamily: f.regular, fontSize: 15, lineHeight: 23, color: c.muted },
    footer: { gap: 20 },
    dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.line },
    dotActive: { width: 24, backgroundColor: c.mint700 },
    choiceActions: { gap: 12 },
    secondaryButton: { height: 50, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: c.paper, alignItems: 'center', justifyContent: 'center' },
    secondaryButtonText: { fontFamily: f.semibold, fontSize: 15, color: c.ink },
    pressed: { opacity: 0.78 },
  });
}
