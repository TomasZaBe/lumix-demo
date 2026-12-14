import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

interface ProgressBarProps {
  label: string;
  value: string;
  percent: number;
  color: string;
  labelColor?: string;
  height?: number;
}

export function ProgressBar({ label, value, percent, color, labelColor = colors.slate700, height = 8 }: ProgressBarProps) {
  const width = `${Math.max(0, Math.min(100, percent))}%` as const;
  return (
    <View>
      <View style={styles.row}>
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={[styles.track, { height, borderRadius: height / 2 }]}>
        <View style={[styles.fill, { width, backgroundColor: color, borderRadius: height / 2 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontSize: 12, fontWeight: '700' },
  value: { fontSize: 12, fontWeight: '700', color: colors.slate700, fontVariant: ['tabular-nums'] },
  track: { backgroundColor: colors.slate100, overflow: 'hidden' },
  fill: { height: '100%' },
});
