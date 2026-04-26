import { degreesToSlopePercent, calculateSlopeFromAngles } from '../src/core/slopeEngine';
import { calculateCaseOffset, applyCalibrationOffset, getCalibrationStatus } from '../src/core/calibrationEngine';
import { detectStability } from '../src/core/stabilityDetector';
import { calculateWeightedSlope, estimateBreakDirection, estimateAimPointCm, estimateConfidence, generatePuttRead } from '../src/core/greenReadEngine';
import { generateFakeStableReading, generateFakeUnstableReading } from '../src/dev/fakeSensorSamples';

describe('slopeEngine', () => {
  it('calculates slope percent correctly', () => {
    expect(degreesToSlopePercent(45)).toBeCloseTo(100);
    expect(degreesToSlopePercent(0)).toBe(0);
  });

  it('calculates 2D slope from pitch and roll', () => {
    const result = calculateSlopeFromAngles({ pitchDegrees: 0, rollDegrees: 45 });
    expect(result.uphillSlopePercent).toBe(0);
    expect(result.sideSlopePercent).toBeCloseTo(100);
    expect(result.totalSlopePercent).toBeCloseTo(100);
  });
});

describe('calibrationEngine', () => {
  it('calculates case offset correctly from 180 rotation', () => {
    const readingA = { pitchDegrees: 2, rollDegrees: 1 };
    const readingB = { pitchDegrees: -1, rollDegrees: 0 };
    const profile = calculateCaseOffset({ readingA, readingB });
    expect(profile.offsetPitchDegrees).toBe(0.5);
    expect(profile.offsetRollDegrees).toBe(0.5);
  });

  it('applies calibration offset correctly', () => {
    const profile = { id: '1', offsetPitchDegrees: 0.5, offsetRollDegrees: 0.5, confidence: 100, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const result = applyCalibrationOffset({ rawPitchDegrees: 2.5, rawRollDegrees: 1.5, profile });
    expect(result.correctedPitchDegrees).toBe(2);
    expect(result.correctedRollDegrees).toBe(1);
  });

  it('handles missing calibration profile', () => {
    const result = applyCalibrationOffset({ rawPitchDegrees: 2.5, rawRollDegrees: 1.5, profile: null });
    expect(result.correctedPitchDegrees).toBe(2.5);
    expect(result.correctedRollDegrees).toBe(1.5);
  });
});

describe('stabilityDetector', () => {
  it('detects stable reading', () => {
    const samples = generateFakeStableReading(2, 2, 2000);
    const result = detectStability(samples);
    expect(result.isStable).toBe(true);
    expect(result.stabilityScore).toBeGreaterThan(80);
  });

  it('detects unstable reading', () => {
    const samples = generateFakeUnstableReading(2000);
    const result = detectStability(samples);
    expect(result.isStable).toBe(false);
    expect(result.reason).toBe('wobbling');
  });

  it('rejects short readings', () => {
    const samples = generateFakeStableReading(2, 2, 500); 
    const result = detectStability(samples);
    expect(result.isStable).toBe(false);
    expect(result.reason).toBe('insufficient_time');
  });
});

describe('greenReadEngine', () => {
  it('estimates break direction', () => {
    expect(estimateBreakDirection(2.5)).toBe('right-to-left');
    expect(estimateBreakDirection(-2.5)).toBe('left-to-right');
    expect(estimateBreakDirection(0.1)).toBe('mostly-straight');
  });

  it('calculates weighted slope', () => {
    const measurements = [
      { id: '1', pointIndex: 1, totalPoints: 3, relativePositionAlongLine: 0, rawPitchDegrees: 0, rawRollDegrees: 0, correctedPitchDegrees: 0, correctedRollDegrees: 0, sideSlopePercent: 1, uphillSlopePercent: 0, totalSlopePercent: 1, stabilityScore: 100, skipped: false, timestamp: '' },
      { id: '2', pointIndex: 2, totalPoints: 3, relativePositionAlongLine: 0.5, rawPitchDegrees: 0, rawRollDegrees: 0, correctedPitchDegrees: 0, correctedRollDegrees: 0, sideSlopePercent: 2, uphillSlopePercent: 0, totalSlopePercent: 2, stabilityScore: 100, skipped: false, timestamp: '' },
    ];
    const result = calculateWeightedSlope(measurements);
    expect(result.weightedSideSlopePercent).toBeCloseTo(1.666);
  });
});
