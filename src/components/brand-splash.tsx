import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { c } from '@/theme';

export function BrandSplash() {
  const [heartOpacity] = useState(() => new Animated.Value(0));
  const [heartScale] = useState(() => new Animated.Value(0.85));
  const [whiteOverlayOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(heartOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]),
      Animated.delay(100),
      // Smooth click press-in & release
      Animated.timing(heartScale, {
        toValue: 0.8,
        duration: 130,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver,
      }),
      Animated.timing(heartScale, {
        toValue: 1.06,
        duration: 130,
        easing: Easing.out(Easing.quad),
        useNativeDriver,
      }),
      // Zoom until full white screen
      Animated.parallel([
        Animated.timing(heartScale, {
          toValue: 48,
          duration: 440,
          easing: Easing.in(Easing.cubic),
          useNativeDriver,
        }),
        Animated.sequence([
          Animated.delay(180),
          Animated.timing(whiteOverlayOpacity, {
            toValue: 1,
            duration: 260,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
        ]),
      ]),
    ]);

    animation.start();
    return () => animation.stop();
  }, [heartOpacity, heartScale, whiteOverlayOpacity]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Animated.View
        style={{
          opacity: heartOpacity,
          transform: [{ scale: heartScale }],
        }}
      >
        <Ionicons name="heart" size={64} color="#FFFFFF" />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[styles.whiteOverlay, { opacity: whiteOverlayOpacity }]}
      />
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
  whiteOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
  },
});
