import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ProgressDots } from '../src/components/ProgressDots';
import { useDeviceMotion } from '../src/hooks/useDeviceMotion';
import { getCalibrationProfile } from '../src/storage/calibrationStore';
import { CalibrationProfile } from '../src/types/calibration';
import { MeasurementPoint, ScanMode } from '../src/types/scan';
import { applyCalibrationOffset } from '../src/core/calibrationEngine';
import { calculateSlopeFromAngles } from '../src/core/slopeEngine';
import { generateId } from '../src/utils/ids';
import { colors } from '../src/theme/colors';

export default function MeasurementScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const puttLengthMeters = parseFloat(params.puttLengthMeters as string) || 3.0;
  const scanMode = (params.scanMode as ScanMode) || '3-point';
  const stimpValue = parseFloat(params.stimpValue as string) || 10;
  
  const totalPoints = scanMode === '5-point' ? 5 : 3;

  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const [measurements, setMeasurements] = useState<MeasurementPoint[]>([]);
  const [calibrationProfile, setCalibrationProfile] = useState<CalibrationProfile | null>(null);
  
  const [status, setStatus] = useState<'waiting' | 'measuring' | 'done'>('waiting');
  const [progressMs, setProgressMs] = useState(0);
  
  const { currentSample, isStable, stabilityScore, triggerHapticFeedback } = useDeviceMotion(100);

  const measureTimerRef = useRef<NodeJS.Timeout | null>(null);
  const samplesRef = useRef<{pitch: number, roll: number}[]>([]);

  useEffect(() => {
    getCalibrationProfile().then(profile => setCalibrationProfile(profile));
  }, []);

  useEffect(() => {
    if (status === 'waiting' && isStable) {
      setStatus('measuring');
      setProgressMs(0);
      samplesRef.current = [];
      triggerHapticFeedback('start'); 

      measureTimerRef.current = setInterval(() => {
        setProgressMs(prev => {
          const next = prev + 100;
          if (next >= 2000) {
            finishMeasurement();
          }
          return next;
        });
      }, 100);
    } else if (status === 'measuring' && !isStable) {
      if (measureTimerRef.current) clearInterval(measureTimerRef.current);
      setStatus('waiting');
      setProgressMs(0);
      triggerHapticFeedback('error');
    }

    if (status === 'measuring' && currentSample) {
      samplesRef.current.push({ pitch: currentSample.pitchDegrees, roll: currentSample.rollDegrees });
    }

    return () => {
      if (measureTimerRef.current) clearInterval(measureTimerRef.current);
    };
  }, [isStable, status, currentSample]);

  const finishMeasurement = () => {
    if (measureTimerRef.current) clearInterval(measureTimerRef.current);
    setStatus('done');
    
    const avgPitch = samplesRef.current.reduce((sum, s) => sum + s.pitch, 0) / samplesRef.current.length;
    const avgRoll = samplesRef.current.reduce((sum, s) => sum + s.roll, 0) / samplesRef.current.length;

    const { correctedPitchDegrees, correctedRollDegrees } = applyCalibrationOffset({
      rawPitchDegrees: avgPitch,
      rawRollDegrees: avgRoll,
      profile: calibrationProfile
    });

    const { uphillSlopePercent, sideSlopePercent, totalSlopePercent } = calculateSlopeFromAngles({
      pitchDegrees: correctedPitchDegrees,
      rollDegrees: correctedRollDegrees
    });

    const newPoint: MeasurementPoint = {
      id: generateId(),
      pointIndex: currentPointIndex,
      totalPoints,
      relativePositionAlongLine: currentPointIndex / (totalPoints - 1),
      rawPitchDegrees: avgPitch,
      rawRollDegrees: avgRoll,
      correctedPitchDegrees,
      correctedRollDegrees,
      sideSlopePercent,
      uphillSlopePercent,
      totalSlopePercent,
      stabilityScore,
      skipped: false,
      timestamp: new Date().toISOString()
    };

    const newMeasurements = [...measurements, newPoint];
    setMeasurements(newMeasurements);
    
    if (currentPointIndex === totalPoints - 1) {
      triggerHapticFeedback('finish'); 
      navigateToResult(newMeasurements);
    } else {
      triggerHapticFeedback('done'); 
      setTimeout(() => {
        setCurrentPointIndex(prev => prev + 1);
        setStatus('waiting');
      }, 1000);
    }
  };

  const handleSkip = () => {
    if (measureTimerRef.current) clearInterval(measureTimerRef.current);
    
    const skippedPoint: MeasurementPoint = {
      id: generateId(),
      pointIndex: currentPointIndex,
      totalPoints,
      relativePositionAlongLine: currentPointIndex / (totalPoints - 1),
      rawPitchDegrees: 0,
      rawRollDegrees: 0,
      correctedPitchDegrees: 0,
      correctedRollDegrees: 0,
      sideSlopePercent: 0,
      uphillSlopePercent: 0,
      totalSlopePercent: 0,
      stabilityScore: 0,
      skipped: true,
      timestamp: new Date().toISOString()
    };

    const newMeasurements = [...measurements, skippedPoint];
    setMeasurements(newMeasurements);

    if (currentPointIndex === totalPoints - 1) {
      navigateToResult(newMeasurements);
    } else {
      setCurrentPointIndex(prev => prev + 1);
      setStatus('waiting');
    }
  };

  const navigateToResult = (finalMeasurements: MeasurementPoint[]) => {
    router.replace({
      pathname: '/result',
      params: {
        puttLengthMeters: puttLengthMeters.toString(),
        scanMode,
        stimpValue: stimpValue.toString(),
        measurementsJson: JSON.stringify(finalMeasurements)
      }
    });
  };

  const handleCancel = () => {
    Alert.alert('Cancel Scan', 'Are you sure you want to cancel the current scan?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: () => router.replace('/') }
    ]);
  };

  const simulateStable = () => {
    samplesRef.current = [{pitch: 1.5, roll: -0.5}];
    finishMeasurement();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.title}>Point {currentPointIndex + 1} of {totalPoints}</Text>
        <ProgressDots total={totalPoints} current={currentPointIndex} />
        
        <View style={styles.instructionBox}>
          <Text style={styles.instructionMain}>
            Place phone exactly on the straight line from ball to hole.
          </Text>
          <Text style={styles.instructionSub}>
            Screen UP. Top edge pointing at the hole.
          </Text>
        </View>

        <View style={[styles.statusBox, status === 'measuring' ? styles.measuringBox : (isStable ? styles.stableBox : styles.waitingBox)]}>
          <Text style={styles.statusText}>
            {status === 'waiting' && !isStable && 'Keep phone flat and still...'}
            {status === 'waiting' && isStable && 'Ready!'}
            {status === 'measuring' && `Measuring... ${(2 - progressMs / 1000).toFixed(1)}s`}
            {status === 'done' && 'Done!'}
          </Text>
          {status === 'measuring' && (
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${(progressMs / 2000) * 100}%` }]} />
            </View>
          )}
        </View>
      </Card>

      <View style={styles.actions}>
        {__DEV__ && (
          <Button title="[DEV] Simulate Stable Point" onPress={simulateStable} variant="outline" style={{marginBottom: 20}} />
        )}
        <View style={styles.buttonRow}>
          <Button title="Skip Point" onPress={handleSkip} variant="secondary" style={styles.flexBtn} />
          <Button title="Retry Point" onPress={() => setStatus('waiting')} variant="secondary" style={styles.flexBtn} />
        </View>
        <Button title="Cancel Scan" onPress={handleCancel} variant="danger" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  card: { marginTop: 20, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
  instructionBox: { marginVertical: 20, padding: 16, backgroundColor: colors.surfaceHighlight, borderRadius: 12 },
  instructionMain: { fontSize: 18, color: colors.text, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  instructionSub: { fontSize: 14, color: colors.warning, textAlign: 'center', fontWeight: 'bold' },
  statusBox: { width: '100%', padding: 20, borderRadius: 12, alignItems: 'center', marginTop: 10, borderWidth: 1 },
  waitingBox: { backgroundColor: colors.surface, borderColor: colors.surfaceHighlight },
  stableBox: { backgroundColor: colors.success + '20', borderColor: colors.success },
  measuringBox: { backgroundColor: colors.primary + '20', borderColor: colors.primary },
  statusText: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  progressBarBg: { width: '100%', height: 8, backgroundColor: colors.surfaceHighlight, borderRadius: 4, marginTop: 16, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: colors.primary },
  actions: { flex: 1, justifyContent: 'flex-end', marginBottom: 20 },
  buttonRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  flexBtn: { flex: 1 }
});
