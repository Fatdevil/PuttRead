import AsyncStorage from '@react-native-async-storage/async-storage';
import { PuttScan } from '../types/scan';

const SCANS_KEY = '@PuttRead_scans';

export async function saveScan(scan: PuttScan): Promise<void> {
  try {
    const existingScans = await getScans();
    const updatedScans = [scan, ...existingScans];
    await AsyncStorage.setItem(SCANS_KEY, JSON.stringify(updatedScans));
  } catch (e) {
    console.error("Error saving scan", e);
  }
}

export async function getScans(): Promise<PuttScan[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(SCANS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Error getting scans", e);
    return [];
  }
}

export async function getScanById(id: string): Promise<PuttScan | null> {
  try {
    const scans = await getScans();
    return scans.find(scan => scan.id === id) || null;
  } catch (e) {
    console.error("Error getting scan by id", e);
    return null;
  }
}

export async function deleteScan(id: string): Promise<void> {
  try {
    const scans = await getScans();
    const updatedScans = scans.filter(scan => scan.id !== id);
    await AsyncStorage.setItem(SCANS_KEY, JSON.stringify(updatedScans));
  } catch (e) {
    console.error("Error deleting scan", e);
  }
}

export async function clearScans(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SCANS_KEY);
  } catch (e) {
    console.error("Error clearing scans", e);
  }
}
