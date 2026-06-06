import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, EventConfig, Radius, Spacing } from '../../constants/theme';
import { useDriveStore } from '../../store/driveStore';
import ScoreRing from '../../components/ScoreRing';
import EventChip from '../../components/EventChip';
import { formatDuration, formatDate, formatTime } from '../../utils/formatters';

export default function SessionDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessions = useDriveStore((s) => s.sessions);
  const session = sessions.find((s) => s.id === id);

  if (!session) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.notFound}>Session not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: Colors.accent.primary, textAlign: 'center', marginTop: 12 }}>
            ← Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const scoreColor = Colors.score(session.score);

  const eventBreakdown = Object.entries(EventConfig)
    .map(([type, config]) => ({
      type,
      config,
      count: session.events.filter((e) => e.type === type).length,
      totalPenalty: session.events
        .filter((e) => e.type === type)
        .reduce((a, e) => a + e.penalty, 0),
    }))
    .filter((e) => e.count > 0)
    .sort((a, b) => a.totalPenalty - b.totalPenalty);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[scoreColor + '10', Colors.bg.base]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons
            name="chevron-left"
            size={24}
            color={Colors.text.secondary}
          />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Drive Detail</Text>
          <Text style={styles.headerSub}>{formatDate(session.startTime)}</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Score hero */}
        <View style={styles.scoreHero}>
          <ScoreRing score={session.score} size={160} strokeWidth={12} />
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>
              {formatDuration(session.duration)}
            </Text>
            <Text style={styles.statLbl}>Duration</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text
              style={[
                styles.statVal,
                {
                  color:
                    session.events.length === 0
                      ? Colors.accent.green
                      : Colors.text.primary,
                },
              ]}
            >
              {session.events.length}
            </Text>
            <Text style={styles.statLbl}>Events</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: Colors.accent.red }]}>
              -{100 - session.score}
            </Text>
            <Text style={styles.statLbl}>Points</Text>
          </View>
        </View>

        {/* Score timeline mini chart */}
        {session.scoreHistory.length > 1 && (
          <View style={styles.chartCard}>
            <Text style={styles.sectionTitle}>SCORE OVER TIME</Text>
            <ScoreTimeline scoreHistory={session.scoreHistory} />
          </View>
        )}

        {/* Event breakdown */}
        {eventBreakdown.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle}>EVENTS BY TYPE</Text>
            {eventBreakdown.map(({ type, config, count, totalPenalty }) => (
              <View
                key={type}
                style={[
                  styles.breakdownRow,
                  { borderLeftColor: config.color, borderLeftWidth: 3 },
                ]}
              >
                <View style={styles.breakLeft}>
                  <View
                    style={[
                      styles.breakIcon,
                      { backgroundColor: config.color + '18' },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={config.icon as any}
                      size={18}
                      color={config.color}
                    />
                  </View>
                  <View>
                    <Text style={styles.breakLabel}>{config.label}</Text>
                    <Text style={styles.breakSub}>
                      {config.penalty}pts each
                    </Text>
                  </View>
                </View>
                <View style={styles.breakRight}>
                  <Text style={[styles.breakCount, { color: config.color }]}>
                    ×{count}
                  </Text>
                  <Text style={styles.breakPenalty}>
                    {totalPenalty}pts
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.noEvents}>
            <MaterialCommunityIcons
              name="shield-check"
              size={32}
              color={Colors.accent.green}
            />
            <Text style={styles.noEventsText}>
              No events — Perfect drive!
            </Text>
          </View>
        )}

        {/* Full event timeline */}
        {session.events.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>FULL TIMELINE</Text>
            {session.events.map((event) => (
              <EventChip key={event.id} event={event} />
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// Mini score line chart using SVG-like logic with View bars
function ScoreTimeline({
  scoreHistory,
}: {
  scoreHistory: { timestamp: number; score: number }[];
}) {
  const min = Math.min(...scoreHistory.map((s) => s.score));
  const max = 100;
  const range = max - Math.max(0, min - 10);
  const H = 60;

  return (
    <View style={stl.chartWrap}>
      {scoreHistory.map((point, i) => {
        const barH = Math.max(4, ((point.score - Math.max(0, min - 10)) / range) * H);
        const color = Colors.score(point.score);
        return (
          <View key={i} style={stl.barWrap}>
            <View
              style={[
                stl.bar,
                { height: barH, backgroundColor: color + 'CC' },
              ]}
            />
          </View>
        );
      })}
      <View style={stl.baseline} />
    </View>
  );
}

const stl = StyleSheet.create({
  chartWrap: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 2,
    position: 'relative',
    gap: 3,
  },
  barWrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '100%', borderTopLeftRadius: 3, borderTopRightRadius: 3, minHeight: 4 },
  baseline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.border.default,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  notFound: { color: Colors.text.secondary, textAlign: 'center', marginTop: 80 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.subtle,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.bg.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  headerSub: { fontSize: 12, color: Colors.text.secondary },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: 20 },
  scoreHero: { alignItems: 'center', paddingVertical: 8 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 4 },
  statVal: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    color: Colors.text.primary,
  },
  statLbl: { fontSize: 11, color: Colors.text.muted },
  statDivider: { width: 1, backgroundColor: Colors.border.subtle },
  chartCard: {
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.text.muted,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.sm,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  breakLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  breakIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakLabel: { fontSize: 14, fontWeight: '600', color: Colors.text.primary },
  breakSub: { fontSize: 11, color: Colors.text.muted, marginTop: 1 },
  breakRight: { alignItems: 'flex-end', gap: 2 },
  breakCount: { fontSize: 18, fontWeight: '700', fontFamily: 'SpaceMono' },
  breakPenalty: { fontSize: 11, color: Colors.text.muted },
  noEvents: {
    alignItems: 'center',
    backgroundColor: Colors.accent.green + '10',
    borderRadius: Radius.md,
    padding: 24,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.accent.green + '30',
  },
  noEventsText: { fontSize: 15, color: Colors.accent.green, fontWeight: '600' },
});
