import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Typography, Spacing, Radii, Duration } from '@/constants/theme';
import { type Progression, xpProgress, xpToNext, xpForLevel } from '@/api/pik';

interface Props {
  progression: Progression;
  showLabels?: boolean;
  height?:     number;
}

export function XPBar({ progression, showLabels = true, height = 6 }: Props) {
  const progress   = xpProgress(progression);
  const toNext     = xpToNext(progression);
  const levelTotal = xpForLevel(progression.fate_level) - xpForLevel(progression.fate_level - 1);

  const animated = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animated, {
      toValue:         progress,
      duration:        Duration.ceremonial,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const barWidth = animated.interpolate({
    inputRange:  [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      {showLabels && (
        <View style={styles.labelRow}>
          <Text style={styles.levelLabel}>
            FATE LEVEL <Text style={styles.levelNum}>{progression.fate_level}</Text>
          </Text>
          <Text style={styles.xpLabel}>
            {(progression.total_xp).toLocaleString()} XP
            <Text style={styles.xpDim}>  ·  {toNext.toLocaleString()} to next</Text>
          </Text>
        </View>
      )}

      {/* Track */}
      <View style={[styles.track, { height }]}>
        {/* Fill */}
        <Animated.View style={[styles.fill, { width: barWidth, height }]}>
          {/* Shimmer highlight */}
          <View style={styles.fillHighlight} />
        </Animated.View>

        {/* Glow overlay */}
        <Animated.View
          style={[
            styles.glow,
            { height: height + 6 },
            { width: barWidth },
          ]}
        />
      </View>

      {!showLabels && (
        <View style={styles.miniLabel}>
          <Text style={styles.miniLevelText}>LVL {progression.fate_level}</Text>
          <Text style={styles.miniXPText}>{Math.round(progress * 100)}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing[2],
  },
  labelRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'baseline',
  },
  levelLabel: {
    fontSize:      11,
    letterSpacing: Typography.tracking.wider,
    color:         Colors.textDim,
    fontWeight:    '500',
  },
  levelNum: {
    color:      Colors.ember,
    fontWeight: '700',
  },
  xpLabel: {
    fontSize:  11,
    color:     Colors.textSecondary,
    fontWeight:'400',
  },
  xpDim: {
    color: Colors.textDim,
  },
  track: {
    backgroundColor: Colors.surfaceInset,
    borderRadius:    Radii.full,
    overflow:        'hidden',
    borderWidth:     1,
    borderColor:     Colors.bronzeDim,
    position:        'relative',
  },
  fill: {
    backgroundColor: Colors.ember,
    borderRadius:    Radii.full,
    position:        'absolute',
    left:            0,
    top:             0,
  },
  fillHighlight: {
    position:        'absolute',
    top:             0,
    left:            0,
    right:           0,
    height:          '50%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius:    Radii.full,
  },
  glow: {
    position:        'absolute',
    left:            0,
    top:             -3,
    backgroundColor: Colors.ember + '30',
    borderRadius:    Radii.full,
  },
  miniLabel: {
    flexDirection:  'row',
    justifyContent: 'space-between',
  },
  miniLevelText: {
    fontSize:      9,
    letterSpacing: 1.5,
    color:         Colors.textDim,
  },
  miniXPText: {
    fontSize: 9,
    color:    Colors.ember,
  },
});
