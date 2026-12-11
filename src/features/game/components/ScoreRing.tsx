import React from 'react';
import Svg, { Circle } from 'react-native-svg';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Center, Text } from '@shared/ui';

interface ScoreRingProps {
  correct: number;
  total: number;
  passed: boolean;
  onAura?: boolean;
}

export function ScoreRing({ correct, total, passed, onAura = false }: ScoreRingProps) {
  const palette = useAppPalette();
  const size = 152;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.max(0, Math.min(1, correct / total)) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  const trackColor = onAura ? 'rgba(255,255,255,0.16)' : palette.border;
  const activeColor = onAura
    ? passed
      ? palette.success
      : '#E3C77E'
    : passed
      ? palette.success
      : palette.accent;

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
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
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
          className={onAura ? 'text-4xl font-normal' : 'text-typography-950 text-4xl font-normal'}
          style={[
            { fontVariant: ['tabular-nums'] },
            onAura ? { color: '#FFFFFF' } : undefined,
          ]}
        >
          {correct}
          <Text
            className={onAura ? 'text-lg font-normal' : 'text-typography-500 text-lg font-normal'}
            style={onAura ? { color: 'rgba(255,255,255,0.72)' } : undefined}
          >
            {' '}/ {total}
          </Text>
        </Text>
        <Text
          size="2xs"
          semibold
          className={onAura ? 'uppercase tracking-widest mt-1' : 'uppercase tracking-widest text-typography-500 mt-1'}
          style={onAura ? { color: 'rgba(255,255,255,0.82)' } : undefined}
        >
          DÜZGÜN CAVAB
        </Text>
      </Box>
    </Center>
  );
}
