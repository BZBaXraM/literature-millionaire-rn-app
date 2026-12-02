import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@shared/theme/tokens';

interface ScoreRingProps {
  correct: number;
  total: number;
  passed: boolean;
}

export function ScoreRing({ correct, total, passed }: ScoreRingProps) {
  const size = 152;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.max(0, Math.min(1, correct / total)) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <View style={styles.wrap} testID="score-ring">
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={passed ? colors.sun : colors.brandSoft}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.scoreMain}>
          {correct}
          <Text style={styles.scoreTotal}> / {total}</Text>
        </Text>
        <Text style={styles.label}>DÜZGÜN CAVAB</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 152,
    height: 152,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  svg: {
    position: 'absolute',
  },
  center: {
    alignItems: 'center',
  },
  scoreMain: {
    color: colors.fg,
    fontSize: 36,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  scoreTotal: {
    color: colors.fg3,
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    color: colors.fg3,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 2,
  },
});
