import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/theme';
import { useDriveStore } from '../store/driveStore';

function Gauge({
  label,
  value,
  maxVal = 5,
  color,
}: {
  label: string;
  value: number;
  maxVal?: number;
  color: string;
}) {
  const pct = Math.min(Math.abs(value) / maxVal, 1);
  const barWidth = `${pct * 100}%`;

  return (
    <View style={gStyles.wrap}>
      <View style={gStyles.header}>
        <Text style={gStyles.label}>{label}</Text>
        <Text style={[gStyles.val, { color }]}>{value.toFixed(2)}</Text>
      </View>
      <View style={gStyles.track}>
        <View style={[gStyles.fill, { width: barWidth as any, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export default function SensorGauges() {
  const { accelerometer, gyroscope } = useDriveStore((s) => s.sensorData);

  const ax = accelerometer?.x ?? 0;
  const ay = accelerometer?.y ?? 0;
  const az = accelerometer?.z ?? 0;
  const gx = gyroscope?.x ?? 0;
  const gy = gyroscope?.y ?? 0;
  const gz = gyroscope?.z ?? 0;

  return (
    <View style={gStyles.container}>
      <Text style={gStyles.sectionTitle}>LIVE SENSORS</Text>
      <View style={gStyles.grid}>
        <View style={gStyles.col}>
          <Text style={gStyles.colLabel}>ACCEL</Text>
          <Gauge label="X  Lateral" value={ax} color={Colors.accent.yellow} />
          <Gauge label="Y  Fore/Aft" value={ay} color={Colors.accent.primary} />
          <Gauge label="Z  Vertical" value={az} color={Colors.accent.purple} />
        </View>
        <View style={gStyles.divider} />
        <View style={gStyles.col}>
          <Text style={gStyles.colLabel}>GYRO</Text>
          <Gauge label="X  Roll" value={gx} color={Colors.accent.yellow} />
          <Gauge label="Y  Pitch" value={gy} color={Colors.accent.primary} />
          <Gauge label="Z  Yaw" value={gz} color={Colors.accent.purple} />
        </View>
      </View>
    </View>
  );
}

const gStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bg.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.text.muted,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
    gap: 8,
  },
  colLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border.subtle,
  },
  wrap: {
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 10,
    color: Colors.text.secondary,
  },
  val: {
    fontSize: 10,
    fontFamily: 'SpaceMono',
  },
  track: {
    height: 3,
    backgroundColor: Colors.border.default,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});
