export type ScanMode = "3-point" | "5-point";

export type GreenSpeed = "slow" | "medium" | "fast" | "custom";

export type BreakDirection =
  | "left-to-right"
  | "right-to-left"
  | "mostly-straight";

export type MeasurementPoint = {
  id: string;
  pointIndex: number;
  totalPoints: number;
  relativePositionAlongLine: number;

  rawPitchDegrees: number;
  rawRollDegrees: number;

  correctedPitchDegrees: number;
  correctedRollDegrees: number;

  sideSlopePercent: number;
  uphillSlopePercent: number;
  totalSlopePercent: number;

  stabilityScore: number;
  skipped: boolean;
  timestamp: string;
};

export type PuttReadResult = {
  breakDirection: BreakDirection;
  averageSideSlopePercent: number;
  averageUphillSlopePercent: number;
  totalSlopePercent: number;
  strongestBreakSegment: string;
  aimPointCm: number;
  aimPointCups: number;
  confidence: number;
  notes: string[];
};

export type PuttScan = {
  id: string;
  createdAt: string;
  puttLengthMeters: number;
  scanMode: ScanMode;
  greenSpeed: GreenSpeed;
  stimpValue: number;
  measurements: MeasurementPoint[];
  result: PuttReadResult;
};
