import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors, EventConfig, Radius, Spacing } from '../constants/theme';
import { useDriveStore } from '../store/driveStore';
import ScoreRing from '../components/ScoreRing';
import EventChip from '../components/EventChip';
import { formatDuration, formatDate } from '../utils/formatters';

export default function SummaryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();

  const sessions = useDriveStore((s) => s.sessions);
  const session = sessions.find((s) => s.id === sessionId) ?? sessions[0];

  const slideIn = useRef(new Animated.Value(40)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(
      session?.score >= 70
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning
    );

    Animated.parallel([
      Animated.spring(slideIn, {
        toValue: 0,
        tension: 60,
        friction: 12,
        useNativeDriver: true,
      }),
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={{ color: Colors.text.primary, textAlign: 'center', marginTop: 100 }}>
          Session not found
        </Text>
        <Pressable onPress={() => router.replace('/(tabs)')}>
          <Text style={{ color: Colors.accent.primary, textAlign: 'center', marginTop: 16 }}>
            Go Home
          </Text>
        </Pressable>
      </View>
    );
  }

  const scoreColor = Colors.score(session.score);
  const perfectDrive = session.events.length === 0;

  // Event breakdown
  const eventBreakdown = Object.entries(EventConfig)
    .map(([type, config]) => ({
      type,
      config,
      count: session.events.filter((e) => e.type === type).length,
    }))
    .filter((e) => e.count > 0);

  // Feedback messages based on score
  function getFeedback(): string {
    if (perfectDrive) return "Perfect drive! Zero events detected — outstanding safety.";
    if (session.score >= 85) return "Great drive. Very few incidents — you're a confident safe driver.";
    if (session.score >= 70) return "Good drive overall. Watch for the events highlighted below.";
    if (session.score >= 50) return "Room to improve. Focus on smoother braking and steering inputs.";
    return "This drive had significant safety events. Take it easy on the road.";
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[scoreColor + '18', Colors.bg.base, Colors.bg.base]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.headerTitle}>Drive Complete</Text>
        <Text style={styles.headerSub}>{formatDate(session.startTime)}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{ opacity: fadeIn, transform: [{ translateY: slideIn }] }}
        >
          {/* Score */}
          <View style={styles.scoreSection}>
            <ScoreRing score={session.score} size={200} strokeWidth={14} />
            {perfectDrive && (
              <View style={styles.perfectBadge}>
                <MaterialCommunityIcons
                  name="star-circle"
                  size={16}
                  color={Colors.accent.green}
                />
                <Text style={styles.perfectText}>Perfect Drive!</Text>
              </View>
            )}
          </View>

          {/* Feedback */}
          <View style={[styles.feedbackCard, { borderColor: scoreColor + '40' }]}>
            <MaterialCommunityIcons
              name={
                session.score >= 85
                  ? 'shield-check'
                  : session.score >= 70
                  ? 'shield-half-full'
                  : 'shield-alert-outline'
              }
              size={20}
              color={scoreColor}
            />
            <Text style={[styles.feedbackText, { color: scoreColor }]}>
              {getFeedback()}
            </Text>
          </View>

          {/* Session stats */}
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={18}
                color={Colors.accent.primary}
              />
              <Text style={styles.statValue}>
                {formatDuration(session.duration)}
              </Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={18}
                color={
                  session.events.length === 0
                    ? Colors.accent.green
                    : Colors.accent.orange
                }
              />
              <Text
                style={[
                  styles.statValue,
                  session.events.length === 0 && { color: Colors.accent.green },
                ]}
              >
                {session.events.length}
              </Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <MaterialCommunityIcons
                name="minus-circle-outline"
                size={18}
                color={Colors.accent.red}
              />
              <Text style={[styles.statValue, { color: Colors.accent.red }]}>
                -{100 - session.score}
              </Text>
              <Text style={styles.statLabel}>Points Lost</Text>
            </View>
          </View>

          {/* Event breakdown */}
          {eventBreakdown.length > 0 && (
            <View style={styles.breakdown}>
              <Text style={styles.sectionTitle}>EVENTS BREAKDOWN</Text>
              {eventBreakdown.map(({ type, config, count }) => (
                <View key={type} style={styles.breakdownRow}>
                  <View style={styles.breakdownLeft}>
                    <View
                      style={[
                        styles.breakdownIcon,
                        { backgroundColor: config.color + '18' },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={config.icon as any}
                        size={16}
                        color={config.color}
                      />
                    </View>
                    <Text style={styles.breakdownLabel}>{config.label}</Text>
                  </View>
                  <View style={styles.breakdownRight}>
                    <Text style={[styles.breakdownCount, { color: config.color }]}>
                      ×{count}
                    </Text>
                    <Text style={styles.breakdownPenalty}>
                      {config.penalty * count}pts
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Recent events timeline */}
          {session.events.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>EVENT TIMELINE</Text>
              {session.events.slice(0, 10).map((event) => (
                <EventChip key={event.id} event={event} />
              ))}
              {session.events.length > 10 && (
                <Text style={styles.moreText}>
                  +{session.events.length - 10} more events
                </Text>
              )}
            </View>
          )}

          <View style={{ height: 20 }} />
        </Animated.View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.doneBtn,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.replace('/(tabs)')}
        >
          <LinearGradient
            colors={[Colors.accent.primary, '#0099BB']}
            style={styles.doneBtnGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.doneBtnText}>Back to Home</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 12,
    gap: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  headerSub: { fontSize: 13, color: Colors.text.secondary },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: 20 },
  scoreSection: { alignItems: 'center', paddingVertical: 12, gap: 12 },
  perfectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent.green + '18',
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Colors.accent.green + '40',
  },
  perfectText: { fontSize: 13, fontWeight: '700', color: Colors.accent.green },
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 16,
    borderWidth: 1,
  },
  feedbackText: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 6 },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    color: Colors.text.primary,
  },
  statLabel: { fontSize: 11, color: Colors.text.muted, letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: Colors.border.subtle },
  breakdown: { gap: 8 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.text.muted,
    marginBottom: 4,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.sm,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  breakdownLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  breakdownIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownLabel: { fontSize: 14, color: Colors.text.primary, fontWeight: '500' },
  breakdownRight: { alignItems: 'flex-end', gap: 2 },
  breakdownCount: { fontSize: 16, fontWeight: '700', fontFamily: 'SpaceMono' },
  breakdownPenalty: { fontSize: 11, color: Colors.text.muted },
  moreText: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    backgroundColor: Colors.bg.base,
  },
  doneBtn: { borderRadius: Radius.lg, overflow: 'hidden' },
  doneBtnGrad: {
    paddingVertical: 17,
    alignItems: 'center',
  },
  doneBtnText: { fontSize: 17, fontWeight: '700', color: Colors.text.inverse },
});
