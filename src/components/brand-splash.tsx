import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { c, f } from '@/theme';

export const SPLASH_LOGO_WIDTH = 200;
export const SPLASH_LOGO_HEIGHT = 72;

export function BrandSplash() {
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [logoScale] = useState(() => new Animated.Value(0.88));
  const [logoLift] = useState(() => new Animated.Value(12));
  const [taglineOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 480,
          easing: Easing.out(Easing.back(1.25)),
          useNativeDriver,
        }),
        Animated.timing(logoLift, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [logoOpacity, logoScale, logoLift, taglineOpacity]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ translateY: logoLift }, { scale: logoScale }],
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
