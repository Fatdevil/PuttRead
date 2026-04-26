import { CalibrationProfile } from '../types/calibration';
import { generateId } from '../utils/ids';

export function calculateCaseOffset(input: {
  readingA: { pitchDegrees: number; rollDegrees: number };
  readingB: { pitchDegrees: number; rollDegrees: number };
}): CalibrationProfile {
  const offsetPitchDegrees = (input.readingA.pitchDegrees + input.readingB.pitchDegrees) / 2;
  const offsetRollDegrees = (input.readingA.rollDegrees + input.readingB.rollDegrees) / 2;
  
  return {
    id: generateId(),
    offsetPitchDegrees,
    offsetRollDegrees,
    confidence: 100,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function applyCalibrationOffset(input: {
  rawPitchDegrees: number;
  rawRollDegrees: number;
  profile?: CalibrationProfile | null;
}): {
  correctedPitchDegrees: number;
  correctedRollDegrees: number;
} {
  if (!input.profile) {
    return {
      correctedPitchDegrees: input.rawPitchDegrees,
      correctedRollDegrees: input.rawRollDegrees,
    };
  }

  return {
    correctedPitchDegrees: input.rawPitchDegrees - input.profile.offsetPitchDegrees,
    correctedRollDegrees: input.rawRollDegrees - input.profile.offsetRollDegrees,
  };
}

export function getCalibrationStatus(profile?: CalibrationProfile | null): {
  status: "not_calibrated" | "good" | "old" | "needs_recalibration";
  label: string;
  confidence: number;
} {
  if (!profile) {
    return { status: "not_calibrated", label: "Not calibrated", confidence: 0 };
  }

  const ageMs = Date.now() - new Date(profile.createdAt).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);

  if (ageDays > 30) {
    return { status: "old", label: "Old calibration", confidence: Math.max(0, profile.confidence - 20) };
  }

  return { status: "good", label: "Good", confidence: profile.confidence };
}
