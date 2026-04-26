import { DeviceMotionMeasurement } from 'expo-sensors';
import { SensorSample } from '../types/sensor';

export function normalizeDeviceMotion(data: DeviceMotionMeasurement): SensorSample {
  const pitchRad = data.rotation?.beta || 0;
  const rollRad = data.rotation?.gamma || 0;

  const pitchDegrees = pitchRad * (180 / Math.PI);
  const rollDegrees = rollRad * (180 / Math.PI);

  const gyroX = data.rotationRate?.alpha || 0;
  const gyroY = data.rotationRate?.beta || 0;
  const gyroZ = data.rotationRate?.gamma || 0;

  return {
    timestamp: Date.now(),
    pitchDegrees,
    rollDegrees,
    gyroX,
    gyroY,
    gyroZ,
  };
}
