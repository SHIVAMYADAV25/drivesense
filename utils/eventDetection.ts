import { EventConfig, EventType } from '../constants/theme';
import { DriveEvent } from '../constants/types';

// Cooldown tracker: eventType → last detected timestamp
const cooldowns: Partial<Record<EventType, number>> = {};

function isOnCooldown(type: EventType): boolean {
  const last = cooldowns[type];
  if (!last) return false;
  return Date.now() - last < EventConfig[type].cooldown;
}

function markCooldown(type: EventType) {
  cooldowns[type] = Date.now();
}

function resetCooldowns() {
  Object.keys(cooldowns).forEach((k) => {
    delete cooldowns[k as EventType];
  });
}

function getSeverity(penalty: number): DriveEvent['severity'] {
  if (penalty >= 8) return 'high';
  if (penalty >= 4) return 'medium';
  return 'low';
}

function createEvent(type: EventType, sensorValue?: number): Omit<DriveEvent, 'id'> {
  const config = EventConfig[type];
  return {
    type,
    timestamp: Date.now(),
    penalty: config.penalty,
    severity: getSeverity(Math.abs(config.penalty)),
    sensorValue,
  };
}

// ─── Detection functions ───────────────────────────────────────────

export function detectHarshBrake(
  accelY: number
): Omit<DriveEvent, 'id'> | null {
  if (accelY < EventConfig.HARSH_BRAKE.threshold && !isOnCooldown('HARSH_BRAKE')) {
    markCooldown('HARSH_BRAKE');
    return createEvent('HARSH_BRAKE', accelY);
  }
  return null;
}

export function detectHarshAccel(
  accelY: number
): Omit<DriveEvent, 'id'> | null {
  if (accelY > EventConfig.HARSH_ACCEL.threshold && !isOnCooldown('HARSH_ACCEL')) {
    markCooldown('HARSH_ACCEL');
    return createEvent('HARSH_ACCEL', accelY);
  }
  return null;
}

export function detectSharpTurn(
  lateralAccel: number
): Omit<DriveEvent, 'id'> | null {
  const abs = Math.abs(lateralAccel);
  if (abs > EventConfig.SHARP_TURN.threshold && !isOnCooldown('SHARP_TURN')) {
    markCooldown('SHARP_TURN');
    return createEvent('SHARP_TURN', lateralAccel);
  }
  return null;
}

export function detectAggressiveSteer(
  gyroZ: number
): Omit<DriveEvent, 'id'> | null {
  const abs = Math.abs(gyroZ);
  if (abs > EventConfig.AGGRESSIVE_STEER.threshold && !isOnCooldown('AGGRESSIVE_STEER')) {
    markCooldown('AGGRESSIVE_STEER');
    return createEvent('AGGRESSIVE_STEER', gyroZ);
  }
  return null;
}

export function detectPhoneHandling(
  isPickedUp: boolean
): Omit<DriveEvent, 'id'> | null {
  if (isPickedUp && !isOnCooldown('PHONE_HANDLING')) {
    markCooldown('PHONE_HANDLING');
    return createEvent('PHONE_HANDLING');
  }
  return null;
}

export function detectExcessiveMovement(
  magnitude: number
): Omit<DriveEvent, 'id'> | null {
  if (magnitude > EventConfig.EXCESSIVE_MOVEMENT.threshold && !isOnCooldown('EXCESSIVE_MOVEMENT')) {
    markCooldown('EXCESSIVE_MOVEMENT');
    return createEvent('EXCESSIVE_MOVEMENT', magnitude);
  }
  return null;
}

// ─── Run all detectors from sensor data ───────────────────────────

export interface SensorFrame {
  accel?: { x: number; y: number; z: number } | null;
  gyro?: { x: number; y: number; z: number } | null;
  deviceMotion?: {
    accelerationIncludingGravity?: { x: number; y: number; z: number } | null;
    orientation?: number;
  } | null;
}

export function runDetectionPipeline(
  frame: SensorFrame
): Array<Omit<DriveEvent, 'id'>> {
  const detected: Array<Omit<DriveEvent, 'id'>> = [];

  if (frame.accel) {
    const { x, y, z } = frame.accel;

    const brake = detectHarshBrake(y);
    if (brake) detected.push(brake);

    const accel = detectHarshAccel(y);
    if (accel) detected.push(accel);

    const turn = detectSharpTurn(x);
    if (turn) detected.push(turn);

    // Excessive movement = magnitude of acceleration
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    const movement = detectExcessiveMovement(magnitude);
    if (movement) detected.push(movement);
  }

  if (frame.gyro) {
    const steer = detectAggressiveSteer(frame.gyro.z);
    if (steer) detected.push(steer);
  }

  if (frame.deviceMotion) {
    // Phone handling detection: orientation change while driving
    // Orientation > 45° from flat indicates phone being picked up
    const orientation = frame.deviceMotion.orientation ?? 0;
    const isPickedUp = Math.abs(orientation) > 45;
    const phone = detectPhoneHandling(isPickedUp);
    if (phone) detected.push(phone);
  }

  return detected;
}

export { resetCooldowns };
