import { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { calculateCaseOffset } from '../src/core/calibrationEngine';
import { saveCalibrationProfile, clearCalibrationProfile } from '../src/storage/calibrationStore';
import { colors } from '../src/theme/colors';

const simulateMeasurement = async () => {
  return new Promise<{ pitchDegrees: number; rollDegrees: number }>(resolve => {
    setTimeout(() => {
      resolve({ pitchDegrees: 2.1, rollDegrees: -0.5 });
    }, 2000);
  });
};

export default function CalibrationScreen() {
  const router = useRouter();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [readingA, setReadingA] = useState<{ pitchDegrees: number; rollDegrees: number } | null>(null);

  const startReadingA = async () => {
    setIsMeasuring(true);
    const result = await simulateMeasurement();
    setReadingA(result);
    setStep(1);
    setIsMeasuring(false);
  };

  const startReadingB = async () => {
    if (!readingA) return;
    setIsMeasuring(true);
    const readingB = await simulateMeasurement();
    
    const profile = calculateCaseOffset({ readingA, readingB });
    await saveCalibrationProfile(profile);
    
    setStep(2);
    setIsMeasuring(false);
  };

  const handleClear = async () => {
    await clearCalibrationProfile();
    Alert.alert('Cleared', 'Calibration profile has been deleted.');
    setStep(0);
    setReadingA(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.title}>Device Calibration</Text>
        <Text style={styles.description}>
          Phone cases and camera bumps affect the sensor. Let's calibrate your device for maximum accuracy.
        </Text>

        {step === 0 && (
          <View style={styles.stepContainer}>
            <Text style={styles.instruction}>Step 1: Place your phone on a flat surface. Keep it still.</Text>
            <Button 
              title={isMeasuring ? "Measuring..." : "Start Measurement A"} 
              onPress={startReadingA} 
              disabled={isMeasuring} 
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.instruction}>Step 2: Rotate your phone 180 degrees on the exact same spot.</Text>
            <Button 
              title={isMeasuring ? "Measuring..." : "Start Measurement B"} 
              onPress={startReadingB} 
              disabled={isMeasuring} 
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.successText}>Calibration Successful!</Text>
            <Text style={styles.description}>Your device is now calibrated.</Text>
            <Button 
              title="Done" 
              onPress={() => router.back()} 
            />
            <Button 
              title="Recalibrate" 
              onPress={() => setStep(0)} 
              variant="outline"
              style={{ marginTop: 12 }}
            />
          </View>
        )}
      </Card>
      
      {step !== 2 && (
        <Button 
          title="Clear Calibration Data" 
          onPress={handleClear} 
          variant="danger" 
          style={{ marginTop: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  card: {
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
    lineHeight: 22,
  },
  stepContainer: {
    marginTop: 10,
  },
  instruction: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 24,
    textAlign: 'center',
  },
  successText: {
    fontSize: 22,
    color: colors.success,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
});
