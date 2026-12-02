import type { CampaignSummary } from '../models/campaign';

export interface CampaignRepository {
  getAvailable(signal?: AbortSignal): Promise<CampaignSummary[]>;
}
