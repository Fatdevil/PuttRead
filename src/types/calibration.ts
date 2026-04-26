export type CalibrationProfile = {
  id: string;
  deviceModel?: string;
  offsetPitchDegrees: number;
  offsetRollDegrees: number;
  confidence: number;
  createdAt: string;
  updatedAt: string;
};
