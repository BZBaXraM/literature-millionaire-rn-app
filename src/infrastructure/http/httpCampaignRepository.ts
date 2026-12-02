import { isAxiosError, type AxiosInstance } from 'axios';
import type { CampaignSummary } from '@domain/models/campaign';
import type { CampaignRepository } from '@domain/ports/campaignRepository';
import { CampaignLoadError, classifyCampaignStatus } from '@domain/rules/errorClassifier';
import { CampaignListSchema, ProblemDetailsSchema } from './schemas';

export function createHttpCampaignRepository(client: AxiosInstance): CampaignRepository {
  return {
    async getAvailable(signal?: AbortSignal): Promise<CampaignSummary[]> {
      try {
        const { data } = await client.get<unknown>('/api/campaigns/available', { signal });
        return CampaignListSchema.parse(data);
      } catch (err) {
        if (isAxiosError(err)) {
          const parsedProblem = ProblemDetailsSchema.safeParse(err.response?.data);
          const kind = classifyCampaignStatus(
            err.response?.status,
            parsedProblem.success ? parsedProblem.data.code : undefined,
          );
          throw new CampaignLoadError(kind);
        }
        throw new CampaignLoadError('unexpected');
      }
    },
  };
}
