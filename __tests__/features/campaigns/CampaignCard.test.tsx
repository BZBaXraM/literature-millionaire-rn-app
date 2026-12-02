import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import type { CampaignSummary } from '@domain/models/campaign';
import { CampaignCard } from '@features/campaigns/components/CampaignCard';
import { ContainerProvider, createDefaultContainer } from '@infrastructure/di/container';

const sampleCampaign: CampaignSummary = {
  campaignId: 12,
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  passingScore: 7,
  rewardTitle: 'Ayın kitabı hədiyyəsi',
  questionCount: 10,
  imageQuestionsPerQuiz: 0,
  quizMode: {
    id: 2,
    slug: 'ayin-kitabi',
    title: 'Ayın kitabı',
    description: 'Seçilmiş əsər üzrə bilik yarışı',
    iconKey: 'book',
    displayOrder: 1,
    isPreview: true,
  },
  book: {
    id: 5,
    title: 'Ölülər',
    author: 'Cəlil Məmmədquluzadə',
    description: 'Pyes',
    coverImageUrl: '/covers/oluler.webp',
  },
};

describe('CampaignCard', () => {
  it('renders campaign details, book metadata, preview badge and triggers callbacks', async () => {
    const onPlay = jest.fn();
    const onLeaderboard = jest.fn();

    const { getAllByText, getByText, getByTestId } = await render(
      <ContainerProvider container={createDefaultContainer()}>
        <CampaignCard
          campaign={sampleCampaign}
          index={0}
          onPlay={onPlay}
          onLeaderboard={onLeaderboard}
        />
      </ContainerProvider>,
    );

    expect(getAllByText('Ayın kitabı').length).toBeGreaterThanOrEqual(1);
    expect(getByText('Sınaq')).toBeTruthy();
    expect(getByText('Ölülər')).toBeTruthy();
    expect(getByText('Cəlil Məmmədquluzadə')).toBeTruthy();

    await fireEvent.press(getByTestId('campaign-play-12'));
    expect(onPlay).toHaveBeenCalledWith(sampleCampaign);

    await fireEvent.press(getByTestId('campaign-leaderboard-12'));
    expect(onLeaderboard).toHaveBeenCalledWith(sampleCampaign);
  });
});
