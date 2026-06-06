import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Animated,
  Modal,
  Vibration,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors, Radius, Spacing, EventConfig } from '../../constants/theme';
import { useDriveStore } from '../../store/driveStore';
import { useSensors } from '../../hooks/useSensors';
import ScoreRing from '../../components/ScoreRing';
import EventChip from '../../components/EventChip';
import SensorGauges from '../../components/SensorGauges';
import { liveDuration, formatDuration } from '../../utils/formatters';

export default function DriveScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showEndModal, setShowEndModal] = useState(false);
  const [showStartModal, setShowStartModal] = useState(true);
  const [elapsedDisplay, setElapsedDisplay] = useState('0s');
  const [showGauges, setShowGauges] = useState(false);
  const prevEventCount = useRef(0);

  const { isDriving, startDrive, endDrive, currentScore, events, startTime } =
    useDriveStore((s) => ({
      isDriving: s.isDriving,
      startDrive: s.startDrive,
      endDrive: s.endDrive,
      currentScore: s.currentScore,
      events: s.events,
      startTime: s.startTime,
    }));

  // Activate sensors only when driving
  useSensors(isDriving);

  // Timer tick
  useEffect(() => {
    if (!isDriving || !startTime) return;
    const interval = setInterval(() => {
      setElapsedDisplay(liveDuration(startTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [isDriving, startTime]);

  // Haptic on new event
  useEffect(() => {
    if (events.length > prevEventCount.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    prevEventCount.current = events.length;
  }, [events.length]);

  function handleStart() {
    startDrive();
    setShowStartModal(false);
  }

  function handleEndConfirm() {
    setShowEndModal(false);
    const session = endDrive();
    if (session) {
      router.replace({
        pathname: '/summary',
        params: { sessionId: session.id },
      });
    } else {
      router.back();
    }
  }

  const recentEvents = events.slice(0, 8);

  // Event type counts
  const eventBreakdown = Object.entries(EventConfig).map(([type, config]) => ({
    type,
    config,
    count: events.filter((e) => e.type === type).length,
  })).filter((e) => e.count > 0);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#080812', Colors.bg.base]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => {
            if (isDriving) {
              setShowEndModal(true);
            } else {
              router.back();
            }
          }}
          style={styles.backBtn}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={24}
            color={Colors.text.secondary}
          />
        </Pressable>

        <View style={styles.headerCenter}>
          <View style={[styles.liveBadge, isDriving && styles.liveBadgeActive]}>
            <View
              style={[
                styles.liveDot,
                { backgroundColor: isDriving ? Colors.accent.green : Colors.text.muted },
              ]}
            />
            <Text
              style={[
                styles.liveText,
                { color: isDriving ? Colors.accent.green : Colors.text.muted },
              ]}
            >
              {isDriving ? 'LIVE' : 'READY'}
            </Text>
          </View>
          <Text style={styles.elapsed}>{isDriving ? elapsedDisplay : '—'}</Text>
        </View>

        <Pressable
          style={styles.gaugeToggle}
          onPress={() => setShowGauges((v) => !v)}
        >
          <MaterialCommunityIcons
            name="gauge"
            size={20}
            color={showGauges ? Colors.accent.primary : Colors.text.muted}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Score */}
        <View style={styles.scoreSection}>
          <ScoreRing score={currentScore} size={220} strokeWidth={16} />
          <Text style={styles.scoreLabel}>SAFETY SCORE</Text>
          <Text style={styles.eventCount}>
            {events.length === 0
              ? 'No events detected'
              : `${events.length} event${events.length !== 1 ? 's' : ''} detected`}
          </Text>
        </View>

        {/* Sensor gauges (toggle) */}
        {showGauges && isDriving && (
          <SensorGauges />
        )}

        {/* Event breakdown */}
        {eventBreakdown.length > 0 && (
          <View style={styles.breakdown}>
            <Text style={styles.sectionTitle}>EVENT BREAKDOWN</Text>
            <View style={styles.breakdownGrid}>
              {eventBreakdown.map(({ type, config, count }) => (
                <View
                  key={type}
                  style={[
                    styles.breakdownItem,
                    { borderColor: config.color + '40' },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={config.icon as any}
                    size={18}
                    color={config.color}
                  />
                  <Text style={[styles.breakdownCount, { color: config.color }]}>
                    {count}
                  </Text>
                  <Text style={styles.breakdownLabel} numberOfLines={1}>
                    {config.label.split(' ')[0]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Live event feed */}
        {recentEvents.length > 0 && (
          <View style={styles.eventFeed}>
            <Text style={styles.sectionTitle}>EVENT FEED</Text>
            {recentEvents.map((event) => (
              <EventChip key={event.id} event={event} />
            ))}
            {events.length > 8 && (
              <Text style={styles.moreEvents}>
                +{events.length - 8} more events
              </Text>
            )}
          </View>
        )}

        {/* Safe driving message */}
        {isDriving && events.length === 0 && (
          <View style={styles.safeMsg}>
            <MaterialCommunityIcons
              name="shield-check"
              size={24}
              color={Colors.accent.green}
            />
            <Text style={styles.safeMsgText}>Driving safely — keep it up!</Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* End Drive button */}
      {isDriving && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.endBtn,
              pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
            ]}
            onPress={() => setShowEndModal(true)}
          >
            <MaterialCommunityIcons
              name="stop-circle-outline"
              size={22}
              color={Colors.accent.red}
            />
            <Text style={styles.endBtnText}>End Drive</Text>
          </Pressable>
        </View>
      )}

      {/* Start Drive Modal */}
      <Modal
        visible={showStartModal && !isDriving}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <BlurView intensity={40} style={StyleSheet.absoluteFill} />
          <View style={styles.modal}>
            <View style={styles.modalIcon}>
              <MaterialCommunityIcons
                name="car-arrow-right"
                size={40}
                color={Colors.accent.primary}
              />
            </View>
            <Text style={styles.modalTitle}>Ready to Drive?</Text>
            <Text style={styles.modalDesc}>
              Place your phone securely on a mount or in a pocket. DriveSense
              will monitor your driving automatically.
            </Text>
            <View style={styles.modalTips}>
              {[
                'Mount phone on dashboard for best results',
                'Do not hold phone while driving',
                'Normal phone vibrations may trigger events',
              ].map((tip, i) => (
                <View key={i} style={styles.tip}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={14}
                    color={Colors.accent.primary}
                  />
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.modalBtn,
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleStart}
            >
              <LinearGradient
                colors={[Colors.accent.primary, '#0099BB']}
                style={styles.modalBtnGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.modalBtnText}>Start Drive</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => router.back()} style={styles.modalCancel}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* End Drive Modal */}
      <Modal visible={showEndModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={40} style={StyleSheet.absoluteFill} />
          <View style={styles.modal}>
            <View style={[styles.modalIcon, { backgroundColor: Colors.accent.red + '20' }]}>
              <MaterialCommunityIcons
                name="stop-circle"
                size={40}
                color={Colors.accent.red}
              />
            </View>
            <Text style={styles.modalTitle}>End Drive?</Text>
            <Text style={styles.modalDesc}>
              Your session summary will be saved with score{' '}
              <Text style={{ color: Colors.score(currentScore), fontWeight: '700' }}>
                {currentScore}
              </Text>
              {' '}and{' '}
              <Text style={{ fontWeight: '700', color: Colors.text.primary }}>
                {events.length} event{events.length !== 1 ? 's' : ''}
              </Text>
              .
            </Text>
            <View style={styles.endModalBtns}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setShowEndModal(false)}
              >
                <Text style={styles.cancelBtnText}>Continue</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.confirmBtn,
                  pressed && { opacity: 0.85 },
                ]}
                onPress={handleEndConfirm}
              >
                <Text style={styles.confirmBtnText}>End & Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 12,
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
  headerCenter: { flex: 1, alignItems: 'center', gap: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.bg.card,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  liveBadgeActive: {
    borderColor: Colors.accent.green + '60',
    backgroundColor: Colors.accent.green + '12',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  elapsed: {
    fontSize: 12,
    fontFamily: 'SpaceMono',
    color: Colors.text.secondary,
    marginTop: 2,
  },
  gaugeToggle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.bg.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: 20 },
  scoreSection: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 3,
    color: Colors.text.muted,
  },
  eventCount: { fontSize: 14, color: Colors.text.secondary },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.text.muted,
    marginBottom: 10,
  },
  breakdown: { gap: 0 },
  breakdownGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  breakdownItem: {
    flex: 1,
    minWidth: '28%',
    alignItems: 'center',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    padding: 12,
    gap: 4,
    borderWidth: 1,
  },
  breakdownCount: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
  },
  breakdownLabel: { fontSize: 10, color: Colors.text.secondary, textAlign: 'center' },
  eventFeed: { gap: 0 },
  moreEvents: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.text.muted,
    paddingTop: 4,
  },
  safeMsg: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent.green + '12',
    borderRadius: Radius.md,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.accent.green + '30',
  },
  safeMsgText: { fontSize: 14, color: Colors.accent.green, fontWeight: '600' },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    backgroundColor: Colors.bg.base,
  },
  endBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent.red + '18',
    borderRadius: Radius.lg,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: Colors.accent.red + '40',
  },
  endBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.accent.red,
    letterSpacing: 0.3,
  },
  // Modals
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: Colors.bg.elevated,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 28,
    width: '100%',
    borderTopWidth: 1,
    borderColor: Colors.border.default,
    gap: 14,
  },
  modalIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.accent.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text.primary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  modalDesc: {
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalTips: { gap: 8, backgroundColor: Colors.bg.card, borderRadius: 12, padding: 14 },
  tip: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  tipText: { flex: 1, fontSize: 13, color: Colors.text.secondary, lineHeight: 18 },
  modalBtn: { borderRadius: Radius.lg, overflow: 'hidden', marginTop: 4 },
  modalBtnGrad: {
    paddingVertical: 17,
    alignItems: 'center',
  },
  modalBtnText: { fontSize: 17, fontWeight: '700', color: Colors.text.inverse },
  modalCancel: { alignItems: 'center', paddingVertical: 12 },
  modalCancelText: { fontSize: 15, color: Colors.text.secondary },
  endModalBtns: { flexDirection: 'row', gap: 12, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: Colors.text.secondary },
  confirmBtn: {
    flex: 1,
    backgroundColor: Colors.accent.red,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  confirmBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
