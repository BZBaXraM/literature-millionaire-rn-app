import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Center, Text } from '@shared/ui';

interface ScoreRingProps {
  correct: number;
  total: number;
  passed: boolean;
}

export function ScoreRing({ correct, total, passed }: ScoreRingProps) {
  const palette = useAppPalette();
  const size = 156;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.max(0, Math.min(1, correct / total)) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <Center
      style={{ width: size, height: size, alignSelf: 'center' }}
      testID="score-ring"
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={passed ? palette.success : palette.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Box className="items-center">
        <Text
          className="text-typography-950 text-4xl font-extrabold"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {correct}
          <Text className="text-typography-400 text-lg font-bold"> / {total}</Text>
        </Text>
        <Text size="2xs" bold className="uppercase tracking-widest text-typography-400 mt-0.5">
          DÜZGÜN CAVAB
        </Text>
      </Box>
    </Center>
  );
}
