import { AxiosError, type AxiosInstance } from 'axios';
import { CampaignLoadError } from '@domain/rules/errorClassifier';
import { createHttpCampaignRepository } from '@infrastructure/http/httpCampaignRepository';

describe('httpCampaignRepository', () => {
  it('validates and returns available campaigns', async () => {
    const client = {
      get: jest.fn().mockResolvedValue({
        data: [
          {
            campaignId: 1,
            startDate: '2026-12-01',
            endDate: '2026-12-31',
            passingScore: 7,
            rewardTitle: 'Kitab',
            questionCount: 10,
            imageQuestionsPerQuiz: 2,
            quizMode: {
              id: 1,
              slug: 'ayin-kitabi',
              title: 'Ayın kitabı',
              description: 'Aylıq yarış',
              iconKey: 'book',
              displayOrder: 1,
              isPreview: false,
            },
            book: null,
          },
        ],
      }),
    } as unknown as AxiosInstance;

    const repo = createHttpCampaignRepository(client);
    const list = await repo.getAvailable();
    expect(list).toHaveLength(1);
    expect(list[0]?.quizMode.slug).toBe('ayin-kitabi');
  });

  it('maps 404 NO_ACTIVE_CAMPAIGN to CampaignLoadError(no-active)', async () => {
    const err = new AxiosError('Not found', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 404,
      statusText: 'Not Found',
      headers: {},
      config: {} as never,
      data: { code: 'NO_ACTIVE_CAMPAIGN' },
    });
    const client = { get: jest.fn().mockRejectedValue(err) } as unknown as AxiosInstance;
    const repo = createHttpCampaignRepository(client);

    await expect(repo.getAvailable()).rejects.toEqual(
      expect.objectContaining({
        name: 'CampaignLoadError',
        kind: 'no-active',
      }),
    );
    await expect(repo.getAvailable()).rejects.toBeInstanceOf(CampaignLoadError);
  });
});
