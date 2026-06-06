import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { useDriveStore } from '../../store/driveStore';
import StatCard from '../../components/StatCard';
import SessionCard from '../../components/SessionCard';
import { formatDuration } from '../../utils/formatters';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessions, isDriving } = useDriveStore((s) => ({
    sessions: s.sessions,
    isDriving: s.isDriving,
  }));

  const stats = useMemo(() => {
    if (sessions.length === 0)
      return { avg: '—', best: '—', totalDrives: 0, totalEvents: 0, totalTime: '—' };

    const scores = sessions.map((s) => s.score);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    const totalEvents = sessions.reduce((a, s) => a + s.events.length, 0);
    const totalSecs = sessions.reduce((a, s) => a + s.duration, 0);

    return {
      avg: String(avg),
      best: String(best),
      totalDrives: sessions.length,
      totalEvents,
      totalTime: formatDuration(totalSecs),
    };
  }, [sessions]);

  const recentSessions = sessions.slice(0, 3);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0C0C14', Colors.bg.base]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good drive,</Text>
            <Text style={styles.appName}>DriveSense</Text>
          </View>
          <View style={styles.statusDot}>
            <View
              style={[
                styles.dot,
                { backgroundColor: isDriving ? Colors.accent.green : Colors.text.muted },
              ]}
            />
            <Text style={styles.statusText}>
              {isDriving ? 'Driving' : 'Parked'}
            </Text>
          </View>
        </View>

        {/* Start Drive CTA */}
        <Pressable
          style={({ pressed }) => [
            styles.ctaWrap,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/drive')}
        >
          <LinearGradient
            colors={
              isDriving
                ? [Colors.accent.green + 'CC', '#006644']
                : [Colors.accent.primary + 'CC', '#005577']
            }
            style={styles.cta}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.ctaIcon}>
              <MaterialCommunityIcons
                name={isDriving ? 'car-connected' : 'car-arrow-right'}
                size={36}
                color="#fff"
              />
            </View>
            <View style={styles.ctaText}>
              <Text style={styles.ctaTitle}>
                {isDriving ? 'Drive Active' : 'Start New Drive'}
              </Text>
              <Text style={styles.ctaSub}>
                {isDriving
                  ? 'Tap to view live session'
                  : 'Tap to begin monitoring'}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#fff" />
          </LinearGradient>
        </Pressable>

        {/* Stats */}
        <Text style={styles.sectionTitle}>LIFETIME STATS</Text>
        <View style={styles.statsRow}>
          <StatCard
            label="Avg Score"
            value={stats.avg}
            icon="chart-line"
            color={Colors.accent.primary}
          />
          <StatCard
            label="Best Score"
            value={stats.best}
            icon="trophy-outline"
            color={Colors.accent.green}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Total Drives"
            value={stats.totalDrives}
            icon="car-multiple"
            color={Colors.accent.purple}
          />
          <StatCard
            label="Drive Time"
            value={stats.totalTime}
            icon="clock-outline"
            color={Colors.accent.yellow}
          />
        </View>

        {/* Recent sessions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>RECENT DRIVES</Text>
          {sessions.length > 3 && (
            <Pressable onPress={() => router.push('/(tabs)/history')}>
              <Text style={styles.seeAll}>See All</Text>
            </Pressable>
          )}
        </View>

        {recentSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="car-off"
              size={40}
              color={Colors.text.muted}
            />
            <Text style={styles.emptyTitle}>No drives yet</Text>
            <Text style={styles.emptyText}>
              Start your first drive to see your safety score
            </Text>
          </View>
        ) : (
          recentSessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onPress={() => router.push(`/session/${session.id}`)}
            />
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  greeting: { fontSize: 14, color: Colors.text.secondary },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -1,
    fontFamily: 'SpaceMono',
  },
  statusDot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, color: Colors.text.secondary, fontWeight: '600' },
  ctaWrap: { borderRadius: Radius.lg, overflow: 'hidden' },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 14,
    borderRadius: Radius.lg,
  },
  ctaIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { flex: 1 },
  ctaTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  ctaSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.text.muted,
  },
  seeAll: { fontSize: 13, color: Colors.accent.primary, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 10 },
  emptyState: {
    alignItems: 'center',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.lg,
    padding: 40,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    borderStyle: 'dashed',
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.text.secondary },
  emptyText: {
    fontSize: 13,
    color: Colors.text.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
