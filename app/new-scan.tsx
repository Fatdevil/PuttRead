import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ScanMode, GreenSpeed } from '../src/types/scan';
import { getCalibrationProfile } from '../src/storage/calibrationStore';
import { colors } from '../src/theme/colors';

export default function NewScanScreen() {
  const router = useRouter();
  
  const [lengthInput, setLengthInput] = useState('3.0');
  const [scanMode, setScanMode] = useState<ScanMode>('3-point');
  const [greenSpeed, setGreenSpeed] = useState<GreenSpeed>('medium');
  const [hasCalibration, setHasCalibration] = useState(true);

  useEffect(() => {
    const checkCal = async () => {
      const profile = await getCalibrationProfile();
      if (!profile) setHasCalibration(false);
    };
    checkCal();
  }, []);

  const handleStartScan = () => {
    const length = parseFloat(lengthInput.replace(',', '.'));
    
    if (isNaN(length) || length < 0.5 || length > 30) {
      Alert.alert('Invalid putt length', 'Enter a value between 0.5 and 30 meters.');
      return;
    }

    if (!hasCalibration) {
      Alert.alert(
        'Calibration missing',
        'You can continue, but accuracy may be lower. Consider calibrating your device first.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue Anyway', onPress: () => navigateToScan(length) }
        ]
      );
      return;
    }

    navigateToScan(length);
  };

  const navigateToScan = (length: number) => {
    let stimp = 10;
    if (greenSpeed === 'slow') stimp = 8;
    if (greenSpeed === 'fast') stimp = 12;

    router.push({
      pathname: '/measurement',
      params: {
        puttLengthMeters: length.toString(),
        scanMode,
        stimpValue: stimp.toString()
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Card style={styles.card}>
          <Text style={styles.label}>Putt Length (meters)</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={lengthInput}
            onChangeText={setLengthInput}
            placeholder="e.g. 4.5"
            placeholderTextColor={colors.surfaceHighlight}
          />

          <Text style={[styles.label, { marginTop: 24 }]}>Scan Mode</Text>
          <View style={styles.buttonRow}>
            <Button 
              title="3-Point" 
              variant={scanMode === '3-point' ? 'primary' : 'secondary'}
              onPress={() => setScanMode('3-point')}
              style={styles.flexBtn}
            />
            <Button 
              title="5-Point" 
              variant={scanMode === '5-point' ? 'primary' : 'secondary'}
              onPress={() => setScanMode('5-point')}
              style={styles.flexBtn}
            />
          </View>

          <Text style={[styles.label, { marginTop: 24 }]}>Green Speed</Text>
          <View style={styles.buttonRow}>
            <Button 
              title="Slow" 
              variant={greenSpeed === 'slow' ? 'primary' : 'secondary'}
              onPress={() => setGreenSpeed('slow')}
              style={styles.flexBtn3}
              textStyle={styles.smallText}
            />
            <Button 
              title="Med" 
              variant={greenSpeed === 'medium' ? 'primary' : 'secondary'}
              onPress={() => setGreenSpeed('medium')}
              style={styles.flexBtn3}
              textStyle={styles.smallText}
            />
            <Button 
              title="Fast" 
              variant={greenSpeed === 'fast' ? 'primary' : 'secondary'}
              onPress={() => setGreenSpeed('fast')}
              style={styles.flexBtn3}
              textStyle={styles.smallText}
            />
          </View>
        </Card>

        <View style={styles.actionContainer}>
          <Button 
            title="Start Scan" 
            onPress={handleStartScan} 
            style={styles.startButton} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 32,
    fontWeight: 'bold',
    padding: 16,
    borderRadius: 8,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: colors.surfaceHighlight,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  flexBtn: {
    flex: 1,
  },
  flexBtn3: {
    flex: 1,
    paddingHorizontal: 8,
  },
  smallText: {
    fontSize: 14,
  },
  actionContainer: {
    padding: 20,
    marginTop: 20,
  },
  startButton: {
    paddingVertical: 20,
  },
});
