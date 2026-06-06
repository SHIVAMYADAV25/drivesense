import { EventType } from '../constants/theme';

export interface DriveEvent {
  id: string;
  type: EventType;
  timestamp: number;
  penalty: number;
  severity: 'low' | 'medium' | 'high';
  sensorValue?: number;
}

export interface SensorData {
  accelerometer: { x: number; y: number; z: number } | null;
  gyroscope: { x: number; y: number; z: number } | null;
  deviceMotion: {
    accelerationIncludingGravity: { x: number; y: number; z: number } | null;
    rotationRate: { alpha: number; beta: number; gamma: number } | null;
    orientation: number;
  } | null;
}

export interface DriveSession {
  id: string;
  startTime: number;
  endTime: number;
  duration: number; // seconds
  score: number;
  rating: string;
  events: DriveEvent[];
  eventCounts: Record<EventType, number>;
  scoreHistory: { timestamp: number; score: number }[];
}

export interface AppState {
  // Drive state
  isDriving: boolean;
  sessionId: string | null;
  startTime: number | null;
  currentScore: number;
  events: DriveEvent[];
  scoreHistory: { timestamp: number; score: number }[];

  // History
  sessions: DriveSession[];

  // Sensors
  sensorData: SensorData;
  sensorsAvailable: boolean;

  // UI
  permissionsGranted: boolean;
  isLoadingHistory: boolean;
}
