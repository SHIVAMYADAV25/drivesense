import { useEffect, useRef, useCallback } from 'react';
import { Accelerometer, Gyroscope, DeviceMotion } from 'expo-sensors';
import { useDriveStore } from '../store/driveStore';
import { runDetectionPipeline, resetCooldowns, SensorFrame } from '../utils/eventDetection';

const SENSOR_INTERVAL = 100; // ms — 10Hz, good balance for detection vs battery

export function useSensors(active: boolean) {
  const addEvent = useDriveStore((s) => s.addEvent);
  const updateSensorData = useDriveStore((s) => s.updateSensorData);
  const setSensorsAvailable = useDriveStore((s) => s.setSensorsAvailable);

  const frameRef = useRef<SensorFrame>({});
  const subscriptions = useRef<(() => void)[]>([]);
  const detectionInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    subscriptions.current.forEach((unsub) => unsub());
    subscriptions.current = [];
    if (detectionInterval.current) {
      clearInterval(detectionInterval.current);
      detectionInterval.current = null;
    }
    resetCooldowns();
  }, []);

  useEffect(() => {
    if (!active) {
      cleanup();
      return;
    }

    // Check availability
    Promise.all([
      Accelerometer.isAvailableAsync(),
      Gyroscope.isAvailableAsync(),
    ]).then(([accelOk, gyroOk]) => {
      setSensorsAvailable(accelOk || gyroOk);
    });

    // Set intervals
    Accelerometer.setUpdateInterval(SENSOR_INTERVAL);
    Gyroscope.setUpdateInterval(SENSOR_INTERVAL);
    DeviceMotion.setUpdateInterval(SENSOR_INTERVAL);

    // Accelerometer subscription
    const accelSub = Accelerometer.addListener((data) => {
      frameRef.current.accel = data;
      updateSensorData({ accelerometer: data });
    });
    subscriptions.current.push(() => accelSub.remove());

    // Gyroscope subscription
    const gyroSub = Gyroscope.addListener((data) => {
      frameRef.current.gyro = data;
      updateSensorData({ gyroscope: data });
    });
    subscriptions.current.push(() => gyroSub.remove());

    // Device motion (orientation + gravity)
    try {
      const motionSub = DeviceMotion.addListener((data) => {
        frameRef.current.deviceMotion = {
          accelerationIncludingGravity: data.accelerationIncludingGravity ?? null,
          orientation: data.orientation,
        };
        updateSensorData({
          deviceMotion: {
            accelerationIncludingGravity: data.accelerationIncludingGravity ?? null,
            rotationRate: data.rotationRate ?? null,
            orientation: data.orientation,
          },
        });
      });
      subscriptions.current.push(() => motionSub.remove());
    } catch (e) {
      // DeviceMotion may not be available on all devices
      console.warn('DeviceMotion not available:', e);
    }

    // Run detection pipeline at regular intervals
    detectionInterval.current = setInterval(() => {
      const events = runDetectionPipeline(frameRef.current);
      events.forEach((event) => addEvent(event));
    }, SENSOR_INTERVAL);

    return cleanup;
  }, [active, addEvent, updateSensorData, setSensorsAvailable, cleanup]);
}
