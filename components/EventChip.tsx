import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { EventConfig, Colors } from '../constants/theme';
import { DriveEvent } from '../constants/types';
import { formatTime } from '../utils/formatters';

interface EventChipProps {
  event: DriveEvent;
  compact?: boolean;
}

export default function EventChip({ event, compact = false }: EventChipProps) {
  const config = EventConfig[event.type];
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(opacity, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        compact && styles.compact,
        { borderColor: config.color + '40', opacity, transform: [{ translateY }] },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: config.color + '20' }]}>
        <MaterialCommunityIcons
          name={config.icon as any}
          size={compact ? 14 : 16}
          color={config.color}
        />
      </View>

      <View style={styles.info}>
        <Text style={[styles.label, { color: config.color }]}>
          {config.label}
        </Text>
        {!compact && (
          <Text style={styles.time}>{formatTime(event.timestamp)}</Text>
        )}
      </View>

      <Text style={[styles.penalty, { color: config.color }]}>
        {config.penalty}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.elevated,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    gap: 10,
  },
  compact: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  time: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginTop: 1,
  },
  penalty: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
  },
});
