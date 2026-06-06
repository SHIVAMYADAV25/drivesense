import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/theme';
import { useDriveStore } from '../store/driveStore';

const { width, height } = Dimensions.get('window');

export default function SplashIndex() {
  const router = useRouter();
  const permissionsGranted = useDriveStore((s) => s.permissionsGranted);

  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo in
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      // Line draw
      Animated.timing(lineWidth, {
        toValue: 120,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      // Tagline + glow
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // Navigate after animation
      setTimeout(() => {
        if (permissionsGranted) {
          router.replace('/(tabs)');
        } else {
          router.replace('/permissions');
        }
      }, 800);
    });
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0A14', '#070709', '#070709']}
        style={StyleSheet.absoluteFill}
      />

      {/* Glow effect */}
      <Animated.View style={[styles.glow, { opacity: glowOpacity }]} />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        <View style={styles.logoMark}>
          <Text style={styles.logoD}>D</Text>
          <View style={styles.logoDot} />
        </View>
        <Text style={styles.logoText}>DRIVESENSE</Text>
      </Animated.View>

      {/* Divider line */}
      <Animated.View style={[styles.line, { width: lineWidth }]} />

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Know every mile. Drive better.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg.base,
    gap: 16,
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: Colors.accent.primary,
    opacity: 0.04,
    top: height / 2 - 150,
  },
  logoWrap: {
    alignItems: 'center',
    gap: 12,
  },
  logoMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logoD: {
    fontSize: 64,
    fontWeight: '800',
    color: Colors.accent.primary,
    fontFamily: 'SpaceMono',
    lineHeight: 72,
  },
  logoDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent.primary,
    marginBottom: 4,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 8,
    color: Colors.text.primary,
    fontFamily: 'SpaceMono',
  },
  line: {
    height: 1,
    backgroundColor: Colors.accent.primary,
    opacity: 0.4,
  },
  tagline: {
    fontSize: 14,
    color: Colors.text.secondary,
    letterSpacing: 0.5,
  },
});
