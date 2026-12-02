import React from 'react';
import { Image } from 'react-native';
import { StyledView } from '@shared/ui';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const BRAND_MARK_SOURCE = require('../../../assets/brand-mark.png') as number;

export type BrandMarkSize = 'sm' | 'md' | 'lg';

interface BrandMarkProps {
  size?: BrandMarkSize;
  framed?: boolean;
  testID?: string;
}

const SIZE_MAP: Record<BrandMarkSize, { box: string; img: number }> = {
  sm: { box: 'w-9 h-9 rounded-xl', img: 22 },
  md: { box: 'w-12 h-12 rounded-2xl', img: 30 },
  lg: { box: 'w-16 h-16 rounded-3xl', img: 42 },
};

export function BrandMark({ size = 'md', framed = true, testID = 'brand-mark' }: BrandMarkProps) {
  const cfg = SIZE_MAP[size];

  if (!framed) {
    return (
      <Image
        testID={testID}
        source={BRAND_MARK_SOURCE}
        accessibilityLabel="Kitabxana 2.0"
        style={{ width: cfg.img, height: cfg.img }}
        resizeMode="contain"
      />
    );
  }

  return (
    <StyledView
      testID={testID}
      className={`${cfg.box} bg-primary-50 border border-primary-200 items-center justify-center`}
    >
      <Image
        source={BRAND_MARK_SOURCE}
        accessibilityLabel="Kitabxana 2.0"
        style={{ width: cfg.img, height: cfg.img }}
        resizeMode="contain"
      />
    </StyledView>
  );
}
