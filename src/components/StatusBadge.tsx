import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

type StatusBadgeProps = {
  status: 'good' | 'warning' | 'error' | 'neutral';
  label: string;
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const getColor = () => {
    switch (status) {
      case 'good': return colors.success;
      case 'warning': return colors.warning;
      case 'error': return colors.danger;
      case 'neutral': return colors.textSecondary;
    }
  };

  return (
    <View style={[styles.container, { borderColor: getColor() }]}>
      <View style={[styles.dot, { backgroundColor: getColor() }]} />
      <Text style={[styles.label, { color: getColor() }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
