import { SensorSample } from '../types/sensor';

export const generateFakeStableReading = (targetPitch: number, targetRoll: number, durationMs: number = 2000): SensorSample[] => {
  const samples: SensorSample[] = [];
  const intervalMs = 100;
  const numSamples = Math.floor(durationMs / intervalMs);
  
  const startTime = Date.now() - durationMs;

  for (let i = 0; i < numSamples; i++) {
    // Add tiny amount of noise
    const noisePitch = (Math.random() - 0.5) * 0.1;
    const noiseRoll = (Math.random() - 0.5) * 0.1;

    samples.push({
      timestamp: startTime + (i * intervalMs),
      pitchDegrees: targetPitch + noisePitch,
      rollDegrees: targetRoll + noiseRoll,
      gyroX: 0,
      gyroY: 0,
      gyroZ: 0
    });
  }

  return samples;
};

export const generateFakeUnstableReading = (durationMs: number = 2000): SensorSample[] => {
  const samples: SensorSample[] = [];
  const intervalMs = 100;
  const numSamples = Math.floor(durationMs / intervalMs);
  
  const startTime = Date.now() - durationMs;

  for (let i = 0; i < numSamples; i++) {
    // Add large amount of noise
    const noisePitch = (Math.random() - 0.5) * 5.0;
    const noiseRoll = (Math.random() - 0.5) * 5.0;

    samples.push({
      timestamp: startTime + (i * intervalMs),
      pitchDegrees: noisePitch,
      rollDegrees: noiseRoll,
      gyroX: 0,
      gyroY: 0,
      gyroZ: 0
    });
  }

  return samples;
};
