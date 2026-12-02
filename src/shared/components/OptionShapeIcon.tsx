import React from 'react';
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';
import type { AnswerOption } from '@domain/models/game';
import { colors } from '../theme/tokens';

interface OptionShapeIconProps {
  option: AnswerOption;
  size?: number;
  color?: string;
}

export function OptionShapeIcon({
  option,
  size = 16,
  color = colors.white,
}: OptionShapeIconProps) {
  switch (option) {
    case 'A':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,3 22,20 2,20" fill={color} />
        </Svg>
      );
    case 'B':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,2 22,12 12,22 2,12" fill={color} />
        </Svg>
      );
    case 'C':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" fill={color} />
        </Svg>
      );
    case 'D':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="4" width="16" height="16" rx="2.5" fill={color} />
        </Svg>
      );
  }
}
