import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

type ProgressDotsProps = {
  total: number;
  current: number; 
};

export function ProgressDots({ total, current }: ProgressDotsProps) {
  const dots = Array.from({ length: total });

  return (
    <View style={styles.container}>
      {dots.map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            index === current ? styles.activeDot : styles.inactiveDot,
            index < current ? styles.completedDot : null
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: colors.primary,
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  completedDot: {
    backgroundColor: colors.primaryDim,
  },
  inactiveDot: {
    backgroundColor: colors.surfaceHighlight,
  },
});
