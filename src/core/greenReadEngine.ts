import { MeasurementPoint, BreakDirection, PuttReadResult } from '../types/scan';
import { CalibrationProfile } from '../types/calibration';

export function calculateWeightedSlope(measurements: MeasurementPoint[]): {
  weightedSideSlopePercent: number;
  weightedUphillSlopePercent: number;
  weightedTotalSlopePercent: number;
} {
  const validMeasurements = measurements.filter(m => !m.skipped);
  if (validMeasurements.length === 0) {
    return { weightedSideSlopePercent: 0, weightedUphillSlopePercent: 0, weightedTotalSlopePercent: 0 };
  }

  let totalWeight = 0;
  let sideSum = 0;
  let uphillSum = 0;
  let totalSum = 0;

  validMeasurements.forEach((m, index) => {
    const weight = index + 1;
    totalWeight += weight;
    sideSum += m.sideSlopePercent * weight;
    uphillSum += m.uphillSlopePercent * weight;
    totalSum += m.totalSlopePercent * weight;
  });

  return {
    weightedSideSlopePercent: sideSum / totalWeight,
    weightedUphillSlopePercent: uphillSum / totalWeight,
    weightedTotalSlopePercent: totalSum / totalWeight,
  };
}

export function estimateBreakDirection(sideSlopePercent: number): BreakDirection {
  if (Math.abs(sideSlopePercent) < 0.25) {
    return "mostly-straight";
  }
  return sideSlopePercent > 0 ? "right-to-left" : "left-to-right";
}

export function estimateAimPointCm(input: {
  puttLengthMeters: number;
  sideSlopePercent: number;
  stimpValue: number;
}): number {
  const stimpFactor = input.stimpValue / 10;
  const k = 5.0;
  let aimPointCm = input.puttLengthMeters * Math.abs(input.sideSlopePercent) * stimpFactor * k;
  
  return Math.min(Math.max(aimPointCm, 0), 150);
}

export function estimateConfidence(input: {
  measurements: MeasurementPoint[];
  calibrationProfile?: CalibrationProfile | null;
}): number {
  let confidence = 50;

  if (input.calibrationProfile && input.calibrationProfile.confidence >= 80) {
    confidence += 15;
  }

  const validCount = input.measurements.filter(m => !m.skipped).length;
  if (validCount === input.measurements.length) {
    confidence += 20;
  } else {
    confidence -= (input.measurements.length - validCount) * 10;
  }

  const avgStability = input.measurements.reduce((sum, m) => sum + m.stabilityScore, 0) / input.measurements.length;
  confidence += (avgStability > 80 ? 15 : 0);

  return Math.min(Math.max(confidence, 0), 100);
}

export function generatePuttRead(input: {
  puttLengthMeters: number;
  stimpValue: number;
  measurements: MeasurementPoint[];
  calibrationProfile?: CalibrationProfile | null;
}): PuttReadResult {
  const { weightedSideSlopePercent, weightedUphillSlopePercent, weightedTotalSlopePercent } = calculateWeightedSlope(input.measurements);
  
  const breakDirection = estimateBreakDirection(weightedSideSlopePercent);
  const aimPointCm = estimateAimPointCm({
    puttLengthMeters: input.puttLengthMeters,
    sideSlopePercent: weightedSideSlopePercent,
    stimpValue: input.stimpValue
  });
  
  const aimPointCups = aimPointCm / 10.8;
  const confidence = estimateConfidence({
    measurements: input.measurements,
    calibrationProfile: input.calibrationProfile
  });

  return {
    breakDirection,
    averageSideSlopePercent: weightedSideSlopePercent,
    averageUphillSlopePercent: weightedUphillSlopePercent,
    totalSlopePercent: weightedTotalSlopePercent,
    strongestBreakSegment: "Near hole",
    aimPointCm,
    aimPointCups,
    confidence,
    notes: ["Training aid only. Always follow local rules and tournament regulations."]
  };
}
