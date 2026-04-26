import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalibrationProfile } from '../types/calibration';

const CALIBRATION_KEY = '@PuttRead_calibrationProfile';

export async function saveCalibrationProfile(profile: CalibrationProfile): Promise<void> {
  try {
    const jsonValue = JSON.stringify(profile);
    await AsyncStorage.setItem(CALIBRATION_KEY, jsonValue);
  } catch (e) {
    console.error("Error saving calibration profile", e);
  }
}

export async function getCalibrationProfile(): Promise<CalibrationProfile | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(CALIBRATION_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error("Error getting calibration profile", e);
    return null;
  }
}

export async function clearCalibrationProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CALIBRATION_KEY);
  } catch (e) {
    console.error("Error clearing calibration profile", e);
  }
}
