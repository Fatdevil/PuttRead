import { useState, useEffect, useRef } from 'react';
import { DeviceMotion } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { SensorSample } from '../types/sensor';
import { normalizeDeviceMotion } from '../core/sensorNormalizer';
import { detectStability } from '../core/stabilityDetector';

export function useDeviceMotion(updateIntervalMs: number = 100) {
  const [currentSample, setCurrentSample] = useState<SensorSample | null>(null);
  const [isStable, setIsStable] = useState(false);
  const [stabilityScore, setStabilityScore] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const bufferRef = useRef<SensorSample[]>([]);
  const isStableRef = useRef(false);

  useEffect(() => {
    let subscription: any;

    const startSensors = async () => {
      const isAvailable = await DeviceMotion.isAvailableAsync();
      if (!isAvailable) {
        setError('Sensor unavailable. Try again on a physical device.');
        return;
      }

      DeviceMotion.setUpdateInterval(updateIntervalMs);

      subscription = DeviceMotion.addListener((data) => {
        const sample = normalizeDeviceMotion(data);
        setCurrentSample(sample);

        const maxBufferSize = Math.ceil(1500 / updateIntervalMs);
        bufferRef.current.push(sample);
        if (bufferRef.current.length > maxBufferSize) {
          bufferRef.current.shift();
        }

        const stabilityResult = detectStability(bufferRef.current);
        setStabilityScore(stabilityResult.stabilityScore);
        
        if (stabilityResult.isStable && !isStableRef.current) {
          isStableRef.current = true;
          setIsStable(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else if (!stabilityResult.isStable && isStableRef.current) {
          isStableRef.current = false;
          setIsStable(false);
        }
      });
    };

    startSensors();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [updateIntervalMs]);

  const triggerHapticFeedback = (type: 'start' | 'done' | 'error' | 'finish') => {
    switch (type) {
      case 'start':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'done':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'finish':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
    }
  };

  return {
    currentSample,
    isStable,
    stabilityScore,
    error,
    triggerHapticFeedback
  };
}
