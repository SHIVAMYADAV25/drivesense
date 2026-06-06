import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius } from '../constants/theme';
import { DriveSession } from '../constants/types';
import { formatDate, formatDuration } from '../utils/formatters';

interface SessionCardProps {
  session: DriveSession;
  onPress: () => void;
}

export default function SessionCard({ session, onPress }: SessionCardProps) {
  const scoreColor = Colors.score(session.score);
  const totalEvents = session.events.length;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] },
      ]}
      onPress={onPress}
    >
      {/* Score badge */}
      <View style={[styles.scoreBadge, { borderColor: scoreColor + '60' }]}>
        <Text style={[styles.scoreNum, { color: scoreColor }]}>
          {session.score}
        </Text>
        <Text style={[styles.scoreRating, { color: scoreColor }]}>
          {session.rating}
        </Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.date}>{formatDate(session.startTime)}</Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={12}
              color={Colors.text.secondary}
            />
            <Text style={styles.metaText}>
              {formatDuration(session.duration)}
            </Text>
          </View>
          <View style={styles.metaDot} />
          <View style={styles.metaItem}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={12}
              color={
                totalEvents === 0
                  ? Colors.accent.green
                  : Colors.text.secondary
              }
            />
            <Text
              style={[
                styles.metaText,
                totalEvents === 0 && { color: Colors.accent.green },
              ]}
            >
              {totalEvents === 0 ? 'No events' : `${totalEvents} events`}
            </Text>
          </View>
        </View>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={20}
        color={Colors.text.muted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    gap: 14,
  },
  scoreBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg.elevated,
  },
  scoreNum: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    lineHeight: 22,
  },
  scoreRating: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  date: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.text.muted,
  },
});
