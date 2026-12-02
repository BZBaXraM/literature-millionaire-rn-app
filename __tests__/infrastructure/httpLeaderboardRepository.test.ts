import type { AxiosInstance } from 'axios';
import { createHttpLeaderboardRepository } from '@infrastructure/http/httpLeaderboardRepository';

describe('httpLeaderboardRepository', () => {
  it('passes limit=5 when requested and omits limit for all', async () => {
    const payload = {
      campaignId: 3,
      generatedAtUtc: '2026-12-01T12:00:00Z',
      quizMode: { id: 1, slug: 'bilik-dunyasi', title: 'Bilik Dünyası' },
      entries: [
        {
          rank: 1,
          displayName: 'Orxan Əliyev',
          pointsEarned: 18,
          maxPoints: 20,
          correctAnswers: 9,
          totalQuestions: 10,
          durationSeconds: 74,
          completedAtUtc: '2026-12-01T11:55:00Z',
        },
      ],
    };

    const get = jest.fn().mockResolvedValue({ data: payload });
    const repo = createHttpLeaderboardRepository({ get } as unknown as AxiosInstance);

    const top5 = await repo.getLeaderboard(3, 5);
    expect(top5.entries[0]?.displayName).toBe('Orxan Əliyev');
    expect(get).toHaveBeenCalledWith('/api/campaigns/3/leaderboard', {
      params: { limit: 5 },
      signal: undefined,
    });

    await repo.getLeaderboard(3, 'all');
    expect(get).toHaveBeenCalledWith('/api/campaigns/3/leaderboard', {
      params: undefined,
      signal: undefined,
    });
  });
});
