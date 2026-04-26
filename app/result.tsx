import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ConfidenceBadge } from '../src/components/ConfidenceBadge';
import { generatePuttRead } from '../src/core/greenReadEngine';
import { saveScan } from '../src/storage/scanStore';
import { getCalibrationProfile } from '../src/storage/calibrationStore';
import { MeasurementPoint, PuttScan, PuttReadResult, ScanMode } from '../src/types/scan';
import { generateId } from '../src/utils/ids';
import { colors } from '../src/theme/colors';

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [result, setResult] = useState<PuttReadResult | null>(null);

  const puttLengthMeters = parseFloat(params.puttLengthMeters as string);
  const scanMode = params.scanMode as ScanMode;
  const stimpValue = parseFloat(params.stimpValue as string);
  const measurements: MeasurementPoint[] = JSON.parse(params.measurementsJson as string);
  
  useEffect(() => {
    const processResult = async () => {
      const profile = await getCalibrationProfile();
      
      const readResult = generatePuttRead({
        puttLengthMeters,
        stimpValue,
        measurements,
        calibrationProfile: profile
      });

      setResult(readResult);

      const scan: PuttScan = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        puttLengthMeters,
        scanMode,
        greenSpeed: stimpValue === 8 ? 'slow' : (stimpValue === 12 ? 'fast' : 'medium'),
        stimpValue,
        measurements,
        result: readResult
      };

      await saveScan(scan);
    };

    processResult();
  }, []);

  if (!result) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{color: colors.text}}>Calculating read...</Text>
      </SafeAreaView>
    );
  }

  const isLongPuttWithStrongBreak = puttLengthMeters > 4 && Math.abs(result.averageSideSlopePercent) > 1.5;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Card style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Putt Read</Text>
            <ConfidenceBadge score={result.confidence} />
          </View>
          
          <View style={styles.aimBox}>
            <Text style={styles.aimLabel}>Aim Point</Text>
            <Text style={styles.aimValue}>
              {result.aimPointCm > 0 ? `${Math.round(result.aimPointCm)} cm` : 'Straight'}
            </Text>
            {result.aimPointCups > 0 && (
              <Text style={styles.aimSubValue}>
                ({result.aimPointCups.toFixed(1)} cups)
              </Text>
            )}
            <Text style={styles.breakDirection}>
              {result.breakDirection === 'mostly-straight' 
                ? 'Mostly Straight' 
                : result.breakDirection === 'left-to-right' ? 'Left to Right ↗️' : 'Right to Left ↖️'}
            </Text>
          </View>

          {isLongPuttWithStrongBreak && (
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                ⚠️ Long putt with strong break. The straight-line measurement is an approximation.
              </Text>
            </View>
          )}

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total Slope</Text>
              <Text style={styles.statValue}>{result.totalSlopePercent.toFixed(1)}%</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Side Slope</Text>
              <Text style={styles.statValue}>{Math.abs(result.averageSideSlopePercent).toFixed(1)}%</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Uphill/Downhill</Text>
              <Text style={[styles.statValue, { color: result.averageUphillSlopePercent > 0 ? colors.success : colors.danger }]}>
                {result.averageUphillSlopePercent > 0 ? '+' : ''}{result.averageUphillSlopePercent.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Distance</Text>
              <Text style={styles.statValue}>{puttLengthMeters}m</Text>
            </View>
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerText}>
              Training aid only. Always follow local rules and tournament regulations.
            </Text>
          </View>
        </Card>

        <View style={styles.actions}>
          <Button title="Done" onPress={() => router.replace('/')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  card: { marginTop: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  aimBox: { backgroundColor: colors.surfaceHighlight, padding: 24, borderRadius: 16, alignItems: 'center', marginBottom: 20 },
  aimLabel: { color: colors.textSecondary, fontSize: 16, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  aimValue: { color: colors.primary, fontSize: 48, fontWeight: '900' },
  aimSubValue: { color: colors.text, fontSize: 18, marginTop: 4 },
  breakDirection: { color: colors.text, fontSize: 20, fontWeight: 'bold', marginTop: 16 },
  warningBox: { backgroundColor: colors.warning + '20', padding: 12, borderRadius: 8, borderColor: colors.warning, borderWidth: 1, marginBottom: 20 },
  warningText: { color: colors.warning, fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  statItem: { flex: 1, minWidth: '45%', backgroundColor: colors.background, padding: 16, borderRadius: 12, alignItems: 'center' },
  statLabel: { color: colors.textSecondary, fontSize: 12, textTransform: 'uppercase', marginBottom: 4 },
  statValue: { color: colors.text, fontSize: 20, fontWeight: 'bold' },
  disclaimerBox: { marginTop: 10, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.surfaceHighlight },
  disclaimerText: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
  actions: { marginTop: 20, marginHorizontal: 20, marginBottom: 40 }
});
