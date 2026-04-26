import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { StatusBadge } from '../src/components/StatusBadge';
import { getCalibrationProfile } from '../src/storage/calibrationStore';
import { getCalibrationStatus } from '../src/core/calibrationEngine';
import { getScans } from '../src/storage/scanStore';
import { colors } from '../src/theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  const [calStatus, setCalStatus] = useState<ReturnType<typeof getCalibrationStatus> | null>(null);
  const [scanCount, setScanCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const profile = await getCalibrationProfile();
        setCalStatus(getCalibrationStatus(profile));
        
        const scans = await getScans();
        setScanCount(scans.length);
      };
      loadData();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>PuttRead</Text>
        <Text style={styles.tagline}>Measure the slope. Read the break.</Text>
      </View>

      <Card style={styles.statusCard}>
        <Text style={styles.cardTitle}>System Status</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Calibration:</Text>
          {calStatus ? (
            <StatusBadge 
              status={calStatus.status === 'not_calibrated' ? 'error' : calStatus.status === 'good' ? 'good' : 'warning'} 
              label={calStatus.label} 
            />
          ) : (
            <Text style={{color: colors.textSecondary}}>Loading...</Text>
          )}
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Saved Scans:</Text>
          <Text style={styles.statusValue}>{scanCount}</Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button 
          title="New Putt Scan" 
          onPress={() => router.push('/new-scan')} 
          style={styles.mainButton} 
        />
        <Button 
          title="Calibration" 
          onPress={() => router.push('/calibration')} 
          variant="secondary" 
        />
        <Button 
          title="Scan History (Coming Soon)" 
          onPress={() => {}} 
          variant="outline"
          disabled
        />
        <Button 
          title="Sensor Spike (Test)" 
          onPress={() => router.push('/sensor-test')} 
          variant="outline"
          style={{ borderColor: colors.warning }}
          textStyle={{ color: colors.warning }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  header: {
    marginTop: 60,
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 18,
    color: colors.primary,
    marginTop: 8,
  },
  statusCard: {
    marginBottom: 40,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  statusValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  actions: {
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  mainButton: {
    paddingVertical: 20,
    marginBottom: 16,
  },
});
