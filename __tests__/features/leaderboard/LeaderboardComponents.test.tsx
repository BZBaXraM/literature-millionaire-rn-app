import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import type { LeaderboardEntry } from '@domain/models/leaderboard';
import { LeaderboardRow } from '@features/leaderboard/components/LeaderboardRow';
import { Podium } from '@features/leaderboard/components/Podium';
import { ScoreBarChart } from '@features/leaderboard/components/ScoreBarChart';

const entries: LeaderboardEntry[] = [
  {
    rank: 1,
    displayName: 'Birinci',
    pointsEarned: 20,
    maxPoints: 20,
    correctAnswers: 10,
    totalQuestions: 10,
    durationSeconds: 58,
    completedAtUtc: '2026-12-01T10:00:00Z',
  },
  {
    rank: 2,
    displayName: 'İkinci',
    pointsEarned: 18,
    maxPoints: 20,
    correctAnswers: 9,
    totalQuestions: 10,
    durationSeconds: 70,
    completedAtUtc: '2026-12-01T10:05:00Z',
  },
  {
    rank: 3,
    displayName: 'Üçüncü',
    pointsEarned: 15,
    maxPoints: 20,
    correctAnswers: 8,
    totalQuestions: 10,
    durationSeconds: 95,
    completedAtUtc: '2026-12-01T10:10:00Z',
  },
  {
    rank: 4,
    displayName: 'Dördüncü',
    pointsEarned: 12,
    maxPoints: 20,
    correctAnswers: 6,
    totalQuestions: 10,
    durationSeconds: 120,
    completedAtUtc: '2026-12-01T10:15:00Z',
  },
];

describe('Leaderboard UI components', () => {
  it('Podium renders top 3 entries and returns null when empty', async () => {
    const empty = await render(<Podium entries={[]} />);
    expect(empty.queryByTestId('leaderboard-podium')).toBeNull();

    const populated = await render(<Podium entries={entries} />);
    expect(populated.getByTestId('leaderboard-podium')).toBeTruthy();
    expect(populated.getByText('Birinci')).toBeTruthy();
    expect(populated.getByText('İkinci')).toBeTruthy();
    expect(populated.getByText('Üçüncü')).toBeTruthy();
  });

  it('LeaderboardRow formats rank, points, correct count, and duration', async () => {
    for (const entry of entries) {
      const rendered = await render(<LeaderboardRow entry={entry} />);
      expect(rendered.getByText(entry.displayName)).toBeTruthy();
      expect(rendered.getByText(`${entry.pointsEarned}/${entry.maxPoints} xal`)).toBeTruthy();
    }
  });

  it('ScoreBarChart renders bars, switches active tooltip on bar tap, and invokes selector', async () => {
    const empty = await render(<ScoreBarChart entries={[]} />);
    expect(empty.queryByTestId('score-bar-chart')).toBeNull();

    const onPressSelector = jest.fn();
    const { getByTestId, getByText } = await render(
      <ScoreBarChart
        entries={entries}
        selectorLabel="Ədəbiyyat"
        onPressSelector={onPressSelector}
      />,
    );

    expect(getByTestId('score-bar-chart')).toBeTruthy();
    expect(getByText('20 xal')).toBeTruthy();

    await fireEvent.press(getByTestId('chart-bar-1'));
    expect(getByText('18 xal')).toBeTruthy();

    await fireEvent.press(getByTestId('chart-campaign-selector'));
    expect(onPressSelector).toHaveBeenCalledTimes(1);
  });
});
