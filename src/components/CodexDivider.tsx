import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '@/constants/theme';

interface Props {
  label?:  string;
  color?:  string;
  margin?: number;
}

export function CodexDivider({ label, color = Colors.bronzeLight, margin = Spacing[4] }: Props) {
  if (!label) {
    return (
      <View style={[styles.line, { marginVertical: margin, backgroundColor: color + '40' }]} />
    );
  }

  return (
    <View style={[styles.labelRow, { marginVertical: margin }]}>
      <View style={[styles.line, { flex: 1, backgroundColor: color + '40' }]} />
      <Text style={[styles.label, { color }]}>  {label}  </Text>
      <View style={[styles.line, { flex: 1, backgroundColor: color + '40' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    height:          1,
    backgroundColor: Colors.bronzeLight + '40',
  },
  labelRow: {
    flexDirection:  'row',
    alignItems:     'center',
  },
  label: {
    fontSize:      10,
    letterSpacing: Typography.tracking.wider,
    fontFamily:    Typography.family.serif,
    color:         Colors.bronzeLight,
  },
});
