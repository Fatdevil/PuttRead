export type SensorSample = {
  timestamp: number;
  pitchDegrees: number;
  rollDegrees: number;
  gyroX?: number;
  gyroY?: number;
  gyroZ?: number;
};
