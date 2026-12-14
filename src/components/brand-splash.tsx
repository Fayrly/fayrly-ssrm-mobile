import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { c, f } from '@/theme';

export const SPLASH_LOGO_WIDTH = 200;
export const SPLASH_LOGO_HEIGHT = 72;

export function BrandSplash() {
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [logoScale] = useState(() => new Animated.Value(0.85));
  const [taglineOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      Animated.delay(240),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 0,
          duration: 140,
          useNativeDriver,
        }),
        Animated.timing(logoScale, {
          toValue: 18,
          duration: 420,
          easing: Easing.in(Easing.cubic),
          useNativeDriver,
        }),
      ]),
    ]);

    animation.start();
    return () => animation.stop();
  }, [logoOpacity, logoScale, taglineOpacity]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }}
      >
        <Image
          source={require('../../assets/images/splash-logo-light.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="Fayrly"
        />
      </Animated.View>
      <Animated.View style={{ opacity: taglineOpacity }}>
        <Text style={styles.tagline}>PT Fatamorgana Abadi Indah Harapan Angkasa</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.mint700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: SPLASH_LOGO_WIDTH,
    height: SPLASH_LOGO_HEIGHT,
  },
  tagline: {
    fontFamily: f.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: c.mint100,
    marginTop: 18,
  },
});
