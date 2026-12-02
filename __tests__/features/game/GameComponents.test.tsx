import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { GameStageHeader } from '@features/game/components/GameStageHeader';
import { ScoreRing } from '@features/game/components/ScoreRing';
import { SessionExpiredView } from '@features/game/components/SessionExpiredView';
import { TopFivePreview } from '@features/game/components/TopFivePreview';

describe('Game UI components', () => {
  it('GameStageHeader shows question counter, remaining seconds, and handles quit tap', async () => {
    const onRequestQuit = jest.fn();
    const { getByText, getByTestId } = await render(
      <GameStageHeader
        quizTitle="Ədəbiyyat Dünyası"
        questionNumber={3}
        totalQuestions={10}
        remainingSeconds={4}
        progress={0.4}
        isUrgent
        onRequestQuit={onRequestQuit}
      />,
    );

    expect(getByText('Sual 3 / 10')).toBeTruthy();
    expect(getByText('4 san.')).toBeTruthy();
    await fireEvent.press(getByTestId('quit-game-btn'));
    expect(onRequestQuit).toHaveBeenCalledTimes(1);
  });

  it('ScoreRing renders correct/total ratio for passed and failed states', async () => {
    const passed = await render(<ScoreRing correct={8} total={10} passed />);
    expect(passed.getByTestId('score-ring')).toBeTruthy();

    const failed = await render(<ScoreRing correct={3} total={10} passed={false} />);
    expect(failed.getByText('DÜZGÜN CAVAB')).toBeTruthy();
  });

  it('SessionExpiredView renders message and invokes navigation callbacks', async () => {
    const onGoHome = jest.fn();
    const onRetryCategory = jest.fn();

    const { getByText } = await render(
      <SessionExpiredView
        message="Oyun sessiyasının vaxtı bitib."
        onGoHome={onGoHome}
        onRetryCategory={onRetryCategory}
      />,
    );

    expect(getByText('Oyun sessiyasının vaxtı bitib.')).toBeTruthy();
    await fireEvent.press(getByText('Yenidən başla'));
    expect(onRetryCategory).toHaveBeenCalledTimes(1);
    await fireEvent.press(getByText('Ana səhifə'));
    expect(onGoHome).toHaveBeenCalledTimes(1);
  });

  it('TopFivePreview renders loading, error, empty, and entries states', async () => {
    const onRetry = jest.fn();
    const loading = await render(
      <TopFivePreview data={undefined} isLoading isError={false} onRetry={onRetry} />,
    );
    expect(loading.getByText('Lider cədvəli yüklənir…')).toBeTruthy();

    const errorView = await render(
      <TopFivePreview data={undefined} isLoading={false} isError onRetry={onRetry} />,
    );
    await fireEvent.press(errorView.getByText('Yenidən yoxla'));
    expect(onRetry).toHaveBeenCalledTimes(1);

    const emptyView = await render(
      <TopFivePreview
        data={{
          campaignId: 1,
          generatedAtUtc: '2026-12-01T12:00:00Z',
          quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
          entries: [],
        }}
        isLoading={false}
        isError={false}
        onRetry={onRetry}
      />,
    );
    expect(emptyView.getByText('Hələ tamamlanmış nəticə yoxdur')).toBeTruthy();

    const populated = await render(
      <TopFivePreview
        data={{
          campaignId: 1,
          generatedAtUtc: '2026-12-01T12:00:00Z',
          quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
          entries: [
            {
              rank: 1,
              displayName: 'Kamran Həsənov',
              pointsEarned: 19,
              maxPoints: 20,
              correctAnswers: 9,
              totalQuestions: 10,
              durationSeconds: 65,
              completedAtUtc: '2026-12-01T11:55:00Z',
            },
          ],
        }}
        isLoading={false}
        isError={false}
        onRetry={onRetry}
      />,
    );
    expect(populated.getByText('Kamran Həsənov')).toBeTruthy();
    expect(populated.getByText('19/20 xal')).toBeTruthy();
  });
});
