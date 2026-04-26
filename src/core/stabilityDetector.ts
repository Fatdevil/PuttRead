import { SensorSample } from '../types/sensor';

export function detectStability(samples: SensorSample[]): {
  isStable: boolean;
  stabilityScore: number;
  reason?: "moving" | "wobbling" | "insufficient_time" | "sensor_unavailable";
} {
  if (samples.length < 10) {
    return { isStable: false, stabilityScore: 0, reason: "insufficient_time" };
  }

  let minPitch = samples[0].pitchDegrees;
  let maxPitch = samples[0].pitchDegrees;
  let minRoll = samples[0].rollDegrees;
  let maxRoll = samples[0].rollDegrees;

  for (const sample of samples) {
    if (sample.pitchDegrees < minPitch) minPitch = sample.pitchDegrees;
    if (sample.pitchDegrees > maxPitch) maxPitch = sample.pitchDegrees;
    if (sample.rollDegrees < minRoll) minRoll = sample.rollDegrees;
    if (sample.rollDegrees > maxRoll) maxRoll = sample.rollDegrees;
  }

  const pitchRange = maxPitch - minPitch;
  const rollRange = maxRoll - minRoll;

  const maxAllowedRange = 0.5;

  if (pitchRange > maxAllowedRange || rollRange > maxAllowedRange) {
    return { isStable: false, stabilityScore: 30, reason: "wobbling" };
  }

  const durationMs = samples[samples.length - 1].timestamp - samples[0].timestamp;
  if (durationMs < 1500) {
    return { isStable: false, stabilityScore: 50, reason: "insufficient_time" };
  }

  return { isStable: true, stabilityScore: 90 };
}
