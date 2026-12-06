import React, { useId, useState } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ChevronDown } from 'lucide-react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Card, HStack, Pressable, Text, VStack } from '@shared/ui';

interface ScoreBarChartProps {
  entries: LeaderboardEntry[];
  selectorLabel?: string;
  onPressSelector?: () => void;
  testID?: string;
}

const MAX_BARS = 7;
const BAR_MAX_HEIGHT = 128;
const BAR_MIN_HEIGHT = 26;

function shortBarLabel(entry: LeaderboardEntry): string {
  const firstToken = entry.displayName.trim().split(/\s+/)[0] ?? `#${entry.rank}`;
  return firstToken.length > 5 ? `${firstToken.slice(0, 4)}.` : firstToken;
}

/**
 * Interactive dark vertical bar chart with periwinkle gradient highlight and
 * crisp floating callout pill above the selected bar.
 */
export function ScoreBarChart({
  entries,
  selectorLabel,
  onPressSelector,
  testID = 'score-bar-chart',
}: ScoreBarChartProps) {
  const palette = useAppPalette();
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `bar-grad-${rawId}`;
  const visible = entries.slice(0, MAX_BARS);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (visible.length === 0) {
    return null;
  }

  const safeIndex = Math.min(selectedIndex, visible.length - 1);
  const activeEntry = visible[safeIndex]!;
  const peak = Math.max(...visible.map((e) => Math.max(e.maxPoints, e.pointsEarned)), 1);

  return (
    <Card variant="elevated" size="lg" className="gap-5" testID={testID}>
      <HStack className="items-center justify-between gap-3">
        <VStack className="flex-1">
          <Text
            className="text-[32px] leading-9 font-normal text-typography-950 tracking-tight"
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {activeEntry.pointsEarned}/{activeEntry.maxPoints}
            <Text size="md" muted>
              {' '}xal
            </Text>
          </Text>
          <Text size="xs" muted numberOfLines={1} className="mt-0.5">
            #{activeEntry.rank} · {activeEntry.displayName} ({activeEntry.correctAnswers}/
            {activeEntry.totalQuestions} düzgün)
          </Text>
        </VStack>

        {selectorLabel && onPressSelector ? (
          <Pressable
            testID="chart-campaign-selector"
            accessibilityRole="button"
            accessibilityLabel={`Kampaniya: ${selectorLabel}`}
            onPress={onPressSelector}
            className="flex-row items-center gap-1.5 rounded-full bg-background-100 border border-outline-100 px-3.5 py-2 active:opacity-75 max-w-[155px]"
          >
            <Text size="xs" semibold className="text-typography-900" numberOfLines={1}>
              {selectorLabel}
            </Text>
            <ChevronDown size={14} color={palette.textSecondary} />
          </Pressable>
        ) : null}
      </HStack>

      <HStack space="xs" className="items-end justify-between pt-8">
        {visible.map((entry, idx) => {
          const isActive = idx === safeIndex;
          const ratio = Math.max(0.15, Math.min(1, entry.pointsEarned / peak));
          const barHeight = Math.round(
            BAR_MIN_HEIGHT + ratio * (BAR_MAX_HEIGHT - BAR_MIN_HEIGHT),
          );

          return (
            <Pressable
              key={`${entry.rank}-${entry.completedAtUtc}`}
              testID={`chart-bar-${idx}`}
              accessibilityRole="button"
              accessibilityLabel={`${entry.displayName}: ${entry.pointsEarned} xal`}
              accessibilityState={{ selected: isActive }}
              onPress={() => setSelectedIndex(idx)}
              className="flex-1 items-center gap-2"
            >
              <Box className="w-full items-center justify-end" style={{ height: BAR_MAX_HEIGHT + 30 }}>
                {isActive ? (
                  <Box
                    testID="chart-active-tooltip"
                    className="mb-2 px-2 py-1 rounded-[9px] bg-primary-600"
                  >
                    <Text
                      size="2xs"
                      bold
                      className="text-typography-0"
                      style={{ fontVariant: ['tabular-nums'] }}
                      numberOfLines={1}
                    >
                      {entry.pointsEarned} xal
                    </Text>
                  </Box>
                ) : null}

                <Box
                  className="w-full max-w-[36px] rounded-[11px] overflow-hidden"
                  style={{
                    height: barHeight,
                    backgroundColor: isActive ? palette.accent : palette.surfaceElevated,
                  }}
                >
                  {isActive ? (
                    <Svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 40 120"
                      preserveAspectRatio="none"
                      style={StyleSheet.absoluteFill}
                    >
                      <Defs>
                        <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0%" stopColor={palette.accentLight} />
                          <Stop offset="100%" stopColor={palette.accent} />
                        </LinearGradient>
                      </Defs>
                      <Rect x="0" y="0" width="40" height="120" fill={`url(#${gradId})`} />
                    </Svg>
                  ) : null}
                </Box>
              </Box>

              <Text
                size="2xs"
                semibold={isActive}
                className={isActive ? 'text-typography-950' : 'text-typography-500'}
                numberOfLines={1}
              >
                {shortBarLabel(entry)}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </Card>
  );
}
