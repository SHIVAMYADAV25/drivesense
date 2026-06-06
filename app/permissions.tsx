import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Colors, Radius, Spacing } from '../constants/theme';
import { useDriveStore } from '../store/driveStore';

const PERMISSION_ITEMS = [
  {
    icon: 'car-speed-limiter',
    title: 'Motion Sensors',
    desc: 'Accelerometer & gyroscope to detect driving events like hard braking, sharp turns, and rapid acceleration.',
    required: true,
  },
  {
    icon: 'cellphone-off',
    title: 'Device Orientation',
    desc: 'Detects phone handling while driving — the most dangerous distraction.',
    required: true,
  },
  {
    icon: 'database-outline',
    title: 'Local Storage',
    desc: 'Saves your drive history locally on this device. No data leaves your phone.',
    required: false,
  },
];

export default function PermissionsScreen() {
  const router = useRouter();
  const setPermissionsGranted = useDriveStore((s) => s.setPermissionsGranted);
  const [loading, setLoading] = useState(false);

  async function requestPermissions() {
    setLoading(true);

    try {
      // On iOS we need to actually try reading to trigger permission dialog
      // On Android, HIGH_SAMPLING_RATE_SENSORS is a manifest permission
      const accelAvail = await Accelerometer.isAvailableAsync();
      const gyroAvail = await Gyroscope.isAvailableAsync();

      if (!accelAvail && !gyroAvail) {
        Alert.alert(
          'Sensors Unavailable',
          'This device does not have the required motion sensors for DriveSense. Some features may be limited.',
          [
            {
              text: 'Continue Anyway',
              onPress: () => {
                setPermissionsGranted(true);
                router.replace('/(tabs)');
              },
            },
          ]
        );
        return;
      }

      setPermissionsGranted(true);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Error', 'Could not access sensors. Please check settings.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0E0E18', Colors.bg.base]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={40}
              color={Colors.accent.primary}
            />
          </View>
          <Text style={styles.title}>Allow Access</Text>
          <Text style={styles.subtitle}>
            DriveSense needs the following to analyse your driving. All data
            stays on your device.
          </Text>
        </View>

        {/* Permission list */}
        <View style={styles.list}>
          {PERMISSION_ITEMS.map((item, i) => (
            <View key={i} style={styles.item}>
              <View style={styles.itemIcon}>
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={22}
                  color={Colors.accent.primary}
                />
              </View>
              <View style={styles.itemText}>
                <View style={styles.itemTitleRow}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  {item.required && (
                    <View style={styles.requiredBadge}>
                      <Text style={styles.requiredText}>Required</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.itemDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Privacy note */}
        <View style={styles.privacyNote}>
          <MaterialCommunityIcons
            name="lock-outline"
            size={14}
            color={Colors.text.muted}
          />
          <Text style={styles.privacyText}>
            No account required. No data ever leaves your device. Drive history
            is stored only in local app storage.
          </Text>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.btn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
          onPress={requestPermissions}
          disabled={loading}
        >
          <LinearGradient
            colors={[Colors.accent.primary, '#0099BB']}
            style={styles.btnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.btnText}>
              {loading ? 'Requesting...' : 'Allow & Continue'}
            </Text>
            <MaterialCommunityIcons
              name="arrow-right"
              size={20}
              color={Colors.text.inverse}
            />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, paddingTop: 80, paddingBottom: 20 },
  header: { alignItems: 'center', marginBottom: 40, gap: 12 },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.accent.primary + '15',
    borderWidth: 1,
    borderColor: Colors.accent.primary + '30',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  list: { gap: 12, marginBottom: 24 },
  item: {
    flexDirection: 'row',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accent.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  itemText: { flex: 1, gap: 4 },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  itemTitle: { fontSize: 15, fontWeight: '600', color: Colors.text.primary },
  requiredBadge: {
    backgroundColor: Colors.accent.primary + '20',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  requiredText: { fontSize: 10, color: Colors.accent.primary, fontWeight: '700' },
  itemDesc: { fontSize: 13, color: Colors.text.secondary, lineHeight: 18 },
  privacyNote: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: Colors.bg.elevated,
    borderRadius: Radius.sm,
    padding: 12,
  },
  privacyText: { flex: 1, fontSize: 12, color: Colors.text.muted, lineHeight: 17 },
  footer: {
    padding: Spacing.lg,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    backgroundColor: Colors.bg.base,
  },
  btn: { borderRadius: Radius.lg, overflow: 'hidden' },
  btnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  btnText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text.inverse,
    letterSpacing: 0.2,
  },
});
