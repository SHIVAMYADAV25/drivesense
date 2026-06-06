import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius } from '../constants/theme';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color?: string;
  sub?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  color = Colors.accent.primary,
  sub,
}: StatCardProps) {
  return (
    <View style={[styles.card, { borderColor: color + '25' }]}>
      <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={color} />
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {sub && <Text style={styles.sub}>{sub}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 14,
    borderWidth: 1,
    alignItems: 'flex-start',
    gap: 6,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    lineHeight: 26,
  },
  label: {
    fontSize: 12,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  sub: {
    fontSize: 11,
    color: Colors.text.muted,
  },
});
