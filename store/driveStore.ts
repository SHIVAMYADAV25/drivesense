import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DriveEvent, DriveSession, SensorData, AppState } from '../constants/types';
import { EventType } from '../constants/theme';
import { Colors } from '../constants/theme';

const STORAGE_KEY = 'drivesense_sessions';

interface DriveStore extends AppState {
  // Actions
  startDrive: () => void;
  endDrive: () => DriveSession | null;
  addEvent: (event: Omit<DriveEvent, 'id'>) => void;
  updateSensorData: (data: Partial<SensorData>) => void;
  updateScore: (penalty: number) => void;
  setPermissionsGranted: (granted: boolean) => void;
  setSensorsAvailable: (available: boolean) => void;
  loadHistory: () => Promise<void>;
  clearHistory: () => Promise<void>;
  addScoreHistory: () => void;
}

let scoreHistoryInterval: ReturnType<typeof setInterval> | null = null;

export const useDriveStore = create<DriveStore>((set, get) => ({
  // Initial state
  isDriving: false,
  sessionId: null,
  startTime: null,
  currentScore: 100,
  events: [],
  scoreHistory: [],
  sessions: [],
  sensorData: {
    accelerometer: null,
    gyroscope: null,
    deviceMotion: null,
  },
  sensorsAvailable: false,
  permissionsGranted: false,
  isLoadingHistory: false,

  startDrive: () => {
    const sessionId = `session_${Date.now()}`;
    set({
      isDriving: true,
      sessionId,
      startTime: Date.now(),
      currentScore: 100,
      events: [],
      scoreHistory: [{ timestamp: Date.now(), score: 100 }],
    });

    // Record score history every 10 seconds
    scoreHistoryInterval = setInterval(() => {
      get().addScoreHistory();
    }, 10000);
  },

  addScoreHistory: () => {
    const { currentScore, scoreHistory } = get();
    set({
      scoreHistory: [
        ...scoreHistory,
        { timestamp: Date.now(), score: currentScore },
      ],
    });
  },

  endDrive: () => {
    const { sessionId, startTime, currentScore, events, scoreHistory } = get();

    if (!sessionId || !startTime) return null;

    if (scoreHistoryInterval) {
      clearInterval(scoreHistoryInterval);
      scoreHistoryInterval = null;
    }

    const endTime = Date.now();
    const duration = Math.floor((endTime - startTime) / 1000);

    // Count events by type
    const eventCounts: Record<string, number> = {};
    events.forEach((e) => {
      eventCounts[e.type] = (eventCounts[e.type] || 0) + 1;
    });

    const session: DriveSession = {
      id: sessionId,
      startTime,
      endTime,
      duration,
      score: currentScore,
      rating: Colors.rating(currentScore),
      events,
      eventCounts: eventCounts as Record<EventType, number>,
      scoreHistory: [
        ...scoreHistory,
        { timestamp: endTime, score: currentScore },
      ],
    };

    // Save to AsyncStorage
    const { sessions } = get();
    const updatedSessions = [session, ...sessions];

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions)).catch(
      (e) => console.warn('Storage error:', e)
    );

    set({
      isDriving: false,
      sessions: updatedSessions,
      sessionId: null,
      startTime: null,
    });

    return session;
  },

  addEvent: (eventData) => {
    const event: DriveEvent = {
      ...eventData,
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };

    set((state) => ({
      events: [event, ...state.events],
    }));

    get().updateScore(event.penalty);
  },

  updateScore: (penalty) => {
    set((state) => ({
      currentScore: Math.max(0, Math.min(100, state.currentScore + penalty)),
    }));
  },

  updateSensorData: (data) => {
    set((state) => ({
      sensorData: { ...state.sensorData, ...data },
    }));
  },

  setPermissionsGranted: (granted) => set({ permissionsGranted: granted }),
  setSensorsAvailable: (available) => set({ sensorsAvailable: available }),

  loadHistory: async () => {
    set({ isLoadingHistory: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const sessions: DriveSession[] = JSON.parse(raw);
        set({ sessions });
      }
    } catch (e) {
      console.warn('Failed to load history:', e);
    } finally {
      set({ isLoadingHistory: false });
    }
  },

  clearHistory: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ sessions: [] });
  },
}));
