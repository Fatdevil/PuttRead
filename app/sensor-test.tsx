import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDeviceMotion } from '../src/hooks/useDeviceMotion';
import { degreesToSlopePercent } from '../src/core/slopeEngine';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { colors } from '../src/theme/colors';

export default function SensorTestScreen() {
  const router = useRouter();
  const { currentSample, isStable, stabilityScore, error, triggerHapticFeedback } = useDeviceMotion(100);

  return (
    <SafeAreaView style={styles.container}>
      <Card style={styles.card}>
        <Text style={styles.title}>Sensor Spike</Text>
        
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : currentSample ? (
          <View>
            <View style={styles.dataRow}>
              <Text style={styles.label}>Pitch:</Text>
              <Text style={styles.value}>{currentSample.pitchDegrees.toFixed(2)}°</Text>
            </View>
            <View style={styles.dataRow}>
              <Text style={styles.label}>Roll:</Text>
              <Text style={styles.value}>{currentSample.rollDegrees.toFixed(2)}°</Text>
            </View>
            
            <View style={styles.dataRow}>
              <Text style={styles.label}>Uphill Slope:</Text>
              <Text style={styles.value}>{degreesToSlopePercent(currentSample.pitchDegrees).toFixed(2)}%</Text>
            </View>
            <View style={styles.dataRow}>
              <Text style={styles.label}>Side Slope:</Text>
              <Text style={styles.value}>{degreesToSlopePercent(currentSample.rollDegrees).toFixed(2)}%</Text>
            </View>

            <View style={[styles.statusBox, isStable ? styles.stableBox : styles.unstableBox]}>
              <Text style={styles.statusText}>
                {isStable ? 'STABLE' : 'MOVING'}
              </Text>
              <Text style={styles.scoreText}>Score: {stabilityScore}</Text>
            </View>

            <View style={styles.hapticContainer}>
              <Text style={styles.label}>Test Haptics:</Text>
              <View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
                 <Button title="Start (1)" onPress={() => triggerHapticFeedback('start')} style={{flex: 1}} />
                 <Button title="Done (2)" onPress={() => triggerHapticFeedback('done')} style={{flex: 1}} />
              </View>
            </View>
          </View>
        ) : (
          <Text style={styles.loadingText}>Waiting for sensor data...</Text>
        )}
      </Card>
      
      <Button 
        title="Go Back" 
        onPress={() => router.back()} 
        style={{ marginHorizontal: 20, marginTop: 20 }}
      />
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
    marginBottom: 24,
  },
  errorText: {
    color: colors.danger,
    fontSize: 16,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  value: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  statusBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  stableBox: {
    backgroundColor: colors.success + '20',
    borderWidth: 1,
    borderColor: colors.success,
  },
  unstableBox: {
    backgroundColor: colors.warning + '20',
    borderWidth: 1,
    borderColor: colors.warning,
  },
  statusText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  scoreText: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  hapticContainer: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
    paddingTop: 20,
  }
});
