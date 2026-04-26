import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Button } from '../src/components/Button';
import { Card } from '../src/components/Card';
import { ConfidenceBadge } from '../src/components/ConfidenceBadge';
import { getScans, deleteScan, clearScans } from '../src/storage/scanStore';
import { PuttScan } from '../src/types/scan';
import { colors } from '../src/theme/colors';

export default function HistoryScreen() {
  const router = useRouter();
  const [scans, setScans] = useState<PuttScan[]>([]);

  const loadScans = async () => {
    const loadedScans = await getScans();
    loadedScans.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setScans(loadedScans);
  };

  useFocusEffect(
    useCallback(() => {
      loadScans();
    }, [])
  );

  const handleOpenScan = (scan: PuttScan) => {
    router.push({
      pathname: '/result',
      params: {
        puttLengthMeters: scan.puttLengthMeters.toString(),
        scanMode: scan.scanMode,
        stimpValue: scan.stimpValue.toString(),
        measurementsJson: JSON.stringify(scan.measurements)
      }
    });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Scan', 'Are you sure you want to delete this scan?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          await deleteScan(id);
          loadScans();
      }}
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('Clear History', 'Delete all saved scans?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: async () => {
          await clearScans();
          loadScans();
      }}
    ]);
  };

  const renderItem = ({ item }: { item: PuttScan }) => {
    const date = new Date(item.createdAt);
    const dateStr = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    
    return (
      <TouchableOpacity onPress={() => handleOpenScan(item)} onLongPress={() => handleDelete(item.id)}>
        <Card style={styles.scanCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.dateText}>{dateStr}</Text>
            <ConfidenceBadge score={item.result.confidence} />
          </View>
          
          <View style={styles.detailsRow}>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Length</Text>
              <Text style={styles.detailValue}>{item.puttLengthMeters}m</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Aim</Text>
              <Text style={styles.detailValue}>
                {item.result.aimPointCm > 0 ? `${Math.round(item.result.aimPointCm)}cm` : 'Straight'}
              </Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Break</Text>
              <Text style={styles.detailValue}>
                {item.result.breakDirection === 'mostly-straight' ? '-' : (item.result.breakDirection === 'right-to-left' ? 'L' : 'R')}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Scan History</Text>
      
      {scans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No saved scans found.</Text>
        </View>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {scans.length > 0 && (
        <Button title="Clear All" onPress={handleClearAll} variant="danger" style={{marginTop: 10}} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: colors.text, marginBottom: 20, marginTop: 10 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: colors.textSecondary, fontSize: 18 },
  scanCard: { marginBottom: 12, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  dateText: { color: colors.textSecondary, fontSize: 14, fontWeight: 'bold' },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailBox: { alignItems: 'center', flex: 1 },
  detailLabel: { color: colors.textSecondary, fontSize: 12, textTransform: 'uppercase', marginBottom: 4 },
  detailValue: { color: colors.text, fontSize: 18, fontWeight: 'bold' }
});
